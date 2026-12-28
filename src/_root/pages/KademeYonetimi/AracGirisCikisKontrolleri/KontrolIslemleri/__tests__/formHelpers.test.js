import dayjs from "dayjs";
import { describe, expect, it } from "vitest";
import { CEVAP_TIPI } from "../../FormSablonlari/constants";
import { CEVAP_ALANI, KAYIT_DURUM, SONUC_CEVAPLARI, SONUC_DURUM, buildKontrolFiltreleri, getCevapAlani, getDorsePlakaMetni, getSabitCevapOptions, isSabitCevapAlani } from "../../kontrolKaydi";
import { buildKontrolBody, buildUygunsuzlukGuncellemeBody, getAracSecimDegerleri, getCevaplananMaddeSayisi, getKayitKontrolValues, getKontrolEksikleri, getYeniKontrolValues } from "../formHelpers";

const UYGUN_DEGIL_CEVABI = SONUC_CEVAPLARI[SONUC_DURUM.UYGUN_DEGIL];

const sablon = {
  siraNo: 10,
  sablonAdi: "Araç Giriş Kontrolü",
  kontrolYonu: "Giriş",
  lokasyonId: 3,
  lokasyon: "Merkez Giriş",
  checkListItems: [
    { siraNo: 101, formId: 10, maddeAdi: "Lastik", cevapTipi: CEVAP_TIPI.UYGUN_UYGUN_DEGIL, zorunlu: true },
    { siraNo: 102, formId: 10, maddeAdi: "Yakıt seviyesi", cevapTipi: CEVAP_TIPI.SAYI, zorunlu: false },
    { siraNo: 103, formId: 10, maddeAdi: "Muayene tarihi", cevapTipi: CEVAP_TIPI.TARIH, zorunlu: false },
  ],
};

const kayit = {
  siraNo: 42,
  aracId: 12,
  plaka: "34 ABC 123",
  surucuId: 8,
  surucuIsim: "Ahmet Yılmaz",
  dorseIds: [15, 16],
  dorsePlakalari: ["34 DEF 456", "34 GHJ 789"],
  km: 125000,
  lokasyonId: 3,
  lokasyonIsim: "Merkez Giriş",
  formId: 10,
  islemYapanIsim: "Mehmet Kaya",
  tarih: "2026-11-30T10:00:00",
  durum: KAYIT_DURUM.TASLAK,
  gecisKarari: false,
  aciklama: "",
  checkResults: [{ siraNo: 501, islemId: 42, formId: 10, kontrolMaddeId: 101, durum: SONUC_DURUM.UYGUN, aciklama: "", cevap: "Uygun" }],
};

