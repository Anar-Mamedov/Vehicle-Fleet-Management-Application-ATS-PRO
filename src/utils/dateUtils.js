import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import "dayjs/locale/tr";

dayjs.extend(customParseFormat);

// API'ye gönderilen ve API'den alınan TÜM tarih/saat değerleri yalnızca dayjs ile işlenir.
// new Date(), toISOString() veya elle string birleştirme kesinlikle kullanılmaz;
// toISOString() yerel saati UTC'ye çevirdiği için (UTC+3) tarihi bir gün geriye kaydırır.

const API_DATE_FORMAT = "YYYY-MM-DD";
const API_TIME_FORMAT = "HH:mm";
const API_TIME_WITH_SECONDS_FORMAT = "HH:mm:ss";
const API_DATE_TIME_FORMAT = "YYYY-MM-DD HH:mm:ss";
// .NET DateTime alanları (System.Text.Json) tarih ile saat arasında "T" bekler; boşluklu değeri reddeder.
// Sonuna "Z" eklenmez, böylece yerel saat UTC'ye çevrilmez ve tarih kaymaz.
const API_ISO_DATE_TIME_FORMAT = "YYYY-MM-DD[T]HH:mm:ss";
const DISPLAY_TIME_FORMAT = "HH:mm";

// API'den gelen tarih/saat değerini dayjs nesnesine çevirir (DatePicker/TimePicker'a verilecek değer).
export const toDayjsOrNull = (value) => {
  if (!value) {
    return null;
  }

  const parsedDate = dayjs(value);
  return parsedDate.isValid() ? parsedDate : null;
};

// API'den yalnızca saat olarak gelen HH:mm / HH:mm:ss değerini TimePicker için dayjs nesnesine çevirir.
export const toTimeDayjsOrNull = (value) => {
  if (!value) {
    return null;
  }

  if (dayjs.isDayjs(value)) {
    return value.isValid() ? value : null;
  }

  if (typeof value !== "string") {
    return null;
  }

  const parsedTime = dayjs(value.trim(), [API_TIME_FORMAT, API_TIME_WITH_SECONDS_FORMAT], true);
  return parsedTime.isValid() ? parsedTime : null;
};

// API'den HH:mm / HH:mm:ss olarak gelen saati ekranda gösterilecek saat formatına çevirir.
export const formatTimeForDisplay = (value, fallback = "-") => {
  const parsedTime = toTimeDayjsOrNull(value);
  return parsedTime ? parsedTime.format(DISPLAY_TIME_FORMAT) : fallback;
};

// DatePicker değerini API'ye gönderilecek tarih formatına çevirir.
export const formatDateForApi = (value) => {
  const parsedDate = toDayjsOrNull(value);
  return parsedDate ? parsedDate.format(API_DATE_FORMAT) : null;
};

// TimePicker değerini API'ye gönderilecek saat formatına çevirir.
export const formatTimeForApi = (value, withSeconds = false) => {
  const parsedTime = toDayjsOrNull(value);
  if (!parsedTime) {
    return null;
  }

  return parsedTime.format(withSeconds ? API_TIME_WITH_SECONDS_FORMAT : API_TIME_FORMAT);
};

// Tarih + saat değerini API'ye gönderilecek formata çevirir.
export const formatDateTimeForApi = (value) => {
  const parsedDateTime = toDayjsOrNull(value);
  return parsedDateTime ? parsedDateTime.format(API_DATE_TIME_FORMAT) : null;
};

// Tarih + saat değerini .NET DateTime alanının kabul ettiği ISO biçimine (YYYY-MM-DDTHH:mm:ss) çevirir.
export const formatIsoDateTimeForApi = (value) => {
  const parsedDateTime = toDayjsOrNull(value);
  return parsedDateTime ? parsedDateTime.format(API_ISO_DATE_TIME_FORMAT) : null;
};

// Ayrı DatePicker ve TimePicker değerlerini tek bir dayjs tarih + saat değerinde birleştirir.
// Saat boşsa günün başlangıcı (00:00:00) alınır; tarih boşsa null döner.
export const combineDateAndTime = (dateValue, timeValue) => {
  const parsedDate = toDayjsOrNull(dateValue);
  if (!parsedDate) {
    return null;
  }

  const parsedTime = toTimeDayjsOrNull(timeValue);
  const startOfDay = parsedDate.startOf("day");
  return parsedTime ? startOfDay.hour(parsedTime.hour()).minute(parsedTime.minute()) : startOfDay;
};

// Ayrı DatePicker ve TimePicker değerlerini tek bir tarih + saat değeri olarak ISO biçiminde (YYYY-MM-DDTHH:mm:ss) API'ye hazırlar.
// Saat boşsa günün başlangıcı (00:00:00) gönderilir.
export const formatDateAndTimeForApi = (dateValue, timeValue) => formatIsoDateTimeForApi(combineDateAndTime(dateValue, timeValue));

