import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import i18next from "i18next";
import { message } from "antd";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import OnaylamaIslemleri from "../Table/Table";
import AxiosInstance from "../../../../../api/http";

vi.mock("../../../../../api/http", () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock("../../../vehicles-control/vehicle-detail/DetailUpdate", () => ({
  default: ({ isOpen, selectedId }) => (isOpen ? <div>{`arac-${selectedId}`}</div> : null),
}));
vi.mock("../../../KademeYonetimi/KademeIsEmirleri/atananIsler/IsDetayiModal", () => ({
  default: ({ open, isId, readOnly }) => (open ? <div>{`is-${isId}-${readOnly ? "saltOkunur" : "duzenlenebilir"}`}</div> : null),
}));
vi.mock("../../../KademeYonetimi/MalzemeTalepleriTakipPaneli/components/MalzemeTalepDetayDrawer", () => ({
  default: ({ open, satir }) => (open ? <div>{`malzeme-${satir.siraNo}`}</div> : null),
}));

vi.mock("../../../BakimVeOnarim/ArizaBildirimleri/Update/EditDrawer", () => ({
  default: ({ selectedRow }) => <div>{`ariza-${selectedRow.key}`}</div>,
}));
vi.mock("../../../vehicles-control/ServisIslemleri/Update/EditDrawer", () => ({
  default: ({ selectedRow }) => <div>{`servis-${selectedRow.key}`}</div>,
}));

const AYARLAR = [
  { onayTipId: 1, tanim: "Lokasyon Transferi" },
  { onayTipId: 2, tanim: "Arıza Bildiriminin Servise Aktarımı" },
  { onayTipId: 3, tanim: "İş Tamamlama Onayı" },
  { onayTipId: 4, tanim: "Malzeme Talep Onayı" },
  { onayTipId: 5, tanim: "Servis Tamamlama Onayı" },
];

// Gerçek yanıttaki gibi: islemTipi kullanıcının dilinde metin, onayTipId 0
const kayit = (siraNo, modul, islemTipi, kayitId) => ({ siraNo, modul, islemTipi, kayitId, onayTipId: 0, talepEdilenNesne: `nesne-${siraNo}`, durum: "bekliyor" });

const LISTE = [
  kayit(1, "filoYonetimi", "Lokasyon Transferi", 142),
  kayit(2, "kademeYonetimi", "İş Tamamlama Onayı", 14),
  kayit(3, "kademeYonetimi", "Malzeme Talep Onayı", 36),
  kayit(4, "bakimVeServisYonetimi", "Arıza Bildiriminin Servise Aktarımı", 425),
  kayit(5, "bakimVeServisYonetimi", "Servis Tamamlama Onayı", 13),
  kayit(6, "kademeYonetimi", "İş Tamamlama Onayı", 0),
  kayit(7, "bilinmeyenModul", "Yeni Onay Türü", 9),
];

const DETAY = /^(arac|is|malzeme|ariza|servis)-/;

const satiriTikla = async (siraNo) => fireEvent.click(await screen.findByText(`nesne-${siraNo}`));

describe("Onay satırının ilgili kayıt detayı", () => {
  beforeAll(async () => {
    await i18next.init({ lng: "cimode" });
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
    vi.spyOn(message, "success").mockImplementation(() => {});
  });

  beforeEach(async () => {
    localStorage.clear();
    AxiosInstance.post.mockResolvedValue({ data: { page: 1, recordCount: LISTE.length, list: LISTE } });
    AxiosInstance.get.mockImplementation(async (url) => ({ data: url.includes("GetApprovalSettingsList") ? AYARLAR : { status: true } }));
    render(
      <MemoryRouter>
        <OnaylamaIslemleri />
      </MemoryRouter>
    );
    // Onay ayarları okununca detayı açılabilen satırlar bağlantı olur
    await screen.findAllByRole("link");
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it.each([
    [1, "arac-142"],
    [2, "is-14-saltOkunur"],
    [3, "malzeme-36"],
    [4, "ariza-425"],
    [5, "servis-13"],
  ])("%i. satır ilgili kaydın detayını kayitId ile açar", async (siraNo, detay) => {
    await satiriTikla(siraNo);
    expect(screen.getByText(detay)).toBeTruthy();
  });

  it("kayitId 0 ya da türü bilinmeyen satırda detay açılmaz", async () => {
    await satiriTikla(6);
    await satiriTikla(7);
    expect(screen.queryByText(DETAY)).toBeNull();
  });

  it("Onayla düğmesi ve seçim kutusu detay açmaz", async () => {
    await screen.findByText("nesne-1");
    fireEvent.click(screen.getAllByRole("checkbox")[1]);
    fireEvent.click(screen.getAllByRole("button", { name: "onayla" })[0]);

    await waitFor(() => expect(AxiosInstance.get).toHaveBeenCalledWith("ApprovalProcess/GrantApproval?id=1"));
    expect(screen.queryByText(DETAY)).toBeNull();
  });
});
