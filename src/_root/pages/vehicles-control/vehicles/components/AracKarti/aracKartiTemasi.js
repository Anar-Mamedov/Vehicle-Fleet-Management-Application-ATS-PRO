// Araç kartı (ekleme ve güncelleme) tasarımının renkleri ve Ant Design tema ayarları.

export const RENKLER = {
  // src/styles/variables.css içindeki --secondary (ATS turuncusu)
  turuncu: "var(--secondary)",
  turuncuAcik: "rgba(246, 151, 14, 0.12)",
  slate50: "#f8fafc",
  // Pencerenin gri zemini; kartlar bunun üzerinde beyaz durur (referanstaki slate-50/60 koyu maske üstünde beyaz göründüğü için bir ton koyusu)
  sayfaZemini: "#f1f5f9",
  slate100: "#f1f5f9",
  slate200: "#e2e8f0",
  slate400: "#94a3b8",
  slate500: "#64748b",
  slate600: "#475569",
  slate700: "#334155",
  slate800: "#1e293b",
  slate900: "#0f172a",
  kirmizi: "#ef4444",
  mavi: "#0284c7",
};

// Durum şeridindeki nokta renkleri
export const DURUM_RENKLERI = {
  ikame: "#3b82f6",
  arsiv: "#ef4444",
  aktif: "#10b981",
  pasif: "#fbbf24",
};

// Ekleme/güncelleme penceresi: gri zemin (kartlar beyaz)
export const KART_PENCERESI_STILLERI = {
  content: { backgroundColor: RENKLER.sayfaZemini },
};

// Kart içindeki form alanları (input, select, tarih) için ölçüler. Yalnızca alan ızgaralarını sarar;
// kart içinden açılan pencereler bu temanın dışında kalır.
export const ALAN_TEMASI = {
  token: {
    fontSize: 13,
    controlHeight: 36,
    borderRadius: 8,
    colorBorder: "#e2e8f0",
    colorText: "#1e293b",
    colorTextPlaceholder: "#94a3b8",
  },
};

// Sekme çubuğu: aktif sekme rengi ve gizli alt çizgi uygulamanın genel kuralından (antd.css) gelir.
export const SEKME_TEMASI = {
  components: {
    Tabs: {
      titleFontSize: 13,
      itemColor: "#64748b",
      itemHoverColor: "#334155",
      horizontalItemPadding: "12px 16px",
      horizontalItemGutter: 4,
      horizontalMargin: "0 0 24px 0",
    },
  },
};
