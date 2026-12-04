import { describe, expect, it } from "vitest";
import { CEVAP_TIPI } from "../constants";
import { buildSablonBody, getKopyaSablonFormValues, getSablonFormValues, parseSecenekler } from "../formHelpers";

const SECENEKLER = ["Uygun", "Uygun değil"];

const detay = {
  siraNo: 5,
  sablonAdi: "Araç Kontrolü",
  kontrolYonu: "Giriş",
  varlikTipi: "Araç",
  lokasyonId: 3,
  lokasyon: "Merkez",
  durum: true,
  aciklama: "Günlük kontrol",
  checkListItems: [
    { siraNo: 10, formId: 5, maddeAdi: "Frenleri kontrol et", cevapTipi: "Seçim", zorunlu: true, kritik: true, gecisiEngeller: true, cevapSecenekleri: SECENEKLER },
    { siraNo: 11, formId: 5, maddeAdi: "Lastik", cevapTipi: CEVAP_TIPI.UYGUN_UYGUN_DEGIL, zorunlu: false, kritik: false, gecisiEngeller: false, cevapSecenekleri: [] },
  ],
};

describe("parseSecenekler", () => {
  it("virgülle ayrılmış seçenekleri boşlukları kırparak diziye çevirir", () => {
    expect(parseSecenekler(" Uygun ,Uygun değil,, ")).toEqual(SECENEKLER);
    expect(parseSecenekler(null)).toEqual([]);
  });
});

describe("buildSablonBody", () => {
  it("güncellemede form siraNo'sunu ve her maddenin formId'sini gönderir; lokasyon değil lokasyonId gider", () => {
    const body = buildSablonBody(getSablonFormValues(detay));

    expect(body.siraNo).toBe(5);
    expect(body.lokasyonId).toBe(3);
    expect(body).not.toHaveProperty("lokasyon");
    expect(body.checkListItems.map((madde) => [madde.siraNo, madde.formId])).toEqual([
      [10, 5],
      [11, 5],
    ]);
    expect(body.checkListItems[0].cevapSecenekleri).toEqual(SECENEKLER);
    expect(body.checkListItems[1]).not.toHaveProperty("cevapSecenekleri");
    expect(body).not.toHaveProperty("checkListDeletedItemIds");
  });

  it("silinen kayıtlı maddeyi checkListDeletedItemIds ile gönderir, aynı ID'yi iki listede birden göndermez", () => {
    const values = getSablonFormValues(detay);
    const kalan = { ...values, checkListItems: values.checkListItems.filter((madde) => madde.siraNo !== 11) };

    expect(buildSablonBody(kalan, [11]).checkListDeletedItemIds).toEqual([11]);
    expect(buildSablonBody(values, [11])).not.toHaveProperty("checkListDeletedItemIds");
  });

  it("güncellemede yeni maddeye formun ID'sini, siraNo olarak 0 verir; seçenekleri metinden üretir", () => {
    const values = getSablonFormValues(detay);
    values.checkListItems.push({ siraNo: 0, formId: 0, maddeAdi: " Yağ ", cevapTipi: CEVAP_TIPI.SECIM, secenekler: "Var, Yok", cevapSecenekleri: [] });

    const yeniMadde = buildSablonBody(values).checkListItems[2];
    expect(yeniMadde).toMatchObject({ siraNo: 0, formId: 5, maddeAdi: "Yağ", cevapSecenekleri: ["Var", "Yok"] });
  });

  it("Var/Yok cevap tipli yeni madde seçeneksiz, tipin Türkçe değeriyle gider", () => {
    const values = getSablonFormValues(detay);
    values.checkListItems.push({ siraNo: 0, formId: 0, maddeAdi: "Yangın tüpü", cevapTipi: CEVAP_TIPI.VAR_YOK, secenekler: null, cevapSecenekleri: [] });

    const yeniMadde = buildSablonBody(values).checkListItems[2];
    expect(yeniMadde).toMatchObject({ siraNo: 0, formId: 5, maddeAdi: "Yangın tüpü", cevapTipi: "Var/Yok" });
    expect(yeniMadde).not.toHaveProperty("cevapSecenekleri");
  });

  it("kayıtlı maddenin cevap tipi ve seçenekleri yüklenen haliyle gider", () => {
    const values = getSablonFormValues(detay);
    values.checkListItems[0] = { ...values.checkListItems[0], secenekler: "Değişti" };

    expect(buildSablonBody(values).checkListItems[0]).toMatchObject({ cevapTipi: "Seçim", cevapSecenekleri: SECENEKLER });
  });

  it("başka forma ait maddeyi göndermez", () => {
    const values = getSablonFormValues(detay);
    values.checkListItems.push({ siraNo: 99, formId: 7, maddeAdi: "Yabancı", cevapTipi: CEVAP_TIPI.METIN, cevapSecenekleri: [] });

    expect(buildSablonBody(values).checkListItems.map((madde) => madde.siraNo)).toEqual([10, 11]);
  });

  it("yeni formda form ve maddeler 0 ile gider, silinecek ID gönderilmez", () => {
    const body = buildSablonBody(getKopyaSablonFormValues(detay), [10]);

    expect(body.siraNo).toBe(0);
    expect(body.checkListItems.every((madde) => madde.siraNo === 0 && madde.formId === 0)).toBe(true);
    expect(body.checkListItems[0].cevapSecenekleri).toEqual(SECENEKLER);
    expect(body).not.toHaveProperty("checkListDeletedItemIds");
  });

  it("backend'in azalan sırada döndürdüğü maddeleri eklenme sırasıyla (siraNo artan) gösterir", () => {
    const tersSirali = { ...detay, checkListItems: [...detay.checkListItems].reverse() };

    expect(getSablonFormValues(tersSirali).checkListItems.map((madde) => madde.siraNo)).toEqual([10, 11]);
  });

  it("madde yoksa checkListItems alanını göndermez", () => {
    expect(buildSablonBody({ ...getSablonFormValues(detay), checkListItems: [] })).not.toHaveProperty("checkListItems");
  });
});
