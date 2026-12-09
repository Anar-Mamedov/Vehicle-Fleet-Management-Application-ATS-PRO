import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18next from "i18next";
import { message } from "antd";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import IsAtaModal from "../atananIsler/IsAtaModal";
import { AddServiceWorkCardService, GetIscilikNoService } from "../../../../../api/services/isEmri/services";
import { CodeItemValidateService } from "../../../../../api/services/code/services";

vi.mock("../../../../../api/services/isEmri/services", async (importOriginal) => ({
  ...(await importOriginal()),
  AddServiceWorkCardService: vi.fn(),
  GetIscilikNoService: vi.fn(),
}));

vi.mock("../../../../../api/services/code/services", async (importOriginal) => ({
  ...(await importOriginal()),
  CodeItemValidateService: vi.fn(),
}));

// Seçim bileşenleri kendi servislerini çağırır; bu testler yalnızca gönderim kilidini denetler
vi.mock("../../../../components/IsTanimiTablo", () => ({ default: () => null }));
vi.mock("../../../../components/KodIDSelectbox", () => ({ default: () => null }));
vi.mock("../../../../components/KademePersonelSelectbox", () => ({ default: () => null }));

const IS_NO = "ISC00011";
const YUKLENIYOR_SINIFI = "ant-btn-loading";

// İş numarasının benzersizlik kontrolü kayıtta API'ye sorulur; yanıtı test bekletir
const bekleyenYanit = () => {
  let coz;
  const promise = new Promise((resolve) => {
    coz = resolve;
  });
  return { promise, coz };
};

const modaliAc = ({ onClose = vi.fn(), onSaved = vi.fn() } = {}) => {
  render(<IsAtaModal open isEmriId={58} aracId={7} kademeId={3} onClose={onClose} onSaved={onSaved} />);
  return { onClose, onSaved };
};

const isiAtaButonu = () => screen.getByRole("button", { name: /isiAta/ });

describe("IsAtaModal gönderim kilidi", () => {
  beforeAll(async () => {
    await i18next.init({ lng: "cimode" });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    vi.spyOn(message, "success").mockImplementation(() => {});
    vi.spyOn(message, "error").mockImplementation(() => {});
  });

  afterAll(() => {
    message.success.mockRestore();
    message.error.mockRestore();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    GetIscilikNoService.mockResolvedValue({ data: IS_NO });
    CodeItemValidateService.mockResolvedValue({ data: { status: false } });
  });

  afterEach(() => cleanup());

  it("İşi Ata'ya ve Enter'a art arda basılsa da tek istek gönderir; 204 başarıyla modal kapanır", async () => {
    const dogrulama = bekleyenYanit();
    CodeItemValidateService.mockReturnValue(dogrulama.promise);
    AddServiceWorkCardService.mockResolvedValue({ data: { status: true, statusCode: 204, message: "Process completed successfully !" } });
    const { onClose, onSaved } = modaliAc();
    await screen.findByDisplayValue(IS_NO);

    const buton = isiAtaButonu();
    const form = buton.closest(".ant-modal-content").querySelector("form");
    fireEvent.click(buton);
    fireEvent.click(buton);
    fireEvent.submit(form);
    fireEvent.click(buton);

    await waitFor(() => expect(buton).toHaveClass(YUKLENIYOR_SINIFI));
    await act(async () => dogrulama.coz({ data: { status: false } }));

    await waitFor(() => expect(onSaved).toHaveBeenCalledTimes(1));
    expect(CodeItemValidateService).toHaveBeenCalledTimes(1);
    expect(AddServiceWorkCardService).toHaveBeenCalledTimes(1);
    expect(AddServiceWorkCardService).toHaveBeenCalledWith(expect.objectContaining({ isNo: IS_NO, servisSiraNo: 58, aracId: 7, isFromIsEmri: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(message.success).toHaveBeenCalledWith("Process completed successfully !");
  });

  it("başarısız yanıtta modal açık kalır, backend mesajı gösterilir ve düğme yeniden tıklanabilir", async () => {
    AddServiceWorkCardService.mockResolvedValue({ data: { status: false, statusCode: 400, message: "Personel bu kademede değil." } });
    const { onClose, onSaved } = modaliAc();
    await screen.findByDisplayValue(IS_NO);

    fireEvent.click(isiAtaButonu());
    await waitFor(() => expect(message.error).toHaveBeenCalledWith("Personel bu kademede değil."));
    await waitFor(() => expect(isiAtaButonu()).not.toHaveClass(YUKLENIYOR_SINIFI));
    expect(onClose).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();

    fireEvent.click(isiAtaButonu());
    await waitFor(() => expect(AddServiceWorkCardService).toHaveBeenCalledTimes(2));
  });

  it("istek hata verirse kilit bırakılır ve düğme yeniden tıklanabilir", async () => {
    AddServiceWorkCardService.mockRejectedValueOnce({ response: { data: { message: "Sunucu hatası" } } });
    AddServiceWorkCardService.mockResolvedValueOnce({ data: { statusCode: 200, message: "Kaydedildi" } });
    const { onClose } = modaliAc();
    await screen.findByDisplayValue(IS_NO);

    fireEvent.click(isiAtaButonu());
    await waitFor(() => expect(message.error).toHaveBeenCalledWith("Sunucu hatası"));
    await waitFor(() => expect(isiAtaButonu()).not.toHaveClass(YUKLENIYOR_SINIFI));

    fireEvent.click(isiAtaButonu());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    expect(AddServiceWorkCardService).toHaveBeenCalledTimes(2);
  });

  it("doğrulama sürerken modal kapatılırsa iş gönderilmez", async () => {
    const dogrulama = bekleyenYanit();
    CodeItemValidateService.mockReturnValue(dogrulama.promise);
    const { onClose, onSaved } = modaliAc();
    await screen.findByDisplayValue(IS_NO);

    fireEvent.click(isiAtaButonu());
    fireEvent.click(screen.getByRole("button", { name: "iptal" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await act(async () => dogrulama.coz({ data: { status: false } }));
    expect(AddServiceWorkCardService).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });
});
