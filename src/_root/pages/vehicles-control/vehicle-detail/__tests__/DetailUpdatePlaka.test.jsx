import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import i18next from "i18next";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import DetailUpdate from "../DetailUpdate";
import { PlakaContext } from "../../../../../context/plakaSlice";
import { GetVehicleByIdService } from "../../../../../api/services/vehicles/vehicles/services";

vi.mock("../../../../../api/services/vehicles/vehicles/services", async (importOriginal) => ({
  ...(await importOriginal()),
  GetVehicleByIdService: vi.fn(),
}));
vi.mock("../../../../../api/services/upload/services", async (importOriginal) => ({
  ...(await importOriginal()),
  GetPhotosByRefGroupService: vi.fn().mockResolvedValue({ data: [] }),
}));
vi.mock("../../../../../api/http", () => ({ default: { get: vi.fn().mockResolvedValue({ data: {} }), post: vi.fn().mockResolvedValue({ data: {} }) } }));

// Detay menüsü yerine kartın verdiği plakayı ve yenileme çağrısını denetleyen düğme
vi.mock("../detail-info/DetailInfo", () => ({
  default: ({ plaka, refreshVehicleData }) => (
    <button type="button" onClick={() => refreshVehicleData()}>
      {`yenile:${plaka}`}
    </button>
  ),
}));

// Plaka Değiştir penceresi yerine, hangi araç ve plakayla açıldığını gösteren ve değişikliği bildiren düğme
vi.mock("../detail-info/modals/plaka/PlakaDegistirModal", () => ({
  default: ({ aracId, mevcutPlaka, onChanged }) => (
    <button type="button" onClick={() => onChanged()}>
      {`plaka-degistir:${aracId}:${mevcutPlaka}`}
    </button>
  ),
}));

// Bu testin dışında kalan, kendi servislerini çağıran parçalar
vi.mock("../tabs/GeneralInfo", () => ({ default: () => null }));
vi.mock("../tabs/ProfilePhoto", () => ({ default: () => null }));
vi.mock("../components/AracDurumSeridi", () => ({ default: () => null }));
vi.mock("../detail-info/modals/surucu/AddModalForInput", () => ({ default: () => null }));
vi.mock("../detail-info/modals/lokasyon/AddModalForInput", () => ({ default: () => null }));
vi.mock("../../../../components/QRCodeGenerator", () => ({ default: () => null }));
vi.mock("../../../../components/form/selects/MaterialType", () => ({ default: () => null }));

const ESKI_PLAKA = "34 NVH 205";
const YENI_PLAKA = "34 XYZ 456";
const arac = (plaka) => ({ data: { aracId: 123, plaka, aktif: true, guncelKm: 10, onGorulen: 0, onGorulenMin: 0, gerceklesen: 0, ortalamaFormat: 2 } });

const plakaAlani = () => document.querySelector('input[name="plaka"]');

const renderKart = async () => {
  const props = { onSuccess: vi.fn(), onClose: vi.fn(), onPlakaChange: vi.fn() };
  const context = { setPlaka: vi.fn(), setAracId: vi.fn(), setPrintData: vi.fn() };
  render(
    <PlakaContext.Provider value={context}>
      <DetailUpdate isOpen selectedId={123} selectedRows1={[]} {...props} />
    </PlakaContext.Provider>
  );
  await screen.findByText(`yenile:${ESKI_PLAKA}`);
  return { ...props, ...context };
};

describe("araç kartında plaka yenileme", () => {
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
  });

  beforeEach(() => {
    GetVehicleByIdService.mockReset().mockResolvedValueOnce(arac(ESKI_PLAKA));
  });

  afterEach(() => cleanup());

  it("plaka değiştiyse kartı ve listeyi günceller, kartı kapatmaz", async () => {
    const { onPlakaChange, onSuccess, onClose, setPlaka } = await renderKart();
    GetVehicleByIdService.mockResolvedValueOnce(arac(YENI_PLAKA));
    fireEvent.click(screen.getByText(`yenile:${ESKI_PLAKA}`));

    expect(await screen.findByText(`yenile:${YENI_PLAKA}`)).toBeInTheDocument();
    expect(plakaAlani()).toHaveValue(YENI_PLAKA);
    expect(setPlaka).toHaveBeenLastCalledWith(YENI_PLAKA);
    expect(onPlakaChange).toHaveBeenCalledWith(123, YENI_PLAKA);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("plaka değişmediyse listeyi güncellemez", async () => {
    const { onPlakaChange } = await renderKart();
    GetVehicleByIdService.mockResolvedValueOnce(arac(ESKI_PLAKA));
    fireEvent.click(screen.getByText(`yenile:${ESKI_PLAKA}`));

    await waitFor(() => expect(GetVehicleByIdService).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(plakaAlani()).toHaveValue(ESKI_PLAKA));
    expect(onPlakaChange).not.toHaveBeenCalled();
  });

  it("plaka elle yazılmaz, alandaki + plaka değiştirme penceresini açar ve değişiklik karta yansır", async () => {
    const { onPlakaChange } = await renderKart();
    expect(plakaAlani()).toHaveAttribute("readonly");
    expect(screen.queryByText(/^plaka-degistir/)).not.toBeInTheDocument();

    fireEvent.click(within(plakaAlani().parentElement).getByLabelText("plus"));
    GetVehicleByIdService.mockResolvedValueOnce(arac(YENI_PLAKA));
    fireEvent.click(screen.getByText(`plaka-degistir:123:${ESKI_PLAKA}`));

    expect(await screen.findByText(`plaka-degistir:123:${YENI_PLAKA}`)).toBeInTheDocument();
    expect(plakaAlani()).toHaveValue(YENI_PLAKA);
    expect(onPlakaChange).toHaveBeenCalledWith(123, YENI_PLAKA);
  });
});
