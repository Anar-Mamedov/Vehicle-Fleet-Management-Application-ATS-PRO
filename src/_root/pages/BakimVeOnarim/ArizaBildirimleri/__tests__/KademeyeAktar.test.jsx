import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18next from "i18next";
import { message } from "antd";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import ContextMenu from "../components/ContextMenu/ContextMenu";
import { GetClientModulesService } from "../../../../../api/services/clientInfo/services";
import { ToServiceItemService } from "../../../../../api/services/talep/services";

vi.mock("../../../../../api/services/clientInfo/services", () => ({ GetClientModulesService: vi.fn() }));
vi.mock("../../../../../api/services/talep/services", () => ({ ToServiceItemService: vi.fn() }));

vi.mock("../../../../components/RequestToService", () => ({ default: () => null }));
vi.mock("../../../sistem-tanimlari/servis-tanim/ServisTanim", () => {
  const ServisTanim = ({ onSelect }) => (
    <button type="button" onClick={() => onSelect({ bakimId: 21, bakimKodu: "BK21", tanim: "FREN" })}>
      servisSec
    </button>
  );
  return { default: ServisTanim };
});
vi.mock("../../../KademeYonetimi/KademeIsEmirleri/update/UpdateModal", () => {
  const UpdateModal = ({ open, selectedRow }) => (open ? <div>{`isEmri-${selectedRow.siraNo}`}</div> : null);
  return { default: UpdateModal };
});

// Kademe listesi servisi yerine tek düğmeyle kademe seçtirir; zorunluluk kuralı gerçek bileşendeki gibi forma kaydedilir
vi.mock("../../../../components/KademeSelectbox", async () => {
  const { useFormContext } = await import("react-hook-form");
  const KademeSelectbox = ({ name1, isRequired }) => {
    const { register, setValue } = useFormContext();
    register(name1, { required: isRequired });
    return (
      <button
        type="button"
        onClick={() => {
          setValue(name1, "Motor");
          setValue(`${name1}ID`, 6);
        }}
      >
        kademeSec
      </button>
    );
  };
  return { default: KademeSelectbox };
});

const SATIR = {
  key: 425,
  siraNo: 425,
  talepNo: "TLP00425",
  talepDurum: "beklemede",
  aracId: 5,
  plaka: "34 ABT 409",
  aciklama: "Fren sesi",
  lokasyonId: 3,
  talepEdenId: 9,
  tarih: "2026-12-23T00:00:00",
  isDriver: false,
  km: 1200,
};

const menuyuAc = (satirlar = [SATIR], refreshTableData = vi.fn()) => {
  render(<ContextMenu selectedRows={satirlar} refreshTableData={refreshTableData} approvalStatus={false} />);
  fireEvent.click(screen.getAllByRole("button")[0]);
};

const modaliAc = async (satirlar, refreshTableData) => {
  menuyuAc(satirlar, refreshTableData);
  fireEvent.click(await screen.findByRole("button", { name: "kademeyeAktar" }));
  await screen.findByText("servisSec");
};

const gonder = () => fireEvent.click(document.querySelector(".ant-modal-footer .primary-btn"));

describe("Arıza bildirimini kademeye aktarma", () => {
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
    vi.spyOn(message, "warning").mockImplementation(() => {});
    vi.spyOn(message, "error").mockImplementation(() => {});
  });

  beforeEach(() => {
    GetClientModulesService.mockResolvedValue({ data: [{ menuAdi: "kademeYonetimi" }] });
    ToServiceItemService.mockResolvedValue({ data: { statusCode: 200, message: "Aktarıldı", data: 77 } });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("Kademe Yönetimi müşterinin menüsünde yoksa seçenek gösterilmez", async () => {
    GetClientModulesService.mockResolvedValue({ data: [{ menuAdi: "bakimVeServis" }] });
    menuyuAc();

    await waitFor(() => expect(GetClientModulesService).toHaveBeenCalled());
    expect(screen.queryByText("kademeyeAktar")).toBeNull();
  });

  it("kademe seçilmeden aktarım isteği gönderilmez", async () => {
    await modaliAc();
    fireEvent.click(screen.getByText("servisSec"));
    gonder();

    await waitFor(() => expect(document.querySelector(".ant-btn-loading")).toBeNull());
    expect(ToServiceItemService).not.toHaveBeenCalled();
  });

  it("her kayıt için isIsEmri ve kademeId gönderir, tek kayıtta açılan iş emrini gösterir", async () => {
    const refreshTableData = vi.fn();
    await modaliAc([SATIR], refreshTableData);
    fireEvent.click(screen.getByText("kademeSec"));
    fireEvent.click(screen.getByText("servisSec"));
    gonder();

    await screen.findByText("isEmri-77");
    expect(ToServiceItemService).toHaveBeenCalledTimes(1);
    expect(ToServiceItemService.mock.calls[0][0]).toEqual([
      expect.objectContaining({ bakimId: 21, aracId: 5, talepId: 425, talepNo: "TLP00425", km: 1200, isIsEmri: true, kademeId: 6 }),
    ]);
    expect(refreshTableData).toHaveBeenCalled();
  });

  it("çoklu seçimde tüm kayıtlar aynı kademeyle gider, iş emri ekranı açılmaz", async () => {
    await modaliAc([SATIR, { ...SATIR, key: 426, siraNo: 426 }]);
    fireEvent.click(screen.getByText("kademeSec"));
    fireEvent.click(screen.getByText("servisSec"));
    gonder();

    await waitFor(() => expect(message.success).toHaveBeenCalledWith("Aktarıldı"));
    const govde = ToServiceItemService.mock.calls[0][0];
    expect(govde.map((kayit) => [kayit.talepId, kayit.isIsEmri, kayit.kademeId])).toEqual([
      [425, true, 6],
      [426, true, 6],
    ]);
    expect(screen.queryByText(/isEmri-/)).toBeNull();
  });
});
