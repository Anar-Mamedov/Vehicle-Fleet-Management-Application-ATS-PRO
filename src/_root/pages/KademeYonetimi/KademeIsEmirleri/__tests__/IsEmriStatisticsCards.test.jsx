import React from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import IsEmriStatisticsCards from "../components/IsEmriStatisticsCards";
import { GetServiceOrderStatisticsByTypeService } from "../../../../../api/services/isEmri/services";
import { DURUM } from "../constants";

vi.mock("i18next", async (importOriginal) => {
  const actual = await importOriginal();
  const t = (key) => key;
  return { ...actual, t, default: { ...actual.default, t } };
});

vi.mock("../../../../../api/services/isEmri/services", async (importOriginal) => ({
  ...(await importOriginal()),
  GetServiceOrderStatisticsByTypeService: vi.fn(),
}));

const kutuBul = (title) => screen.queryByRole("button", { name: new RegExp(`^${title}`) });

describe("IsEmriStatisticsCards", () => {
  beforeEach(() => {
    GetServiceOrderStatisticsByTypeService.mockResolvedValue({ data: 0 });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it.each([
    ["acikIsEmirleri", [DURUM.BEKLIYOR, DURUM.DEVAM_EDIYOR]],
    ["devamEdenIsler", [DURUM.DEVAM_EDIYOR]],
    ["durduBekliyor", [DURUM.BEKLIYOR]],
  ])("%s kutusu tıklanınca durum filtresini %j ile seçtirir", async (title, durumIds) => {
    const onFiltreSec = vi.fn();
    render(<IsEmriStatisticsCards request={{ searchTerm: "", filters: null, requestId: 0 }} onFiltreSec={onFiltreSec} />);
    await waitFor(() => expect(GetServiceOrderStatisticsByTypeService).toHaveBeenCalledTimes(4));

    fireEvent.click(kutuBul(title));

    expect(onFiltreSec).toHaveBeenCalledTimes(1);
    expect(onFiltreSec).toHaveBeenCalledWith(durumIds);
  });

  it("kutu klavyeyle (Enter) de seçilebilir", async () => {
    const onFiltreSec = vi.fn();
    render(<IsEmriStatisticsCards request={{ searchTerm: "", filters: null, requestId: 0 }} onFiltreSec={onFiltreSec} />);
    await waitFor(() => expect(GetServiceOrderStatisticsByTypeService).toHaveBeenCalledTimes(4));

    fireEvent.keyDown(kutuBul("devamEdenIsler"), { key: "Enter" });

    expect(onFiltreSec).toHaveBeenCalledWith([DURUM.DEVAM_EDIYOR]);
  });

  it("Açık Malzeme Talepleri kutusu iş emri durumu karşılığı olmadığı için tıklanamaz", async () => {
    render(<IsEmriStatisticsCards request={{ searchTerm: "", filters: null, requestId: 0 }} onFiltreSec={vi.fn()} />);
    await waitFor(() => expect(GetServiceOrderStatisticsByTypeService).toHaveBeenCalledTimes(4));

    expect(screen.getByText("acikMalzemeTalepleri")).toBeInTheDocument();
    expect(kutuBul("acikMalzemeTalepleri")).toBeNull();
  });

  it("onFiltreSec verilmezse hiçbir kutu tıklanamaz", async () => {
    render(<IsEmriStatisticsCards request={{ searchTerm: "", filters: null, requestId: 0 }} />);
    await waitFor(() => expect(GetServiceOrderStatisticsByTypeService).toHaveBeenCalledTimes(4));

    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
