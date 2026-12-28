import { t } from "i18next";
import { formatIsoDateTimeForApi, toDayjsOrNull } from "../../../../utils/dateUtils";
import { toArray } from "../../../../utils/formValueUtils";
import { getSureTarihSaatAraligi } from "../KademeIsEmirleri/constants";
import { CEVAP_TIPI } from "./FormSablonlari/constants";

// Kontrol kaydı durumu. Taslak (4) kontrol işlemleri ekranında, diğerleri kontrol geçmişinde listelenir.
// Taslak dışındaki kayıtta uygun/uygunsuz durumunu backend sonuçlara göre hesaplar.
export const KAYIT_DURUM = {
  UYGUN: 1,
  UYGUNSUZLUK_VAR: 2,
  IPTAL: 3,
  TASLAK: 4,
};

// Kontrol sonucu (madde cevabı) durumu
export const SONUC_DURUM = {
  UYGUN: 1,
  UYGUN_DEGIL: 2,
  UYGULANMAZ: 3,
};

// Sonuç düğmeleriyle cevaplanan maddelerde cevap, seçilen sonucun metnidir (doküman örneği: "Uygun", "Uygun Değil")
export const SONUC_CEVAPLARI = {
  [SONUC_DURUM.UYGUN]: "Uygun",
  [SONUC_DURUM.UYGUN_DEGIL]: "Uygun Değil",
  [SONUC_DURUM.UYGULANMAZ]: "Uygulanmaz",
};

// Sonuç düğmelerine ek olarak açılan cevap alanı. Seçenekleri olan madde (Seçim tipi ya da backend'den seçenekli gelen
// başka bir tip) seçenekler arasından cevaplanır; Uygun/Uygun Değil ve tanımsız tiplerde ek alan yoktur.
export const CEVAP_ALANI = {
  EVET_HAYIR: "evetHayir",
  VAR_YOK: "varYok",
  SECIM: "secim",
  METIN: "metin",
  SAYI: "sayi",
  TARIH: "tarih",
};

// Sabit iki seçenekle cevaplanan alanlar. Backend'e Türkçe değer gider, ekranda çeviri anahtarıyla gösterilir.
const SABIT_CEVAPLAR = {
  [CEVAP_ALANI.EVET_HAYIR]: [
    { value: "Evet", labelKey: "evet" },
    { value: "Hayır", labelKey: "hayir" },
  ],
  [CEVAP_ALANI.VAR_YOK]: [
    { value: "Var", labelKey: "var" },
    { value: "Yok", labelKey: "yok" },
  ],
};

export const isSabitCevapAlani = (cevapAlani) => Boolean(SABIT_CEVAPLAR[cevapAlani]);

// Etiketler dil değişimine uysun diye seçenekler her çağrıda üretilir
export const getSabitCevapOptions = (cevapAlani) => (SABIT_CEVAPLAR[cevapAlani] || []).map(({ value, labelKey }) => ({ value, label: t(labelKey) }));

export const getCevapAlani = (madde) => {
  if (!madde) return null;
  if (madde.cevapTipi === CEVAP_TIPI.EVET_HAYIR) return CEVAP_ALANI.EVET_HAYIR;
  if (madde.cevapTipi === CEVAP_TIPI.VAR_YOK) return CEVAP_ALANI.VAR_YOK;
  if (madde.cevapTipi !== CEVAP_TIPI.UYGUN_UYGUN_DEGIL && Array.isArray(madde.cevapSecenekleri) && madde.cevapSecenekleri.length > 0) return CEVAP_ALANI.SECIM;
  if (madde.cevapTipi === CEVAP_TIPI.METIN) return CEVAP_ALANI.METIN;
  if (madde.cevapTipi === CEVAP_TIPI.SAYI) return CEVAP_ALANI.SAYI;
  if (madde.cevapTipi === CEVAP_TIPI.TARIH) return CEVAP_ALANI.TARIH;
  return null;
};

// Kayıttaki dorselerin plakaları. Detay yanıtında dizi (dorsePlakalari) gelir; liste satırında dizi yoksa tekil dorsePlaka gösterilir.
export const getDorsePlakaMetni = (kayit) => toArray(kayit?.dorsePlakalari).join(", ") || kayit?.dorsePlaka || "";

// Filtre gövdesindeki geçiş kararı sayısaldır (kayıt DTO'sunda boolean'dır)
export const GECIS_KARARI_FILTRE = {
  TUMU: 0,
  IZIN_VERILDI: 1,
  IZIN_VERILMEDI: 2,
};

// Kontrol geçmişi KPI kutularının type değerleri
export const KONTROL_KPI = {
  TOPLAM: 1,
  UYGUN: 2,
  UYGUNSUZLUK: 3,
  UYGUNLUK_ORANI: 4,
};

