import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { message } from "antd";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { postMock, navigateMock, setItemMock } = vi.hoisted(() => ({ postMock: vi.fn(), navigateMock: vi.fn(), setItemMock: vi.fn() }));

vi.mock("../../api/http", () => ({ default: { get: vi.fn(() => Promise.resolve({ data: null })), post: postMock } }));
vi.mock("../../api/http.jsx", () => ({ default: { get: vi.fn(() => Promise.resolve({ data: null })), post: postMock } }));
vi.mock("../../utils/expireToken", () => ({ setItemWithExpiration: setItemMock }));
vi.mock("i18next", () => ({ t: (key) => key }));
vi.mock("../../_root/components/lang/LanguageSelectbox.jsx", () => ({ default: () => null }));
vi.mock("react-router-dom", async (importOriginal) => ({ ...(await importOriginal()), useNavigate: () => navigateMock }));

import AuthLayout from "../AuthLayout";

const AUTH_AYARLARI = { skipAuthRefresh: true, withCredentials: true };

const girisYap = async () => {
  const { container } = render(
    <MemoryRouter>
      <AuthLayout />
    </MemoryRouter>
  );
  fireEvent.change(screen.getByPlaceholderText("kullaniciAdi"), { target: { value: "ali" } });
  fireEvent.change(screen.getByPlaceholderText("sifre"), { target: { value: "gizli" } });
  fireEvent.click(screen.getByText("girisYap"));
  return container;
};

const getKutular = (container) => [...container.querySelectorAll(".ant-otp-input")];

const koduYapistir = (container, kod) => fireEvent.input(getKutular(container)[0], { target: { value: kod } });

const kodEkraniniAc = async () => {
  postMock.mockResolvedValueOnce({ status: 200, data: { siraNo: 0, kullaniciId: 42 } });
  const container = await girisYap();
  await screen.findByText("dogrulamaKodunuGirin");
  return container;
};

describe("AuthLayout", () => {
  beforeAll(() => {
    window.matchMedia =
      window.matchMedia || (() => ({ matches: false, addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {} }));
  });

  beforeEach(() => {
    postMock.mockReset();
    navigateMock.mockReset();
    setItemMock.mockReset();
    localStorage.setItem("companyKey", "ABC");
    vi.spyOn(message, "error").mockImplementation(() => {});
    vi.spyOn(message, "warning").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("siraNo gelince kod sormadan oturumu başlatır", async () => {
    postMock.mockResolvedValueOnce({ status: 200, data: { siraNo: 7 } });
    await girisYap();

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/"));
    expect(postMock).toHaveBeenCalledWith("/Auth/Login", { firmaSifre: "ABC", kullaniciKod: "ali", sifre: "gizli" }, AUTH_AYARLARI);
    expect(setItemMock).toHaveBeenCalledWith("token", true, 24, 7, true);
  });

  it("kullaniciId gelince kod ekranını açar ve kodu baştaki sıfırla metin olarak gönderir", async () => {
    const container = await kodEkraniniAc();
    expect(navigateMock).not.toHaveBeenCalled();
    expect(setItemMock).not.toHaveBeenCalled();

    postMock.mockResolvedValueOnce({ status: 200, data: { siraNo: 42 } });
    koduYapistir(container, "012345");
    fireEvent.click(screen.getByText("dogrula"));

    await waitFor(() => expect(navigateMock).toHaveBeenCalledWith("/"));
    expect(postMock).toHaveBeenLastCalledWith("/Auth/VerifyMfaCode", { firmaSifre: "ABC", siraNo: 42, mfaCode: "012345" }, AUTH_AYARLARI);
    expect(setItemMock).toHaveBeenCalledWith("token", true, 24, 42, true);
  });

  it("eksik kodu göndermez", async () => {
    const container = await kodEkraniniAc();
    koduYapistir(container, "0123");
    fireEvent.click(screen.getByText("dogrula"));

    expect(await screen.findByText("kodunTumHaneleriniGiriniz")).toBeTruthy();
    expect(postMock).toHaveBeenCalledTimes(1);
  });

  it("aradaki hane silinince sonraki haneler kaymaz", async () => {
    const container = await kodEkraniniAc();
    koduYapistir(container, "012345");
    fireEvent.input(getKutular(container)[2], { target: { value: "" } });

    expect(getKutular(container).map((kutu) => kutu.value)).toEqual(["0", "1", "", "3", "4", "5"]);
  });

  it("HTTP 200 içindeki status: false yanıtında backend mesajını gösterir, kod ekranında kalır", async () => {
    const container = await kodEkraniniAc();
    postMock.mockResolvedValueOnce({ status: 200, data: { status: false, message: "Kod hatalı" } });
    koduYapistir(container, "111111");
    fireEvent.click(screen.getByText("dogrula"));

    await waitFor(() => expect(message.error).toHaveBeenCalledWith("Kod hatalı"));
    expect(screen.getByText("dogrulamaKodunuGirin")).toBeTruthy();
    expect(setItemMock).not.toHaveBeenCalled();
  });

  it("düz metin gövdeyle gelen hatayı gösterir", async () => {
    const container = await kodEkraniniAc();
    postMock.mockRejectedValueOnce({ response: { status: 400, data: "Kodun süresi doldu" } });
    koduYapistir(container, "111111");
    fireEvent.click(screen.getByText("dogrula"));

    await waitFor(() => expect(message.error).toHaveBeenCalledWith("Kodun süresi doldu"));
  });

  it("giriş reddedilince backend mesajını, mesaj yoksa bilgilerin hatalı olduğunu gösterir", async () => {
    postMock.mockResolvedValueOnce({ status: 200, data: { siraNo: 0 } });
    await girisYap();
    await waitFor(() => expect(message.error).toHaveBeenCalledWith("kullaniciAdiVeyaSifreHatali"));

    postMock.mockRejectedValueOnce({ response: { status: 401, data: { message: "Kullanıcı pasif" } } });
    fireEvent.click(screen.getByText("girisYap"));
    await waitFor(() => expect(message.error).toHaveBeenCalledWith("Kullanıcı pasif"));
  });

  it("sunucuya ulaşılamayınca bilgiler hatalı demez", async () => {
    postMock.mockRejectedValueOnce(new Error("Network Error"));
    await girisYap();
    await waitFor(() => expect(message.error).toHaveBeenCalledWith("islemBasarisiz"));
  });

  it("5 dakika dolunca giriş ekranına döner, girilen bilgiler durur ve giriş yeniden gönderilebilir", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    await kodEkraniniAc();
    expect(screen.getByText("5:00")).toBeTruthy();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5 * 60 * 1000 + 1000);
    });

    expect(message.warning).toHaveBeenCalledWith("dogrulamaKoduSuresiDoldu");
    expect(screen.getByPlaceholderText("kullaniciAdi").value).toBe("ali");

    postMock.mockResolvedValueOnce({ status: 200, data: { siraNo: 0, kullaniciId: 42 } });
    fireEvent.click(screen.getByText("girisYap"));
    expect(await screen.findByText("dogrulamaKodunuGirin")).toBeTruthy();
    expect(postMock).toHaveBeenLastCalledWith("/Auth/Login", { firmaSifre: "ABC", kullaniciKod: "ali", sifre: "gizli" }, AUTH_AYARLARI);
  });

  it("kullanıcı kod ekranından giriş ekranına dönebilir", async () => {
    await kodEkraniniAc();
    fireEvent.click(screen.getByText("girisEkraninaDon"));

    expect(await screen.findByText("hesabinizaGirisYapin")).toBeTruthy();
    expect(message.warning).not.toHaveBeenCalled();
  });
}, 20000);
