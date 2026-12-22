import dayjs from "dayjs";
import { describe, expect, it } from "vitest";
import { buildPlakaDegisimBody, buildPlakaGecmisi, filterPlakaGecmisi } from "../plakaGecmisi";

const MEVCUT_PLAKA = "34 ABC 123";
const YENI_PLAKA = "34 XYZ 456";

// GetHistory sırası: en son eklenen kayıt başta
const KAYITLAR = [
  { siraNo: 2, eskiPlaka: "34 NVH 105", yeniPlaka: "34 NVH 205", degisimTarih: "2026-02-20T09:00:00", neden: "Resmi plaka değişikliği", degistiren: "Ayşe Çimen" },
  { siraNo: 1, eskiPlaka: "34 ABC 421", yeniPlaka: "34 NVH 105", degisimTarih: "2025-01-12T10:30:00", neden: "Araç devir", degistiren: "Orjin" },
];

describe("plaka geçmişi", () => {
  it("son eklenen kaydı aktif sayar, öncekini sonraki değişiklikten bir gün önce bitirir", () => {
    const [aktif, gecmis] = buildPlakaGecmisi(KAYITLAR);

    expect(aktif).toMatchObject({ siraNo: 2, aktif: true, bitisTarih: null });
    expect(gecmis).toMatchObject({ siraNo: 1, aktif: false });
    expect(gecmis.bitisTarih.format("YYYY-MM-DD")).toBe("2026-02-19");
  });

  it("aynı gün iki değişiklik varsa bitiş başlangıçtan önceye düşmez", () => {
    const [, gecmis] = buildPlakaGecmisi([
      { siraNo: 2, degisimTarih: "2026-02-20T15:00:00" },
      { siraNo: 1, degisimTarih: "2026-02-20T09:00:00" },
    ]);

    expect(gecmis.bitisTarih.format("YYYY-MM-DD")).toBe("2026-02-20");
  });

  it("boş geçmişte boş liste döndürür", () => {
    expect(buildPlakaGecmisi([])).toEqual([]);
  });

  it("plaka, neden ve kullanıcıya göre Türkçe harflere duyarlı arar", () => {
    const bul = (arama) => filterPlakaGecmisi(KAYITLAR, arama).map((kayit) => kayit.siraNo);

    expect(bul("abc")).toEqual([1]);
    expect(bul("DEVİR")).toEqual([1]);
    expect(bul("çim")).toEqual([2]);
    expect(bul("  ")).toEqual([2, 1]);
    expect(bul("yok")).toEqual([]);
  });
});

describe("plaka değişim isteği", () => {
  it("tüm alanlar doluyken backend alanlarına çevirir ve tarihi yerel saatle gönderir", () => {
    expect(
      buildPlakaDegisimBody({
        aracId: "123",
        eskiPlaka: MEVCUT_PLAKA,
        yeniPlaka: YENI_PLAKA,
        nedenID: 17,
        degisimTarih: dayjs("2026-12-20T10:30:00"),
        aciklama: " Plaka değişikliği ",
      })
    ).toEqual({
      aracId: 123,
      eskiPlaka: MEVCUT_PLAKA,
      yeniPlaka: YENI_PLAKA,
      nedenKodId: 17,
      degisimTarih: "2026-12-20T10:30:00",
      aciklama: "Plaka değişikliği",
    });
  });

  it("boş bırakılan isteğe bağlı alanları JSON'a yazmaz", () => {
    const body = buildPlakaDegisimBody({ aracId: 123, eskiPlaka: MEVCUT_PLAKA, yeniPlaka: YENI_PLAKA, nedenID: null, degisimTarih: null, aciklama: "  " });

    expect(JSON.parse(JSON.stringify(body))).toEqual({ aracId: 123, eskiPlaka: MEVCUT_PLAKA, yeniPlaka: YENI_PLAKA });
  });
});