describe("buildKontrolBody", () => {
  it("yeni kayıtta üst siraNo, sonuçlarda siraNo ve islemId 0 gider; tüm cevaplanmış sonuçlar gönderilir", () => {
    const values = getYeniKontrolValues(sablon);
    values.plakaID = 12;
    values.sonuclar[0].durum = SONUC_DURUM.UYGUN;
    values.sonuclar[1] = { ...values.sonuclar[1], durum: SONUC_DURUM.UYGUN, cevap: 45.5 };

    const body = buildKontrolBody({ values, sablon, kayit: null, durum: KAYIT_DURUM.TASLAK });

    expect(body).toMatchObject({ siraNo: 0, aracId: 12, formId: 10, lokasyonId: 3, durum: KAYIT_DURUM.TASLAK, gecisKarari: false });
    expect(body.checkResults).toEqual([
      { siraNo: 0, islemId: 0, formId: 10, kontrolMaddeId: 101, durum: 1, aciklama: "", cevap: "Uygun" },
      { siraNo: 0, islemId: 0, formId: 10, kontrolMaddeId: 102, durum: 1, aciklama: "", cevap: "45.5" },
    ]);
  });

  it("tarihi dayjs ile YYYY-MM-DDTHH:mm:ss biçiminde gönderir", () => {
    const values = { ...getYeniKontrolValues(sablon), tarih: dayjs("2026-11-30 10:05:09") };

    expect(buildKontrolBody({ values, sablon, kayit: null, durum: KAYIT_DURUM.UYGUN }).tarih).toBe("2026-11-30T10:05:09");
  });

  it("güncellemede yalnızca değişen veya yeni sonuçları, mevcut sonuç için siraNo'yu ve kaydın mevcut geçiş kararını gönderir", () => {
    const values = getKayitKontrolValues(kayit, sablon);
    values.sonuclar[2] = { ...values.sonuclar[2], durum: SONUC_DURUM.UYGUN_DEGIL, cevap: dayjs("2026-12-01"), aciklama: "Süresi geçmiş" };

    const body = buildKontrolBody({ values, sablon, kayit, durum: KAYIT_DURUM.UYGUN });

    expect(body).toMatchObject({ siraNo: 42, aracId: 12, surucuId: 8, dorseIds: [15, 16], km: 125000, durum: KAYIT_DURUM.UYGUN, gecisKarari: false });
    expect(body.checkResults).toEqual([{ siraNo: 0, islemId: 42, formId: 10, kontrolMaddeId: 103, durum: 2, aciklama: "Süresi geçmiş", cevap: "2026-12-01" }]);
  });

  it("kontrol eden kullanıcı gönderilmez (backend token'dan alır); taslakta isim salt okunur gösterim için forma gelir", () => {
    const values = getKayitKontrolValues(kayit, sablon);

    expect(values.islemYapanIsim).toBe("Mehmet Kaya");
    expect(buildKontrolBody({ values, sablon, kayit, durum: KAYIT_DURUM.TASLAK })).not.toHaveProperty("personelId");
    expect(buildKontrolBody({ values: getYeniKontrolValues(sablon), sablon, kayit: null, durum: KAYIT_DURUM.TASLAK })).not.toHaveProperty("personelId");
  });

  it("mevcut sonuç değişince siraNo ile gönderilir", () => {
    const values = getKayitKontrolValues(kayit, sablon);
    values.sonuclar[0] = { ...values.sonuclar[0], durum: SONUC_DURUM.UYGUN_DEGIL, aciklama: "Hasarlı" };

    const body = buildKontrolBody({ values, sablon, kayit, durum: KAYIT_DURUM.TASLAK });

    expect(body.checkResults).toEqual([{ siraNo: 501, islemId: 42, formId: 10, kontrolMaddeId: 101, durum: 2, aciklama: "Hasarlı", cevap: UYGUN_DEGIL_CEVABI }]);
  });
});

describe("çoklu dorse", () => {
  it("kayıtlı dorseler plakaları ve id'leriyle aynı sırada forma gelir", () => {
    expect(getKayitKontrolValues(kayit, sablon)).toMatchObject({ dorse: kayit.dorsePlakalari, dorseID: kayit.dorseIds });
  });

  it("dorsesiz kayıtta ve yeni kontrolde boş dizi gönderilir", () => {
    const dorsesiz = { ...kayit, dorseIds: null, dorsePlakalari: null };
    const yeniBody = buildKontrolBody({ values: getYeniKontrolValues(sablon), sablon, kayit: null, durum: KAYIT_DURUM.TASLAK });

    expect(buildKontrolBody({ values: getKayitKontrolValues(dorsesiz, sablon), sablon, kayit: dorsesiz, durum: KAYIT_DURUM.TASLAK }).dorseIds).toEqual([]);
    expect(yeniBody.dorseIds).toEqual([]);
    expect(yeniBody).not.toHaveProperty("dorseId");
  });

  it("plakaları tek metinde gösterir, dizi yoksa tekil plakaya düşer", () => {
    expect(getDorsePlakaMetni(kayit)).toBe("34 DEF 456, 34 GHJ 789");
    expect(getDorsePlakaMetni({ dorsePlaka: "34 DEF 456" })).toBe("34 DEF 456");
    expect(getDorsePlakaMetni({ dorsePlakalari: [] })).toBe("");
  });
});

