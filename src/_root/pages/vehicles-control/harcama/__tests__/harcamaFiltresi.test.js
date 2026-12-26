import dayjs from "dayjs";
import { describe, expect, it } from "vitest";
import { buildHarcamaFiltresi } from "../filter/custom-filter/harcamaFiltresi";

describe("buildHarcamaFiltresi", () => {
  it("seçimleri ID dizisi, tarihleri gün başı ve gün sonu olarak gönderir", () => {
    const satirlar = [
      { id: 1, alan: "lokasyonIds", degerler: [3, 5] },
      { id: 2, alan: "harcamaTuruKodIds", degerler: [8] },
    ];

    expect(buildHarcamaFiltresi(satirlar, dayjs("2026-12-01T10:30:00"), dayjs("2026-12-15T09:00:00"))).toEqual({
      lokasyonIds: [3, 5],
      harcamaTuruKodIds: [8],
      baslangicTarih: "2026-12-01T00:00:00",
      bitisTarih: "2026-12-15T23:59:59",
    });
  });

  it("alanı ya da değeri seçilmemiş satır ve boş tarih gövdeye girmez", () => {
    const satirlar = [
      { id: 1, alan: null, degerler: [] },
      { id: 2, alan: "aracIds", degerler: [] },
    ];

    expect(buildHarcamaFiltresi(satirlar, null, undefined)).toEqual({});
  });
});
