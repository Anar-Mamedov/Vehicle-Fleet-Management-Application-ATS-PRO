import dayjs from "dayjs";
import "dayjs/locale/tr";
import "dayjs/locale/en";
import "dayjs/locale/ru";
import "dayjs/locale/az";
import { formatNumberWithLocale } from "../../../../../hooks/FormattedNumber";
import { formatNumber } from "../../OperasyonAnalizi/utils/formatters";

// Sayı ve boş metin biçimlemesi analiz ekranlarında ortaktır; backend'in ondalık hassasiyeti korunur (RULES.md 8)
export { formatNumber, safeText } from "../../OperasyonAnalizi/utils/formatters";

const getCurrentLanguage = () => localStorage.getItem("i18nextLng") || "tr";

const getFractionDigits = (value) => {
  const [, decimals = ""] = String(value ?? "").split(".");
  return decimals.length;
};

const isEmptyNumber = (value) => value === null || value === undefined || value === "" || Number.isNaN(Number(value));

export const formatWithUnit = (value, unit) => (isEmptyNumber(value) ? "-" : `${formatNumber(value)} ${unit}`);

// Servis oran ve değişim alanlarını işaretli yüzde olarak gönderir: -20 = %20 düşüş, 20 = %20 artış.
// Değer zaten yüzde olduğu için 100 ile çarpılmaz; yön ok ile gösterildiğinden işaret atılır.
export const formatAbsolutePercent = (value) => {
  if (isEmptyNumber(value)) {
    return "-";
  }

  const digits = getFractionDigits(Math.abs(Number(value)));
  return `%${formatNumberWithLocale(Math.abs(Number(value)), digits, digits)}`;
};

// Ekranda toplanan değerler (halka grafik toplamı, "Diğer" dilimi) girdilerdeki en fazla ondalık basamağa yuvarlanır;
// aksi halde kayan nokta artığı ekrana taşar (875378.2899999999)
export const sumWithInputPrecision = (values) => {
  const digits = values.reduce((max, value) => Math.max(max, getFractionDigits(value)), 0);
  const total = values.reduce((sum, value) => sum + (Number(value) || 0), 0);
  return Number(total.toFixed(digits));
};

// Halka grafikteki pay oranı ekranda hesaplanır; tasarımdaki gibi tek ondalıkla gösterilir (%33,0)
export const formatShare = (value, total) => {
  if (!Number(total)) {
    return "-";
  }

  return `%${formatNumberWithLocale((Number(value) / Number(total)) * 100, 1, 1)}`;
};

const getMonthDate = (ay) =>
  dayjs()
    .month(Number(ay) - 1)
    .startOf("month");

// Aylık grafik ekseni: kullanıcının dilinde kısa ay adı (Oca, Şub ...)
export const formatMonthShortName = (ay) => {
  const date = getMonthDate(ay);
  return date.isValid() ? date.locale(getCurrentLanguage()).format("MMM") : "-";
};

// Aylık grafik ipucu ve tablo görünümü: "Aralık 2026"
export const formatMonthYearLabel = (yil, ay) => {
  const date = getMonthDate(ay).year(Number(yil));
  return date.isValid() ? date.locale(getCurrentLanguage()).format("MMMM YYYY") : "-";
};