describe("getAracSecimDegerleri", () => {
  const sablonLokasyonu = { lokasyon: sablon.lokasyon, lokasyonId: sablon.lokasyonId };
  const dorsesiz = { dorse: [], dorseID: [] };

  it("seçilen aracın sürücüsünü, bağlı dorselerini, güncel KM'sini ve lokasyonunu verir", () => {
    const arac = { aracId: 12, plaka: "34 ABC 123", surucuId: 8, surucu: "Ahmet Yılmaz", guncelKm: 125400, lokasyonId: 7, lokasyon: "Ankara Şube", bagliAracIds: [15, 16], bagliAracPlakalari: ["34 DEF 456", "34 GHJ 789"] };

    expect(getAracSecimDegerleri(arac, sablon)).toEqual({ surucu: arac.surucu, surucuID: 8, dorse: arac.bagliAracPlakalari, dorseID: arac.bagliAracIds, km: 125400, lokasyon: "Ankara Şube", lokasyonId: 7 });
  });

  it("sürücüsü, dorsesi ve KM'si olmayan araçta bu alanlar boşalır, lokasyonu olmayan araçta şablonun kontrol noktası kalır", () => {
    const arac = { aracId: 13, plaka: "34 XYZ 789", surucuId: 0, surucu: "", guncelKm: 0, lokasyonId: 0, lokasyon: "" };

    expect(getAracSecimDegerleri(arac, sablon)).toEqual({ surucu: null, surucuID: null, ...dorsesiz, km: null, ...sablonLokasyonu });
  });

  it("plaka temizlenince sürücü, dorse ve KM boşalır, lokasyon şablona döner", () => {
    expect(getAracSecimDegerleri(undefined, sablon)).toEqual({ surucu: null, surucuID: null, ...dorsesiz, km: null, ...sablonLokasyonu });
  });
});

describe("getKontrolEksikleri", () => {
  const ustAlanlar = { plakaID: 12, surucuID: 8, km: 1000 };

  it("zorunlu üst alanları ve sonucu seçilmemiş tüm maddeleri (isteğe bağlı olanlar dahil) sayar", () => {
    const values = getYeniKontrolValues(sablon);
    expect(getKontrolEksikleri(values, sablon)).toBe(6);

    Object.assign(values, ustAlanlar);
    expect(getKontrolEksikleri(values, sablon)).toBe(3);

    values.sonuclar.forEach((sonuc) => {
      sonuc.durum = SONUC_DURUM.UYGUN;
    });
    expect(getKontrolEksikleri(values, sablon)).toBe(0);
  });

  it("isteğe bağlı Cevap doldurulsa da sonuç seçilmemişse madde eksik kalır", () => {
    const values = { ...getYeniKontrolValues(sablon), ...ustAlanlar };
    values.sonuclar[0].durum = SONUC_DURUM.UYGUN;
    values.sonuclar[1].cevap = 45;
    values.sonuclar[2].durum = SONUC_DURUM.UYGULANMAZ;

    expect(getKontrolEksikleri(values, sablon)).toBe(1);
    expect(getCevaplananMaddeSayisi(values, sablon)).toBe(2);
  });

  it("Uygun Değil açıklaması, Cevap isteğe bağlı olsa da zorunludur", () => {
    const values = { ...getYeniKontrolValues(sablon), ...ustAlanlar };
    values.sonuclar.forEach((sonuc) => {
      sonuc.durum = SONUC_DURUM.UYGUN;
    });
    values.sonuclar[1].durum = SONUC_DURUM.UYGUN_DEGIL;
    expect(getKontrolEksikleri(values, sablon)).toBe(1);

    values.sonuclar[1].aciklama = "Seviye düşük";
    expect(getKontrolEksikleri(values, sablon)).toBe(0);
  });

  it("zorunlu maddede Cevap boşsa eksik sayar", () => {
    const zorunluCevapSablonu = { ...sablon, checkListItems: [{ ...sablon.checkListItems[1], zorunlu: true }] };
    const values = { ...getYeniKontrolValues(zorunluCevapSablonu), ...ustAlanlar };
    values.sonuclar[0].durum = SONUC_DURUM.UYGUN;
    expect(getKontrolEksikleri(values, zorunluCevapSablonu)).toBe(1);

    values.sonuclar[0].cevap = 0;
    expect(getKontrolEksikleri(values, zorunluCevapSablonu)).toBe(0);
  });
});

