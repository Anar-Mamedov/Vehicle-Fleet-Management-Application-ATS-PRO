// Yakıt Analizi V2: POST FuelAnalysis/GetInfoByType?type=1..12
export const KPI_TYPES = [1, 2, 3, 4, 5];
export const YILLIK_TYPE = 6;
export const AYLIK_TYPE = 7;
export const LOKASYON_DAGILIM_TYPE = 8;
export const LOKASYON_PERFORMANS_TYPE = 9;
export const ARAC_KARSILASTIRMA_TYPE = 10;
export const TUKETIM_DEGISIM_TYPE = 11;
export const SURUCU_VERIMLILIK_TYPE = 12;

// Araç grubu kod listesinin numarası (araç kartındaki "Grup" alanıyla aynı liste)
export const ARAC_GRUP_KOD_ID = 101;

// Servis genel tarih aralığının 366 günü aşmasını reddeder (uçlar dahil sayılır)
export const MAX_DATE_RANGE_DAYS = 366;

// Tablolarda ilk istek 10 kayıtla yapılır (backend dokümanı); kartta tasarımdaki gibi ilk 5'i görünür
export const CARD_REQUEST_PAGE_SIZE = 10;
export const CARD_PREVIEW_ROW_COUNT = 5;
// Excel için tüm kayıtlar imleçle bu boyuttaki sayfalarla toplanır
export const EXPORT_PAGE_SIZE = 100;
export const EXPANDED_PAGE_SIZE_STORAGE_KEY = "yakitAnaliziTabloPageSize";

// Lokasyon dağılımı kartında en büyük 6 lokasyon ayrı dilim, kalanı "Diğer" olarak gösterilir
export const LOKASYON_DAGILIM_PREVIEW_COUNT = 6;

// Yıl seçimlerinde içinde bulunulan yıl dahil geriye doğru sunulan yıl sayısı
export const YIL_SECENEK_SAYISI = 10;
// Yıllık grafik ilk açılışta içinde bulunulan yıl dahil geriye dönük bu kadar yılı gösterir
export const YILLIK_VARSAYILAN_YIL_SAYISI = 5;

// Grafik göstergesi: miktar ve tutar aynı yanıtta geldiği için seçim değişince yeni istek atılmaz
export const GOSTERGE = {
  MIKTAR: "toplamMiktar",
  TUTAR: "toplamTutar",
};

// Ölçü birimleri dile göre değişmeyen semboller olduğu için çeviri dosyasında değil burada tutulur
export const BIRIM = {
  litre: "L",
  km: "km",
  ortalamaTuketim: "L/100 km",
};

// Sayfa içindeki react-hook-form alan adları (global form bileşenleri useFormContext bekler)
export const FORM_ALANLARI = {
  tarihAraligi: "yakitAnaliziTarihAraligi",
  arac: "yakitAnaliziArac",
  aracGrup: "yakitAnaliziAracGrup",
  surucu: "yakitAnaliziSurucu",
  // LokasyonTable bu alana seçilen lokasyon adlarını yazar; id listesi onSubmit ile ayrıca tutulur
  lokasyon: "yakitAnaliziLokasyon",
  yillikBaslangicYil: "yakitAnaliziYillikBaslangicYil",
  yillikBitisYil: "yakitAnaliziYillikBitisYil",
  yillikGosterge: "yakitAnaliziYillikGosterge",
  aylikYil: "yakitAnaliziAylikYil",
  aylikGosterge: "yakitAnaliziAylikGosterge",
};

// "Bileşenleri Yönet" ile açılıp kapatılan bölümler; seçim tarayıcıda saklanır
export const BOLUMLER = [
  { key: "ozetKartlari", labelKey: "ozetKartlari" },
  { key: "yillik", labelKey: "yillikYakitTuketimleri" },
  { key: "aylik", labelKey: "aylikYakitTuketimleri" },
  { key: "lokasyonDagilimi", labelKey: "lokasyonlaraGoreMiktarDagilimi" },
  { key: "lokasyonPerformansi", labelKey: "lokasyonYakitPerformansi" },
  { key: "aracKarsilastirmasi", labelKey: "aracBazliYakitKarsilastirmasi" },
  { key: "tuketimDegisimi", labelKey: "yakitTuketimDegisimAnalizi" },
  { key: "surucuVerimliligi", labelKey: "surucuBazliYakitVerimliligi" },
];
export const BOLUM_GORUNURLUK_STORAGE_KEY = "yakitAnaliziGorunurBolumler";

// Alınamayan tipler uyarıda bölüm adlarıyla listelenir
export const TIP_BASLIK_ANAHTARLARI = {
  1: "ozetKartlari",
  2: "ozetKartlari",
  3: "ozetKartlari",
  4: "ozetKartlari",
  5: "ozetKartlari",
  6: "yillikYakitTuketimleri",
  7: "aylikYakitTuketimleri",
  8: "lokasyonlaraGoreMiktarDagilimi",
  9: "lokasyonYakitPerformansi",
  10: "aracBazliYakitKarsilastirmasi",
  11: "yakitTuketimDegisimAnalizi",
  12: "surucuBazliYakitVerimliligi",
};

export const emptyFilters = {
  aracIds: [],
  lokasyonIds: [],
  aracGrupIds: [],
  surucuIds: [],
};

// Filtrelerde seçilen kayıtların adları; yalnız Büyüt pencerelerindeki filtre özetinde gösterilir, isteğe gitmez
export const emptySecimAdlari = {
  lokasyon: [],
  aracGrup: [],
  arac: [],
  surucu: [],
};

// Lovable referans tasarımının renkleri; ana renk tasarımdaki mavi yerine uygulamanın temasıdır
// (global stil .ant-btn-primary için var(--primary) kullanıyor)
export const colors = {
  primary: "var(--primary)",
  pageBackground: "#f1f5f9",
  cardBorder: "#e2e8f0",
  divider: "#eef2f7",
  tableHeader: "#f1f5f9",
  title: "#0f172a",
  muted: "#64748b",
  iconBox: "#f8fafc",
  grid: "#e5e7eb",
  chartCursor: "#e8eefa",
  positive: "#16a34a",
  negative: "#dc2626",
  yillikBar: "#14b8c4",
  aylikBar: "#8a7cc8",
};

// Lokasyon dağılımı dilim renkleri; sıra en büyük lokasyondan başlar. Komşu renkler birbirine benzemesin diye
// ton sırası karışıktır; kartta ilk 5'i, Büyüt penceresinde tüm lokasyonlar kullanılır.
export const lokasyonRenkleri = ["#1d72e8", "#0ea5e9", "#10b981", "#f59e0b", "#8b5cf6", "#f43f5e", "#84cc16", "#a16207", "#4338ca", "#0f766e", "#db2777", "#ea580c"];
// "Diğer" dilimi yalnız kartta kullanılır ve hiçbir lokasyon rengiyle karışmaz
export const digerLokasyonRengi = "#94a3b8";
