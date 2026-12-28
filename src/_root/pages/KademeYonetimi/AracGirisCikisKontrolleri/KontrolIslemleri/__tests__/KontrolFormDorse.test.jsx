import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18next from "i18next";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import KontrolFormModal from "../components/KontrolFormModal";
import http from "../../../../../../api/http";
import { GetFormTemplateItemByIdService } from "../../../../../../api/services/aracKontrol/formTemplateServices";
import { AddRecordItemService, GetRecordItemByIdService, UpdateRecordItemService } from "../../../../../../api/services/aracKontrol/checkRecordServices";

vi.mock("../../../../../../api/http", () => ({ default: { get: vi.fn() } }));
vi.mock("../../../../../../api/services/aracKontrol/formTemplateServices", () => ({ GetFormTemplateItemByIdService: vi.fn() }));
vi.mock("../../../../../../api/services/aracKontrol/checkRecordServices", () => ({
  AddRecordItemService: vi.fn(),
  GetRecordItemByIdService: vi.fn(),
  UpdateRecordItemService: vi.fn(),
}));
// Lokasyon ağacı bu testin dışında
vi.mock("../../../../../components/form/LokasyonTable", () => ({ default: () => null }));

const ARAC = { aracId: 12, plaka: "34 ABT 409", surucuId: 8, surucu: "Ahmet Yılmaz", guncelKm: 17750, bagliAracIds: [15, 16], bagliAracPlakalari: ["34 DRS 001", "34 DRS 002"] };
const SABLON = { siraNo: 10, sablonAdi: "Çıkış Kontrol", kontrolYonu: "Çıkış", lokasyonId: 3, lokasyon: "Bursa", checkListItems: [] };
const TASLAK = { siraNo: 42, formId: 10, aracId: 12, plaka: ARAC.plaka, surucuId: 8, km: 17750, lokasyonId: 3, tarih: "2026-12-21T17:05:00", durum: 4, dorseIds: [16], dorsePlakalari: ["34 DRS 002"], checkResults: [] };
const BASARILI = { data: { statusCode: 200, message: "ok" } };

const taslakDugmesi = () => screen.getByText("taslakKaydet").closest("button");
const taslakKaydet = () => fireEvent.click(taslakDugmesi());

const renderForm = async (props) => {
  render(<KontrolFormModal open onClose={vi.fn()} onSaved={vi.fn()} {...props} />);
  await waitFor(() => expect(taslakDugmesi()).toBeEnabled());
};

describe("kontrol formunda dorseler", { timeout: 15000 }, () => {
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
    http.get.mockResolvedValue({ data: [ARAC] });
    GetFormTemplateItemByIdService.mockResolvedValue({ data: SABLON });
    AddRecordItemService.mockResolvedValue(BASARILI);
    UpdateRecordItemService.mockResolvedValue(BASARILI);
  });

  afterEach(() => cleanup());

  it("araç seçilince bağlı dorseleri yükler ve dorseIds dizisiyle kaydeder", async () => {
    await renderForm({ sablonId: 10 });

    fireEvent.mouseDown(document.querySelector('input[role="combobox"]'));
    fireEvent.click(await screen.findByTitle(ARAC.plaka));
    expect(await screen.findByText("34 DRS 001")).toBeInTheDocument();
    expect(screen.getByText("34 DRS 002")).toBeInTheDocument();

    taslakKaydet();
    await waitFor(() => expect(AddRecordItemService).toHaveBeenCalledOnce());
    expect(AddRecordItemService.mock.calls[0][0]).toMatchObject({ aracId: 12, dorseIds: [15, 16] });
  });

  it("taslağı açınca kayıtlı dorseleri korur", async () => {
    GetRecordItemByIdService.mockResolvedValue({ data: TASLAK });
    await renderForm({ kayitId: 42 });

    taslakKaydet();
    await waitFor(() => expect(UpdateRecordItemService).toHaveBeenCalledOnce());
    expect(UpdateRecordItemService.mock.calls[0][0]).toMatchObject({ siraNo: 42, dorseIds: [16] });
  });
});
