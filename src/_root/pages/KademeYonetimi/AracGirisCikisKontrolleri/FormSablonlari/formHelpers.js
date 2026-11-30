import { t } from "i18next";
import { toNullable, toNullableId } from "../../KademeIsEmirleri/constants";
import { CEVAP_TIPI, getSiraliMaddeler, isSecenekliCevapTipi } from "./constants";

// Kayıtlı maddenin cevap tipi ve seçenekleri backend'de güncellenmez; ekranda kilitli gösterilir
export const isKayitliMadde = (madde) => Number(madde?.siraNo) > 0;

// "Uygun, Uygun değil" → ["Uygun", "Uygun değil"]
export const parseSecenekler = (value) =>
  String(value ?? "")
    .split(",")
    .map((secenek) => secenek.trim())
    .filter(Boolean);

export const getYeniMadde = (formId = 0) => ({
  siraNo: 0,
  formId,
  maddeAdi: null,
  cevapTipi: CEVAP_TIPI.UYGUN_UYGUN_DEGIL,
  secenekler: null,
  cevapSecenekleri: [],
  zorunlu: false,
  kritik: false,
  gecisiEngeller: false,
});

export const getDefaultSablonValues = () => ({
  siraNo: 0,
  sablonAdi: null,
  kontrolYonu: null,
  varlikTipi: null,
  lokasyon: null,
  lokasyonId: null,
  durum: true,
  aciklama: null,
  checkListItems: [],
});

const maddeToFormValues = (madde) => {
  const cevapSecenekleri = Array.isArray(madde.cevapSecenekleri) ? madde.cevapSecenekleri : [];

  return {
    siraNo: madde.siraNo || 0,
    formId: madde.formId || 0,
    maddeAdi: toNullable(madde.maddeAdi),
    cevapTipi: toNullable(madde.cevapTipi),
    secenekler: cevapSecenekleri.length > 0 ? cevapSecenekleri.join(", ") : null,
    // Kayıtlı maddenin seçenekleri olduğu gibi geri gönderilsin diye ham dizi de saklanır
    cevapSecenekleri,
    zorunlu: Boolean(madde.zorunlu),
    kritik: Boolean(madde.kritik),
    gecisiEngeller: Boolean(madde.gecisiEngeller),
  };
};

// GetFormTemplateItemById yanıtı → form değerleri (lokasyon gösterim, lokasyonId kayıt alanıdır)
export const getSablonFormValues = (sablon) => ({
  siraNo: sablon?.siraNo || 0,
  sablonAdi: toNullable(sablon?.sablonAdi),
  kontrolYonu: toNullable(sablon?.kontrolYonu),
  varlikTipi: toNullable(sablon?.varlikTipi),
  lokasyon: toNullable(sablon?.lokasyon),
  lokasyonId: toNullableId(sablon?.lokasyonId),
  durum: Boolean(sablon?.durum),
  aciklama: toNullable(sablon?.aciklama),
  checkListItems: getSiraliMaddeler(sablon).map(maddeToFormValues),
});

// Kopya yeni bir form olarak eklenir: form ve maddelerin siraNo'su, maddelerin formId'si 0 olur
export const getKopyaSablonFormValues = (sablon) => {
  const values = getSablonFormValues(sablon);

  return {
    ...values,
    siraNo: 0,
    sablonAdi: values.sablonAdi ? t("sablonKopyaAdi", { ad: values.sablonAdi }) : null,
    checkListItems: values.checkListItems.map((madde) => ({ ...madde, siraNo: 0, formId: 0, cevapSecenekleri: [] })),
  };
};

// Madde satırındaki "Kopyala": aynı içerikle henüz kaydedilmemiş yeni bir madde
export const getMaddeKopyasi = (madde, formId) => ({
  ...madde,
  siraNo: 0,
  formId,
  cevapSecenekleri: [],
});

const buildMaddeBody = (madde, formId) => {
  const kayitli = isKayitliMadde(madde);
  // Kayıtlı maddenin cevap tipi/seçenekleri değiştirilemediği için yüklenen değer olduğu gibi gönderilir
  const cevapSecenekleri = kayitli ? madde.cevapSecenekleri || [] : isSecenekliCevapTipi(madde.cevapTipi) ? parseSecenekler(madde.secenekler) : [];

  return {
    siraNo: kayitli ? madde.siraNo : 0,
    // Yeni formda maddeler formId 0 ile gider, form ID'sini backend atar; güncellemede yeni maddeye formun ID'si verilir
    formId: kayitli ? madde.formId : formId,
    maddeAdi: String(madde.maddeAdi ?? "").trim(),
    cevapTipi: madde.cevapTipi || "",
    zorunlu: Boolean(madde.zorunlu),
    kritik: Boolean(madde.kritik),
    gecisiEngeller: Boolean(madde.gecisiEngeller),
    ...(cevapSecenekleri.length > 0 && { cevapSecenekleri }),
  };
};

// Ekleme/güncelleme gövdesi. Başka forma ait madde gönderilmez (madde.formId === form.siraNo);
// aynı ID hem güncel hem silinecek listede yer almaz. Boş diziler gönderilmez, backend boş liste kabul eder.
export const buildSablonBody = (values, silinenMaddeIds = []) => {
  const formId = Number(values.siraNo) || 0;
  const checkListItems = (values.checkListItems || []).map((madde) => buildMaddeBody(madde, formId)).filter((madde) => madde.formId === formId);
  const guncelMaddeIds = new Set(checkListItems.map((madde) => madde.siraNo).filter((siraNo) => siraNo > 0));
  const checkListDeletedItemIds = formId > 0 ? silinenMaddeIds.filter((id) => id > 0 && !guncelMaddeIds.has(id)) : [];

  return {
    siraNo: formId,
    sablonAdi: String(values.sablonAdi ?? "").trim(),
    kontrolYonu: values.kontrolYonu || "",
    varlikTipi: values.varlikTipi || "",
    lokasyonId: values.lokasyonId || 0,
    durum: Boolean(values.durum),
    aciklama: values.aciklama || "",
    ...(checkListItems.length > 0 && { checkListItems }),
    ...(checkListDeletedItemIds.length > 0 && { checkListDeletedItemIds }),
  };
};