describe("Var/Yok cevap tipi", () => {
  const varYokSablonu = {
    ...sablon,
    checkListItems: [{ siraNo: 201, formId: 10, maddeAdi: "Yangın tüpü", cevapTipi: CEVAP_TIPI.VAR_YOK, zorunlu: true }],
  };

  it("Var ve Yok seçenekleriyle ayrı bir cevap alanı açar", () => {
    const cevapAlani = getCevapAlani(varYokSablonu.checkListItems[0]);

    expect(cevapAlani).toBe(CEVAP_ALANI.VAR_YOK);
    expect(isSabitCevapAlani(cevapAlani)).toBe(true);
    expect(getSabitCevapOptions(cevapAlani).map((option) => option.value)).toEqual(["Var", "Yok"]);
  });

  it("zorunlu maddede cevap seçilene kadar eksik sayar, seçilen değeri cevap olarak gönderir", () => {
    const values = { ...getYeniKontrolValues(varYokSablonu), plakaID: 12, surucuID: 8, km: 1000 };
    values.sonuclar[0].durum = SONUC_DURUM.UYGUN;
    expect(getKontrolEksikleri(values, varYokSablonu)).toBe(1);

    values.sonuclar[0].cevap = "Var";
    expect(getKontrolEksikleri(values, varYokSablonu)).toBe(0);
    expect(buildKontrolBody({ values, sablon: varYokSablonu, kayit: null, durum: KAYIT_DURUM.UYGUN }).checkResults[0]).toMatchObject({ kontrolMaddeId: 201, cevap: "Var" });
  });

  it("taslaktaki kayıtlı Yok cevabını forma geri yükler", () => {
    const taslak = { ...kayit, checkResults: [{ siraNo: 601, kontrolMaddeId: 201, durum: SONUC_DURUM.UYGUN_DEGIL, aciklama: "Eksik", cevap: "Yok" }] };

    expect(getKayitKontrolValues(taslak, varYokSablonu).sonuclar[0]).toMatchObject({ durum: SONUC_DURUM.UYGUN_DEGIL, cevap: "Yok" });
  });
});

describe("buildUygunsuzlukGuncellemeBody", () => {
  const uygunsuzKayit = { ...kayit, durum: KAYIT_DURUM.UYGUNSUZLUK_VAR, checkResults: [{ siraNo: 501, kontrolMaddeId: 101, durum: 2, aciklama: "Sol ön lastikte hasar var.", cevap: UYGUN_DEGIL_CEVABI }] };

  it("üst alanları detaydan, yalnızca değişen sonucu gönderir; giderildi sonucu Uygun yapar", () => {
    const body = buildUygunsuzlukGuncellemeBody({ kayit: uygunsuzKayit, sonuc: uygunsuzKayit.checkResults[0], durum: SONUC_DURUM.UYGUN, aciklama: " Düzeltildi " });

    expect(body).toMatchObject({ siraNo: 42, formId: 10, dorseIds: [15, 16], tarih: "2026-11-30T10:00:00", durum: KAYIT_DURUM.UYGUN, gecisKarari: false });
    expect(body.checkResults).toEqual([{ siraNo: 501, islemId: 42, formId: 10, kontrolMaddeId: 101, durum: 1, aciklama: "Düzeltildi", cevap: "Uygun" }]);
  });

  it("düzeltme kaydında sonuç Uygun değil kalır, geçersizde Uygulanmaz olur", () => {
    const sonuc = uygunsuzKayit.checkResults[0];

    expect(buildUygunsuzlukGuncellemeBody({ kayit: uygunsuzKayit, sonuc, durum: SONUC_DURUM.UYGUN_DEGIL, aciklama: "Parça sipariş edildi" }).checkResults[0]).toMatchObject({ durum: 2, cevap: UYGUN_DEGIL_CEVABI });
    expect(buildUygunsuzlukGuncellemeBody({ kayit: uygunsuzKayit, sonuc, durum: SONUC_DURUM.UYGULANMAZ, aciklama: "Yanlış tespit" }).checkResults[0]).toMatchObject({ durum: 3, cevap: "Uygulanmaz" });
  });
});

describe("buildKontrolFiltreleri", () => {
  it("dokümandaki filtre gövdesini üretir; seçimsiz durum ve geçiş kararı 0 gider", () => {
    const filtre = buildKontrolFiltreleri({ sureFiltre: null, tarihAraligi: [dayjs("2026-11-01"), dayjs("2026-11-30")], lokasyonIds: [3], durumFiltre: null, gecisKarariFiltre: null });

    expect(filtre).toEqual({
      aracIds: [],
      surucuIds: [],
      lokasyonIds: [3],
      islemYapanIds: [],
      formIds: [],
      baslangicTarih: "2026-11-01T00:00:00",
      bitisTarih: "2026-11-30T23:59:59",
      durum: 0,
      gecisKarari: 0,
    });
  });

  it("izin verilmedi filtresi 2 olarak gider", () => {
    expect(buildKontrolFiltreleri({ sureFiltre: "tumu", tarihAraligi: null, lokasyonIds: [], durumFiltre: 2, gecisKarariFiltre: 2 })).toMatchObject({ durum: 2, gecisKarari: 2, baslangicTarih: null, bitisTarih: null });
  });
});
