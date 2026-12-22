import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18next from "i18next";
import { message } from "antd";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import PlakaDegisimleri from "../PlakaDegisimleri";
import { ChangeVehiclePlateService, GetVehiclePlateHistoryService } from "../../../../../../../../api/services/vehicles/vehicles/services";
import { CodeItemValidateService } from "../../../../../../../../api/services/code/services";

vi.mock("../../../../../../../../api/services/vehicles/vehicles/services", async (importOriginal) => ({
  ...(await importOriginal()),
  ChangeVehiclePlateService: vi.fn(),
  GetVehiclePlateHistoryService: vi.fn(),
}));

vi.mock("../../../../../../../../api/services/code/services", async (importOriginal) => ({
  ...(await importOriginal()),
  CodeItemValidateService: vi.fn(),
}));

const KAYITLAR = [
  { siraNo: 2, aracId: 123, eskiPlaka: "34 NVH 105", yeniPlaka: "34 NVH 205", degisimTarih: "2026-02-20T09:00:00", neden: "Resmi", degistiren: "Orjin", aciklama: "" },
  { siraNo: 1, aracId: 123, eskiPlaka: "34 ABC 421", yeniPlaka: "34 NVH 105", degisimTarih: "2025-01-12T10:30:00", neden: "Devir", degistiren: "Orjin", aciklama: "" },
];

const YENI_PLAKA = "34 XYZ 456";

const renderEkran = () => {
  const onPlakaChange = vi.fn();
  render(<PlakaDegisimleri visible onClose={vi.fn()} id="123" plaka="34 NVH 205" onPlakaChange={onPlakaChange} />);
  return { onPlakaChange };
};

const openDegistir = async () => fireEvent.click((await screen.findAllByText("degistir"))[0]);
const yeniPlakaAlani = () => document.querySelector('input[name="yeniPlaka"]');
const kaydet = (plaka) => {
  if (plaka) fireEvent.change(yeniPlakaAlani(), { target: { value: plaka } });
  fireEvent.click(screen.getByText("kaydet"));
};

describe("PlakaDegisimleri", () => {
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
    GetVehiclePlateHistoryService.mockResolvedValue({ data: KAYITLAR });
    CodeItemValidateService.mockResolvedValue({ data: { statusCode: 200, status: false } });
    ChangeVehiclePlateService.mockResolvedValue({ data: { statusCode: 200, status: true, message: "Plaka değiştirildi." } });
  });

  afterEach(() => cleanup());

  it("plaka kayıtlı değilse değişikliği gönderir, geçmişi ve kartı yeniler", async () => {
    const { onPlakaChange } = renderEkran();
    await openDegistir();
    kaydet(` ${YENI_PLAKA} `);

    await waitFor(() => expect(onPlakaChange).toHaveBeenCalledWith(YENI_PLAKA));
    expect(CodeItemValidateService).toHaveBeenCalledWith({ tableName: "arac", code: YENI_PLAKA });
    expect(ChangeVehiclePlateService).toHaveBeenCalledTimes(1);
    expect(ChangeVehiclePlateService).toHaveBeenCalledWith(expect.objectContaining({ aracId: 123, eskiPlaka: "34 NVH 205", yeniPlaka: YENI_PLAKA }));
    expect(GetVehiclePlateHistoryService).toHaveBeenCalledTimes(2);
    expect(message.success).toHaveBeenCalledWith("Plaka değiştirildi.");
    await waitFor(() => expect(yeniPlakaAlani()).toBeNull());
  });

  it("plaka kayıtlıysa alanda uyarı gösterir ve değişikliği göndermez", async () => {
    CodeItemValidateService.mockResolvedValue({ data: { statusCode: 200, status: true } });
    const { onPlakaChange } = renderEkran();
    await openDegistir();
    kaydet(YENI_PLAKA);

    expect(await screen.findByText("buPlakaKayitli")).toBeInTheDocument();
    expect(ChangeVehiclePlateService).not.toHaveBeenCalled();
    expect(onPlakaChange).not.toHaveBeenCalled();
  });

  it("kontrol statusCode 200 dönmezse status false olsa da değişikliği göndermez", async () => {
    CodeItemValidateService.mockResolvedValue({ data: { statusCode: 500, status: false, message: "Kontrol yapılamadı." } });
    renderEkran();
    await openDegistir();
    kaydet(YENI_PLAKA);

    await waitFor(() => expect(message.error).toHaveBeenCalledWith("Kontrol yapılamadı."));
    expect(ChangeVehiclePlateService).not.toHaveBeenCalled();
  });

  it("yeni plaka boşsa ya da yalnızca boşluksa hiçbir istek göndermez", async () => {
    renderEkran();
    await openDegistir();
    kaydet();
    expect(await screen.findByText("Bu alan boş bırakılamaz!")).toBeInTheDocument();

    kaydet("   ");
    expect(await screen.findByText("alanBosBirakilamaz")).toBeInTheDocument();
    expect(CodeItemValidateService).not.toHaveBeenCalled();
    expect(ChangeVehiclePlateService).not.toHaveBeenCalled();
  });

  it("değişiklik başarısızsa backend mesajını gösterir ve pencereyi açık bırakır", async () => {
    ChangeVehiclePlateService.mockResolvedValue({ data: { statusCode: 400, status: false, message: "Eski plaka uyuşmuyor." } });
    const { onPlakaChange } = renderEkran();
    await openDegistir();
    kaydet(YENI_PLAKA);

    await waitFor(() => expect(message.error).toHaveBeenCalledWith("Eski plaka uyuşmuyor."));
    expect(yeniPlakaAlani()).toBeInTheDocument();
    expect(onPlakaChange).not.toHaveBeenCalled();
  });

  it("kontrol sürerken pencere kapatılırsa değişikliği göndermez", async () => {
    let coz;
    CodeItemValidateService.mockReturnValue(
      new Promise((resolve) => {
        coz = resolve;
      })
    );
    renderEkran();
    await openDegistir();
    kaydet(YENI_PLAKA);
    await waitFor(() => expect(CodeItemValidateService).toHaveBeenCalledTimes(1));

    fireEvent.click(screen.getByText("vazgec"));
    await act(async () => coz({ data: { statusCode: 200, status: false } }));
    expect(ChangeVehiclePlateService).not.toHaveBeenCalled();
  });

  it("geçmiş boşsa plaka değişikliği tablodaki düğmeyle açılır", async () => {
    GetVehiclePlateHistoryService.mockResolvedValue({ data: [] });
    renderEkran();
    fireEvent.click(await screen.findByText("plakaDegistir"));

    expect(yeniPlakaAlani()).toBeInTheDocument();
  });

  it("geçmiş yüklenemezse (yetki yok) değişiklik yapılmamış demez, backend mesajını gösterir", async () => {
    const yetkiMesaji = "Bu işlem için yetkiniz bulunmamaktadır!";
    GetVehiclePlateHistoryService.mockResolvedValue({ data: { status: false, statusCode: 401, message: yetkiMesaji } });
    renderEkran();

    expect(await screen.findByText(yetkiMesaji)).toBeInTheDocument();
    expect(message.error).toHaveBeenCalledWith(yetkiMesaji);
    expect(screen.queryByText("plakaDegisimiYok")).not.toBeInTheDocument();
    expect(screen.queryByText("plakaDegistir")).not.toBeInTheDocument();
  });
});
