import { describe, expect, it } from "vitest";
import { ONAY_TIPI, addOnayTipi, getOnayDetayTipi } from "../onayDetaylari";

const AYARLAR = [
  { onayTipId: 1, tanim: "Lokasyon Transferi" },
  { onayTipId: 3, tanim: "İş Tamamlama Onayı" },
];

describe("addOnayTipi", () => {
  it("türü, işlem tipi metninin Onay Ayarları'ndaki karşılığından bulur", () => {
    const [transfer, is] = addOnayTipi(
      [
        { siraNo: 81, islemTipi: "Lokasyon Transferi", onayTipId: 0 },
        { siraNo: 80, islemTipi: "İş Tamamlama Onayı", onayTipId: 0 },
      ],
      AYARLAR
    );

    expect(transfer.onayTipId).toBe(ONAY_TIPI.LOKASYON_TRANSFERI);
    expect(is.onayTipId).toBe(ONAY_TIPI.IS_TAMAMLAMA);
  });

  it("metin başka dilde gelirse o dildeki ayar listesiyle eşleşir", () => {
    const [kayit] = addOnayTipi([{ islemTipi: "Location Transfer", onayTipId: 0 }], [{ onayTipId: 1, tanim: "Location Transfer" }]);
    expect(kayit.onayTipId).toBe(ONAY_TIPI.LOKASYON_TRANSFERI);
  });

  it("kayıtta dolu gelen onayTipId korunur, karşılığı olmayan metinde 0 kalır", () => {
    const [dolu, bilinmeyen] = addOnayTipi([{ islemTipi: "Lokasyon Transferi", onayTipId: 5 }, { islemTipi: "Yeni Onay", onayTipId: 0 }], AYARLAR);
    expect(dolu.onayTipId).toBe(5);
    expect(bilinmeyen.onayTipId).toBe(0);
  });
});

describe("getOnayDetayTipi", () => {
  it.each(Object.values(ONAY_TIPI))("%i türündeki kaydın detayı açılabilir", (onayTipId) => {
    expect(getOnayDetayTipi({ onayTipId, kayitId: 14 })).toBe(onayTipId);
  });

  it("kayitId 0 ise ya da tür bilinmiyorsa detay açılmaz", () => {
    expect(getOnayDetayTipi({ onayTipId: ONAY_TIPI.LOKASYON_TRANSFERI, kayitId: 0 })).toBeNull();
    expect(getOnayDetayTipi({ onayTipId: 0, kayitId: 14 })).toBeNull();
    expect(getOnayDetayTipi({ onayTipId: 99, kayitId: 14 })).toBeNull();
    expect(getOnayDetayTipi(null)).toBeNull();
  });
});
