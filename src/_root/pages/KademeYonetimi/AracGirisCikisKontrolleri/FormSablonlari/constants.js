import { t } from "i18next";

// Şablon alanlarında backend'e Türkçe değerler gider (örnek: kontrolYonu "Giriş", varlikTipi "Araç");
// ekranda her değer çeviri anahtarıyla gösterilir. Tanımlı olmayan bir değer gelirse olduğu gibi gösterilir.
export const KONTROL_YONU = {
  GIRIS: "Giriş",
  CIKIS: "Çıkış",
};

export const VARLIK_TIPI = {
  ARAC: "Araç",
  DORSE: "Dorse",
  EKIPMAN: "Ekipman",
};

// Cevap tipleri. Uygun/Uygun Değil varsayılandır ve kontrolde yalnızca sonuç düğmeleriyle cevaplanır;
// diğer tiplerde sonuç düğmelerine ek olarak bir cevap alanı açılır. Seçim tipinin seçenekleri cevapSecenekleri'nde tutulur.
export const CEVAP_TIPI = {
  UYGUN_UYGUN_DEGIL: "Uygun/Uygun Değil",
  EVET_HAYIR: "Evet/Hayır",
  VAR_YOK: "Var/Yok",
  SECIM: "Seçim",
  METIN: "Metin",
  SAYI: "Sayı",
  TARIH: "Tarih",
};

const ETIKET_ANAHTARLARI = {
  [KONTROL_YONU.GIRIS]: "giris",
  [KONTROL_YONU.CIKIS]: "cikis",
  [VARLIK_TIPI.ARAC]: "arac",
  [VARLIK_TIPI.DORSE]: "dorse",
  [VARLIK_TIPI.EKIPMAN]: "ekipman",
  [CEVAP_TIPI.UYGUN_UYGUN_DEGIL]: "cevapTipiUygunUygunDegil",
  [CEVAP_TIPI.EVET_HAYIR]: "cevapTipiEvetHayir",
  [CEVAP_TIPI.VAR_YOK]: "cevapTipiVarYok",
  [CEVAP_TIPI.SECIM]: "cevapTipiSecim",
  [CEVAP_TIPI.METIN]: "cevapTipiMetin",
  [CEVAP_TIPI.SAYI]: "cevapTipiSayi",
  [CEVAP_TIPI.TARIH]: "cevapTipiTarih",
};

export const getSablonDegerEtiketi = (value) => {
  if (!value) return "";
  return ETIKET_ANAHTARLARI[value] ? t(ETIKET_ANAHTARLARI[value]) : value;
};

// Etiketler dil değişimine uysun diye seçenekler her çağrıda üretilir
const toOptions = (values) => values.map((value) => ({ value, label: getSablonDegerEtiketi(value) }));

export const getKontrolYonuOptions = () => toOptions(Object.values(KONTROL_YONU));
export const getVarlikTipiOptions = () => toOptions(Object.values(VARLIK_TIPI));
export const getCevapTipiOptions = () => toOptions(Object.values(CEVAP_TIPI));

export const isSecenekliCevapTipi = (cevapTipi) => cevapTipi === CEVAP_TIPI.SECIM;

// Şablon kartındaki durum filtresi
export const SABLON_DURUM_FILTRESI = {
  AKTIF: "aktif",
  PASIF: "pasif",
};

export const getSablonDurumFiltreOptions = () => [
  { value: SABLON_DURUM_FILTRESI.AKTIF, label: t("aktif") },
  { value: SABLON_DURUM_FILTRESI.PASIF, label: t("pasif") },
];

export const SABLON_MODAL_MODU = {
  EKLE: "ekle",
  DUZENLE: "duzenle",
  KOPYALA: "kopyala",
};

// Kontrol İşlemleri ekranı bu route state'iyle açılınca seçilen şablonla yeni kontrol başlatılır
export const YENI_KONTROL_SABLON_STATE = "yeniKontrolSablonId";

// Backend maddeleri siraNo'ya göre azalan sırada döndürüyor; ekranda eklenme sırasıyla (siraNo artan) gösterilir
export const getSiraliMaddeler = (sablon) =>
  [...(Array.isArray(sablon?.checkListItems) ? sablon.checkListItems : [])].sort((a, b) => (Number(a.siraNo) || 0) - (Number(b.siraNo) || 0));

// Kart ve şablon seçiminde gösterilen madde sayıları
export const getMaddeSayilari = (sablon) => {
  const maddeler = Array.isArray(sablon?.checkListItems) ? sablon.checkListItems : [];
  return {
    madde: maddeler.length,
    kritik: maddeler.filter((madde) => madde.kritik).length,
    zorunlu: maddeler.filter((madde) => madde.zorunlu).length,
  };
};