// Ayrı tarih + saat alanlarıyla girilen bitişin başlangıçtan önce olup olmadığını kontrol eder.
// Tarihlerden biri boşsa kontrol yapılmaz; saatlerden biri boşsa yalnızca günler karşılaştırılır.
export const isEndBeforeStart = (startDate, startTime, endDate, endTime) => {
  const start = toDayjsOrNull(startDate);
  const end = toDayjsOrNull(endDate);
  if (!start || !end) {
    return false;
  }

  const parsedStartTime = toTimeDayjsOrNull(startTime);
  const parsedEndTime = toTimeDayjsOrNull(endTime);
  if (!parsedStartTime || !parsedEndTime) {
    return end.isBefore(start, "day");
  }

  const startDateTime = start.hour(parsedStartTime.hour()).minute(parsedStartTime.minute()).second(0);
  const endDateTime = end.hour(parsedEndTime.hour()).minute(parsedEndTime.minute()).second(0);
  return endDateTime.isBefore(startDateTime);
};

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const MINUTES = Array.from({ length: 60 }, (_, minute) => minute);

// TimePicker disabledTime değeri: sınır saatinden önceki ("before") ya da sonraki ("after") saat ve dakikaları kapatır.
const buildDisabledTime = (limitTime, direction) => {
  const isOutOfRange = (value, limit) => (direction === "before" ? value < limit : value > limit);
  const limitHour = limitTime.hour();
  const limitMinute = limitTime.minute();

  return {
    disabledHours: () => HOURS.filter((hour) => isOutOfRange(hour, limitHour)),
    disabledMinutes: (selectedHour) => (selectedHour === limitHour ? MINUTES.filter((minute) => isOutOfRange(minute, limitMinute)) : []),
  };
};

// Ayrı tarih + saat alanlarıyla girilen başlangıç/bitiş çifti için DatePicker disabledDate ve TimePicker disabledTime
// fonksiyonlarını döndürür; bitişi başlangıçtan önceye düşürecek günler ve saatler seçilemez.
// Hangi alan önce seçilirse diğeri ona göre kısıtlanır. Saatler yalnızca iki tarih aynı günse kısıtlanır.
export const getStartEndPickerLimits = (startDate, startTime, endDate, endTime) => {
  const start = toDayjsOrNull(startDate);
  const end = toDayjsOrNull(endDate);
  const parsedStartTime = toTimeDayjsOrNull(startTime);
  const parsedEndTime = toTimeDayjsOrNull(endTime);
  const isSameDay = Boolean(start && end && start.isSame(end, "day"));

  return {
    disabledStartDate: (current) => Boolean(current && end && current.isAfter(end, "day")),
    disabledEndDate: (current) => Boolean(current && start && current.isBefore(start, "day")),
    disabledStartTime: () => (isSameDay && parsedEndTime ? buildDisabledTime(parsedEndTime, "after") : {}),
    disabledEndTime: () => (isSameDay && parsedStartTime ? buildDisabledTime(parsedStartTime, "before") : {}),
  };
};

// Tablo sıralamalarında API'den gelen tarihleri karşılaştırır (boş değerler başa alınır).
export const compareDatesForSorter = (firstValue, secondValue) => {
  const firstDate = toDayjsOrNull(firstValue);
  const secondDate = toDayjsOrNull(secondValue);

  if (!firstDate) {
    return -1;
  }
  if (!secondDate) {
    return 1;
  }

  return firstDate.valueOf() - secondDate.valueOf();
};

// Tarihe kaç takvim günü kaldığını döndürür: bugün 0, gelecek pozitif, geçmiş negatif. Boş veya geçersiz değerde null.
export const getDaysUntil = (value, referenceDate = dayjs()) => {
  const targetDate = toDayjsOrNull(value);
  const reference = toDayjsOrNull(referenceDate);

  if (!targetDate || !reference) {
    return null;
  }

  return targetDate.startOf("day").diff(reference.startOf("day"), "day");
};

// Tarih aralığının kapsadığı her ayın ilk gününü sırayla döndürür (aylık grafiklerde verisi olmayan ayları da göstermek için).
export const getMonthsInRange = (startValue, endValue) => {
  const startDate = toDayjsOrNull(startValue);
  const endDate = toDayjsOrNull(endValue);

  if (!startDate || !endDate) {
    return [];
  }

  const months = [];
  let month = startDate.startOf("month");

  while (!month.isAfter(endDate, "month")) {
    months.push(month);
    month = month.add(1, "month");
  }

  return months;
};
