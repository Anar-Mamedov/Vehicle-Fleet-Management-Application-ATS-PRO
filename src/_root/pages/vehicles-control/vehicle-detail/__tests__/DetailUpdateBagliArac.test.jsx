import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18next from "i18next";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import DetailUpdate from "../DetailUpdate";
import { PlakaContext } from "../../../../../context/plakaSlice";
import { GetVehicleByIdService, UpdateVehicleService } from "../../../../../api/services/vehicles/vehicles/services";

vi.mock("../../../../../api/services/vehicles/vehicles/services", async (importOriginal) => ({
  ...(await importOriginal()),
  GetVehicleByIdService: vi.fn(),
  UpdateVehicleService: vi.fn(),
}));
vi.mock("../../../../../api/services/upload/services", async (importOriginal) => ({
  ...(await importOriginal()),
  GetPhotosByRefGroupService: vi.fn().mockResolvedValue({ data: [] }),
}));
vi.mock("../../../../../api/http", () => ({ default: { get: vi.fn().mockResolvedValue({ data: {} }), post: vi.fn().mockResolvedValue({ data: {} }) } }));

// Bu testin dışında kalan, kendi servislerini çağıran parçalar
vi.mock("../detail-info/DetailInfo", () => ({ default: () => null }));
vi.mock("../detail-info/modals/plaka/PlakaDegistirModal", () => ({ default: () => null }));
vi.mock("../tabs/ProfilePhoto", () => ({ default: () => null }));
vi.mock("../components/AracDurumSeridi", () => ({ default: () => null }));
vi.mock("../detail-info/modals/surucu/AddModalForInput", () => ({ default: () => null }));
vi.mock("../detail-info/modals/lokasyon/AddModalForInput", () => ({ default: () => null }));
vi.mock("../../../../components/QRCodeGenerator", () => ({ default: () => null }));
vi.mock("../../../../components/form/selects/MaterialType", () => ({ default: () => null }));

const arac = (bagliArac) => ({
  data: {
    aracId: 123,
    plaka: "34 NVH 205",
    aktif: true,
    guncelKm: 10,
    onGorulen: 0,
    onGorulenMin: 0,
    gerceklesen: 0,
    ortalamaFormat: 2,
    aracTip: "Çekici",
    aracTipId: 1,
    marka: "Volvo",
    markaId: 2,
    model: "FH",
    modelId: 3,
    yakitTip: "Dizel",
    yakitTipId: 4,
    lokasyon: "Merkez",
    lokasyonId: 5,
    ...bagliArac,
  },
});

const renderKart = async () => {
  render(
    <PlakaContext.Provider value={{ setPlaka: vi.fn(), setAracId: vi.fn(), setPrintData: vi.fn() }}>
      <DetailUpdate isOpen selectedId={123} selectedRows1={[]} onClose={vi.fn()} />
    </PlakaContext.Provider>
  );
  await waitFor(() => expect(document.querySelector('input[name="plaka"]')).toHaveValue("34 NVH 205"));
};

const guncelle = async () => {
  fireEvent.click(screen.getByText("guncelle"));
  await waitFor(() => expect(UpdateVehicleService).toHaveBeenCalledOnce());
  return UpdateVehicleService.mock.calls[0][0];
};

describe("araç kartında bağlı dorseler", { timeout: 15000 }, () => {
  beforeAll(async () => {
    await i18next.init({ lng: "cimode" });
    // Seçim etiketleri alana sığdığı kadar gösterilir; jsdom'da ölçü 0 olduğundan alana genişlik verilir
    vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(600);
    vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(30);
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
  });

  beforeEach(() => {
    UpdateVehicleService.mockResolvedValue({ data: { statusCode: 202, message: "ok" } });
  });

  afterEach(() => cleanup());

  it("kayıtlı dorseleri gösterir ve güncellemede bagliAracIds dizisiyle geri gönderir", async () => {
    GetVehicleByIdService.mockResolvedValue(arac({ bagliAracIds: [15, 16], bagliAracPlakalari: ["34 DRS 001", "34 DRS 002"] }));
    await renderKart();

    expect(await screen.findByText("34 DRS 001")).toBeInTheDocument();
    expect(screen.getByText("34 DRS 002")).toBeInTheDocument();

    const body = await guncelle();
    expect(body.bagliAracIds).toEqual([15, 16]);
    expect(body).not.toHaveProperty("bagliAracId");
  });

  it("bağlı dorsesi olmayan araçta boş dizi gönderir", async () => {
    GetVehicleByIdService.mockResolvedValue(arac({ bagliAracIds: null, bagliAracPlakalari: null }));
    await renderKart();

    expect((await guncelle()).bagliAracIds).toEqual([]);
  });
});
