import React from "react";
import PropTypes from "prop-types";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FormProvider, useForm } from "react-hook-form";
import dayjs from "dayjs";
import i18next from "i18next";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import CustomFilter from "../filter/custom-filter/CustomFilter";
import { CodeControlService, CustomCodeControlService } from "../../../../../api/service";

vi.mock("../../../../../api/service", () => ({ CodeControlService: vi.fn(), CustomCodeControlService: vi.fn() }));
vi.mock("../../../../components/LokasyonTable", () => ({
  default: ({ onSubmit }) => (
    <button type="button" onClick={() => onSubmit([{ locationId: 3 }, { locationId: 5 }])}>
      lokasyonSec
    </button>
  ),
}));

let form;
const Sarmal = ({ onSubmit }) => {
  form = useForm({ defaultValues: { startDate: null, endDate: null } });
  return (
    <FormProvider {...form}>
      <CustomFilter onSubmit={onSubmit} />
    </FormProvider>
  );
};
Sarmal.propTypes = { onSubmit: PropTypes.func };

// Önceki satırların kapanan listeleri DOM'da kaldığı için yalnızca açık listeye bakılır
const ACIK_LISTE_SECENEGI = ".ant-select-dropdown:not(.ant-select-dropdown-hidden) .ant-select-item-option-content";

const secenekSec = async (combobox, etiket) => {
  fireEvent.mouseDown(combobox);
  fireEvent.click(await screen.findByText(etiket, { selector: ACIK_LISTE_SECENEGI }));
};

const filtreEkle = async (etiket) => {
  fireEvent.click(screen.getByText("filtreEkle"));
  const kutular = screen.getAllByRole("combobox");
  await secenekSec(kutular[kutular.length - 1], etiket);
};

describe("Harcama filtresi", () => {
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
    CodeControlService.mockResolvedValue({ data: [{ siraNo: 8, codeText: "Otopark" }] });
    CustomCodeControlService.mockResolvedValue({ data: [] });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("ilk açılışta filtre göndermez, tarih aralığı değişince gönderir", async () => {
    const onSubmit = vi.fn();
    render(<Sarmal onSubmit={onSubmit} />);
    expect(onSubmit).not.toHaveBeenCalled();

    act(() => {
      form.setValue("startDate", dayjs("2026-12-01"));
      form.setValue("endDate", dayjs("2026-12-15"));
    });

    await waitFor(() => expect(onSubmit).toHaveBeenLastCalledWith({ baslangicTarih: "2026-12-01T00:00:00", bitisTarih: "2026-12-15T23:59:59" }));
  });

  it("seçimleri ID dizisi olarak gönderir; kaldırılan satır dışındakiler korunur", async () => {
    const onSubmit = vi.fn();
    render(<Sarmal onSubmit={onSubmit} />);
    fireEvent.click(screen.getByText("filtreler"));

    await filtreEkle("lokasyon");
    fireEvent.click(await screen.findByText("lokasyonSec"));

    await filtreEkle("harcamaTuru");
    const kutular = screen.getAllByRole("combobox");
    await secenekSec(kutular[kutular.length - 1], "Otopark");
    expect(CodeControlService).toHaveBeenCalledWith(204);

    fireEvent.click(screen.getByText("uygula"));
    expect(onSubmit).toHaveBeenLastCalledWith({ lokasyonIds: [3, 5], harcamaTuruKodIds: [8] });

    fireEvent.click(screen.getAllByText("yeniFiltre")[0].nextElementSibling);
    expect(onSubmit).toHaveBeenLastCalledWith({ harcamaTuruKodIds: [8] });
  });
});
