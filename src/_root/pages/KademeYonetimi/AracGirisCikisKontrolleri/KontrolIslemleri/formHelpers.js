import dayjs from "dayjs";
import { formatDateForApi, formatIsoDateTimeForApi, toDayjsOrNull } from "../../../../../utils/dateUtils";
import { formatDateByLocale } from "../../../../components/FormattedDate";
import { toArray } from "../../../../../utils/formValueUtils";
import { toNullable, toNullableId } from "../../KademeIsEmirleri/constants";
import { getSablonDegerEtiketi, getSiraliMaddeler } from "../FormSablonlari/constants";
import { CEVAP_ALANI, KAYIT_DURUM, SONUC_CEVAPLARI, SONUC_DURUM, getCevapAlani } from "../kontrolKaydi";

const isBos = (value) => value === null || value === undefined || value === "";

// Formdaki cevap → API metni
const cevapToApi = (cevapAlani, sonuc) => {
  if (!cevapAlani) return SONUC_CEVAPLARI[sonuc.durum] || "";
  if (cevapAlani === CEVAP_ALANI.TARIH) return formatDateForApi(sonuc.cevap) || "";
  return isBos(sonuc.cevap) ? "" : String(sonuc.cevap);
};

// API metni → form alanı (tarih dayjs ile, sayı sayıya çevrilir)
const cevapToForm = (cevapAlani, cevap) => {
  if (!cevapAlani || isBos(cevap)) return null;
  if (cevapAlani === CEVAP_ALANI.TARIH) return toDayjsOrNull(cevap);
  if (cevapAlani === CEVAP_ALANI.SAYI) {
    const sayi = Number(cevap);
    return Number.isFinite(sayi) ? sayi : null;
  }
  return cevap;
};

// Form satırları ve sonuç gövdesi aynı sırayı kullanır (şablondaki eklenme sırası)
export const getSablonMaddeleri = (sablon) => getSiraliMaddeler(sablon);

// Şablondaki her madde için bir sonuç satırı; kayıtlı sonuç varsa (taslak) kontrolMaddeId ile eşleştirilir
const buildSonucValues = (sablon, kayitliSonuclar = []) =>
  getSablonMaddeleri(sablon).map((madde) => {
    const kayitli = kayitliSonuclar.find((sonuc) => sonuc.kontrolMaddeId === madde.siraNo);

    return {
      kontrolMaddeId: madde.siraNo,
      durum: kayitli?.durum || null,
      cevap: cevapToForm(getCevapAlani(madde), kayitli?.cevap),
      aciklama: toNullable(kayitli?.aciklama),
    };
  });

const getTarihMetni = (tarih) => `${formatDateByLocale(tarih)} ${formatDateByLocale(tarih, "HH:mm", "")}`.trim();

// Yeni kontrol: tarih kontrolün başladığı andır, lokasyon şablonun kontrol noktasıyla gelir
export const getYeniKontrolValues = (sablon) => {
  const tarih = dayjs();

  return {
    siraNo: 0,
    plaka: null,
    plakaID: null,
    surucu: null,
    surucuID: null,
    dorse: [],
    dorseID: [],
    km: null,
    lokasyon: toNullable(sablon?.lokasyon),
    lokasyonId: toNullableId(sablon?.lokasyonId),
    islemYapanIsim: null,
    kontrolTuru: getSablonDegerEtiketi(sablon?.kontrolYonu) || null,
    tarih,
    tarihMetni: getTarihMetni(tarih),
    aciklama: null,
    sonuclar: buildSonucValues(sablon),
  };
};

// Plaka seçimi (GetVehiclePlates satırı): aracın sürücüsü, bağlı dorseleri, güncel KM'si ve lokasyonu forma gelir. Önceki
// aracın değeri kalmasın diye sürücüsü/dorsesi/KM'si olmayan araçta alan boşalır, lokasyonu olmayan araçta şablonun kontrol
// noktasına dönülür.
export const getAracSecimDegerleri = (arac, sablon) => {
  const aracSurucuId = toNullableId(arac?.surucuId);
  const aracLokasyonId = toNullableId(arac?.lokasyonId);

  return {
    surucu: aracSurucuId ? toNullable(arac.surucu) : null,
    surucuID: aracSurucuId,
    dorse: toArray(arac?.bagliAracPlakalari),
    dorseID: toArray(arac?.bagliAracIds),
    km: toNullableId(arac?.guncelKm),
    lokasyon: aracLokasyonId ? toNullable(arac.lokasyon) : toNullable(sablon?.lokasyon),
    lokasyonId: aracLokasyonId || toNullableId(sablon?.lokasyonId),
  };
};