const KAYIT_DURUM_TANIMLARI = {
  [KAYIT_DURUM.UYGUN]: { labelKey: "uygun", color: "#16a34a" },
  [KAYIT_DURUM.UYGUNSUZLUK_VAR]: { labelKey: "uygunsuzlukVar", color: "#dc2626" },
  [KAYIT_DURUM.IPTAL]: { labelKey: "iptalEdildi", color: "#8c8c8c" },
  [KAYIT_DURUM.TASLAK]: { labelKey: "taslak", color: "#d97706" },
};

const SONUC_DURUM_TANIMLARI = {
  [SONUC_DURUM.UYGUN]: { labelKey: "uygun", color: "#16a34a" },
  [SONUC_DURUM.UYGUN_DEGIL]: { labelKey: "uygunDegil", color: "#dc2626" },
  [SONUC_DURUM.UYGULANMAZ]: { labelKey: "uygulanmaz", color: "#8c8c8c" },
};

const GECIS_KARARI_TANIMLARI = {
  true: { labelKey: "izinVerildi", color: "#16a34a" },
  false: { labelKey: "izinVerilmedi", color: "#dc2626" },
};

export const getKayitDurumTanimi = (durum) => KAYIT_DURUM_TANIMLARI[Number(durum)] || null;
export const getSonucDurumTanimi = (durum) => SONUC_DURUM_TANIMLARI[Number(durum)] || null;
export const getGecisKarariTanimi = (gecisKarari) => GECIS_KARARI_TANIMLARI[Boolean(gecisKarari)];

// Kontrol geçmişindeki sonuç filtresi: taslak bu listede yer almaz; seçim yoksa tüm durumlar (0) gönderilir
export const getKayitDurumFiltreOptions = () =>
  [KAYIT_DURUM.UYGUN, KAYIT_DURUM.UYGUNSUZLUK_VAR, KAYIT_DURUM.IPTAL].map((durum) => ({ value: durum, label: t(KAYIT_DURUM_TANIMLARI[durum].labelKey) }));

export const getGecisKarariFiltreOptions = () => [
  { value: GECIS_KARARI_FILTRE.IZIN_VERILDI, label: t("izinVerildi") },
  { value: GECIS_KARARI_FILTRE.IZIN_VERILMEDI, label: t("izinVerilmedi") },
];

// Uygunsuzluk görüntüleme/düzeltme yalnızca geçiş kararı "İzin verilmedi" olan, uygunsuzluk tespit edilmiş kayıtta sunulur.
// İptal edilmiş kayıt güncellenirse backend durumu yeniden hesaplayacağı için bu aksiyonlar iptalde kapalıdır.
export const isUygunsuzlukDuzeltilebilir = (kayit) => kayit?.gecisKarari === false && Number(kayit?.durum) === KAYIT_DURUM.UYGUNSUZLUK_VAR;

// İptal servisi yalnızca geçiş kararı false olan kaydı iptal eder
export const isIptalEdilebilir = (kayit) => kayit?.gecisKarari === false && Number(kayit?.durum) !== KAYIT_DURUM.IPTAL;

// Liste filtresinin tarih aralığı tarih + saat olarak gider (ör. "2026-11-01T00:00:00" – "2026-11-30T23:59:59").
// Özel aralık seçiliyse hazır dönem yok sayılır.
export const getKontrolTarihAraligi = (sure, tarihAraligi) => {
  const [baslangic, bitis] = tarihAraligi || [];
  const baslangicTarih = toDayjsOrNull(baslangic);
  const bitisTarih = toDayjsOrNull(bitis);

  if (baslangicTarih && bitisTarih) {
    return { baslangicTarih: formatIsoDateTimeForApi(baslangicTarih.startOf("day")), bitisTarih: formatIsoDateTimeForApi(bitisTarih.endOf("day")) };
  }

  return getSureTarihSaatAraligi(sure);
};

// Liste ve KPI kutuları aynı filtre gövdesini kullanır. Ekranda olmayan filtreler boş dizi gider;
// durum ve geçiş kararı için 0 "tümü" demektir.
export const buildKontrolFiltreleri = ({ sureFiltre, tarihAraligi, lokasyonIds, durumFiltre, gecisKarariFiltre }) => ({
  aracIds: [],
  surucuIds: [],
  lokasyonIds: Array.isArray(lokasyonIds) ? lokasyonIds : [],
  islemYapanIds: [],
  formIds: [],
  ...getKontrolTarihAraligi(sureFiltre, tarihAraligi),
  durum: durumFiltre || 0,
  gecisKarari: gecisKarariFiltre || GECIS_KARARI_FILTRE.TUMU,
});
