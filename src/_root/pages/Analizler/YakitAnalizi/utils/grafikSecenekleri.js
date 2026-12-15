import dayjs from "dayjs";
import { t } from "i18next";
import { BIRIM, GOSTERGE, YIL_SECENEK_SAYISI } from "./constants";

// İçinde bulunulan yıldan geriye doğru yıl seçenekleri (en yeni en üstte)
export const getYilSecenekleri = () => {
  const buYil = dayjs().year();
  return Array.from({ length: YIL_SECENEK_SAYISI }, (_, index) => ({ value: buYil - index, label: String(buYil - index) }));
};

// Grafik göstergesi seçenekleri; tutar para birimi simgesi olmadan gösterilir
export const getGostergeSecenekleri = () => [
  { value: GOSTERGE.MIKTAR, label: `${t("miktar")} (${BIRIM.litre})` },
  { value: GOSTERGE.TUTAR, label: t("tutar") },
];