// Taslağa devam: GetRecordItemById yanıtı (kayıt + checkResults) → form değerleri
export const getKayitKontrolValues = (kayit, sablon) => {
  const tarih = toDayjsOrNull(kayit?.tarih) || dayjs();

  return {
    siraNo: kayit?.siraNo || 0,
    plaka: toNullable(kayit?.plaka),
    plakaID: toNullableId(kayit?.aracId),
    surucu: toNullable(kayit?.surucuIsim),
    surucuID: toNullableId(kayit?.surucuId),
    dorse: toArray(kayit?.dorsePlakalari),
    dorseID: toArray(kayit?.dorseIds),
    km: toNullableId(kayit?.km),
    lokasyon: toNullable(kayit?.lokasyonIsim),
    lokasyonId: toNullableId(kayit?.lokasyonId),
    islemYapanIsim: toNullable(kayit?.islemYapanIsim),
    kontrolTuru: getSablonDegerEtiketi(sablon?.kontrolYonu) || null,
    tarih,
    tarihMetni: getTarihMetni(tarih),
    aciklama: toNullable(kayit?.aciklama),
    sonuclar: buildSonucValues(sablon, Array.isArray(kayit?.checkResults) ? kayit.checkResults : []),
  };
};

// Cevaplanmış sayılan madde: sonuç (Uygun / Uygun Değil / Uygulanmaz) her maddede seçilmiş olmalıdır.
// madde.zorunlu yalnızca ek cevap alanının (Cevap) doldurulmasını zorunlu kılar.
const isSonucCevaplandi = (madde, sonuc) => {
  if (!sonuc?.durum) return false;
  const cevapAlani = getCevapAlani(madde);
  return !madde.zorunlu || !cevapAlani || !isBos(cevapToApi(cevapAlani, sonuc));
};

// Tamamlamayı bekleten eksikler: zorunlu üst alanlar, cevaplanmamış maddeler ve açıklamasız "Uygun Değil" sonuçları
export const getKontrolEksikleri = (values, sablon) => {
  const ustAlanEksikleri = [values?.plakaID, values?.surucuID, Number(values?.km) > 0 ? values.km : null, values?.lokasyonId].filter((value) => !value).length;
  const sonuclar = Array.isArray(values?.sonuclar) ? values.sonuclar : [];

  const maddeEksikleri = getSablonMaddeleri(sablon).reduce((toplam, madde, index) => {
    const sonuc = sonuclar[index];
    let eksik = 0;
    if (!isSonucCevaplandi(madde, sonuc)) eksik += 1;
    if (Number(sonuc?.durum) === SONUC_DURUM.UYGUN_DEGIL && isBos(String(sonuc?.aciklama ?? "").trim())) eksik += 1;
    return toplam + eksik;
  }, 0);

  return ustAlanEksikleri + maddeEksikleri;
};

export const getCevaplananMaddeSayisi = (values, sablon) => {
  const sonuclar = Array.isArray(values?.sonuclar) ? values.sonuclar : [];
  return getSablonMaddeleri(sablon).filter((madde, index) => isSonucCevaplandi(madde, sonuclar[index])).length;
};

const buildSonucBody = ({ madde, sonuc, kayitliSonuc, islemId, formId }) => ({
  // Mevcut sonuç siraNo ile güncellenir; yeni sonuçta 0 gider
  siraNo: kayitliSonuc?.siraNo || 0,
  islemId,
  formId,
  kontrolMaddeId: madde.siraNo,
  durum: Number(sonuc.durum),
  aciklama: String(sonuc.aciklama ?? "").trim(),
  cevap: cevapToApi(getCevapAlani(madde), sonuc),
});

const isSonucDegisti = (body, kayitli) =>
  !kayitli || Number(kayitli.durum) !== body.durum || String(kayitli.aciklama ?? "") !== body.aciklama || String(kayitli.cevap ?? "") !== body.cevap;

// Kontrol kaydı gövdesi. kayit, güncellemeden hemen önce okunan GetRecordItemById yanıtıdır (yeni kayıtta null).
// Yeni kayıtta cevaplanmış sonuçların tamamı, güncellemede yalnızca değişen veya yeni sonuçlar gider; mevcut sonucun siraNo'su
// detaydaki sonuçla (kontrolMaddeId) eşleştirilir, gönderilmeyen sonuçlar backend'de korunur.
// gecisKarari kaydın mevcut değeridir (yeni kayıtta false). durum: taslak için 4, tamamlamak için 1
// (nihai uygun/uygunsuz durumunu backend hesaplar). Kontrol eden kullanıcı gönderilmez: backend token'dan alır ve
// güncellemede değiştirmez.
export const buildKontrolBody = ({ values, sablon, kayit, durum }) => {
  const islemId = Number(kayit?.siraNo) || 0;
  const formId = sablon.siraNo;
  const sonuclar = Array.isArray(values.sonuclar) ? values.sonuclar : [];
  const kayitliSonuclar = Array.isArray(kayit?.checkResults) ? kayit.checkResults : [];

  const checkResults = getSablonMaddeleri(sablon)
    .map((madde, index) => ({ madde, sonuc: sonuclar[index], kayitliSonuc: kayitliSonuclar.find((kayitli) => kayitli.kontrolMaddeId === madde.siraNo) }))
    .filter(({ sonuc }) => sonuc?.durum)
    .map(({ madde, sonuc, kayitliSonuc }) => ({ body: buildSonucBody({ madde, sonuc, kayitliSonuc, islemId, formId }), kayitliSonuc }))
    .filter(({ body, kayitliSonuc }) => isSonucDegisti(body, kayitliSonuc))
    .map(({ body }) => body);

  return {
    siraNo: islemId,
    aracId: values.plakaID || 0,
    surucuId: values.surucuID || 0,
    dorseIds: toArray(values.dorseID),
    km: Number(values.km) || 0,
    lokasyonId: values.lokasyonId || 0,
    formId,
    tarih: formatIsoDateTimeForApi(values.tarih),
    durum,
    gecisKarari: kayit ? Boolean(kayit.gecisKarari) : false,
    aciklama: String(values.aciklama ?? "").trim(),
    checkResults,
  };
};

// Uygunsuzluk ekranındaki düzeltme/giderildi/geçersiz işlemi: detaydaki üst alanlar olduğu gibi, checkResults'ta yalnızca
// değişen sonuç gönderilir. Cevap sonucun metniyse yeni sonuca göre güncellenir; cevap alanıyla girilmiş değer korunur.
export const buildUygunsuzlukGuncellemeBody = ({ kayit, sonuc, durum, aciklama }) => {
  const cevapSonucMetni = sonuc.cevap === SONUC_CEVAPLARI[sonuc.durum];

  return {
    siraNo: kayit.siraNo,
    aracId: kayit.aracId || 0,
    surucuId: kayit.surucuId || 0,
    dorseIds: toArray(kayit.dorseIds),
    km: Number(kayit.km) || 0,
    lokasyonId: kayit.lokasyonId || 0,
    formId: kayit.formId,
    tarih: formatIsoDateTimeForApi(kayit.tarih),
    durum: KAYIT_DURUM.UYGUN,
    gecisKarari: Boolean(kayit.gecisKarari),
    aciklama: kayit.aciklama || "",
    checkResults: [
      {
        siraNo: sonuc.siraNo,
        islemId: kayit.siraNo,
        formId: kayit.formId,
        kontrolMaddeId: sonuc.kontrolMaddeId,
        durum,
        aciklama: String(aciklama ?? "").trim(),
        cevap: cevapSonucMetni ? SONUC_CEVAPLARI[durum] : sonuc.cevap || "",
      },
    ],
  };
};
