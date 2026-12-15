import dayjs from "dayjs";
import { GetFuelAnalysisInfoByTypeService } from "../../../../../api/services/yakit-analizi/services";
import { formatDateForApi, toDayjsOrNull } from "../../../../../utils/dateUtils";
import { EXPORT_PAGE_SIZE, KPI_TYPES, MAX_DATE_RANGE_DAYS } from "./constants";

// Tasarımdaki gibi ilk açılışta içinde bulunulan yılın tamamı seçilidir
export const getDefaultDateRange = () => [dayjs().startOf("year"), dayjs().endOf("year")];

// Uçlar dahil gün sayısı servisin 366 günlük sınırını aşmamalı
export const isDateRangeValid = (dateRange) => {
  const start = toDayjsOrNull(dateRange?.[0]);
  const end = toDayjsOrNull(dateRange?.[1]);

  if (!start || !end || end.isBefore(start, "day")) {
    return false;
  }

  return end.startOf("day").diff(start.startOf("day"), "day") + 1 <= MAX_DATE_RANGE_DAYS;
};

export const buildRequestBody = (filters, dateRange) => ({
  baslangicTarih: formatDateForApi(dateRange?.[0]),
  bitisTarih: formatDateForApi(dateRange?.[1]),
  aracIds: filters.aracIds,
  lokasyonIds: filters.lokasyonIds,
  aracGrupIds: filters.aracGrupIds,
  surucuIds: filters.surucuIds,
});

const isPlainObject = (data) => Boolean(data) && typeof data === "object" && !Array.isArray(data);

// Servis hata durumunda 200 ile hata gövdesi dönebildiği için yanıt şekli doğrulanır
const isValidResponse = (type, data) => (KPI_TYPES.includes(type) ? isPlainObject(data) : Array.isArray(data));

// Kart ve grafik tipleri (1-8): geçersiz yanıt ya da hata null döner; sayfa alınamayan bölümleri uyarıda listeler
export const fetchInfoByType = async (type, body) => {
  try {
    const response = await GetFuelAnalysisInfoByTypeService(type, body);
    return isValidResponse(type, response?.data) ? response.data : null;
  } catch {
    return null;
  }
};

// Tablo tipleri (9-12): yanıttaki "page" toplam sayfa, "recordCount" toplam kayıt, "list" o sayfanın satırlarıdır
export const fetchTablePage = async ({ type, body, parameter = "", pageSize, diff = 0, setPointId = 0 }) => {
  const response = await GetFuelAnalysisInfoByTypeService(type, body, { setPointId, diff, pageSize, parameter });
  const data = response?.data;

  if (!isPlainObject(data) || !Array.isArray(data.list)) {
    return null;
  }

  return { rows: data.list, total: Number(data.recordCount) || 0, pageCount: Number(data.page) || 0 };
};

// İmleç: ileri giderken mevcut listenin son, geri giderken ilk satırının siraNo değeri gönderilir
export const getPageCursor = (rows, currentPage, targetPage) => {
  const diff = targetPage - currentPage;

  if (diff > 0) {
    return { diff, setPointId: rows[rows.length - 1]?.siraNo ?? 0 };
  }
  if (diff < 0) {
    return { diff, setPointId: rows[0]?.siraNo ?? 0 };
  }
  return { diff: 0, setPointId: 0 };
};

// Excel çıktısı için tüm kayıtlar imleçle sayfa sayfa toplanır; sayfa sayısı ilk yanıttan alınır
export const fetchAllTableRows = async ({ type, body, parameter }) => {
  const firstPage = await fetchTablePage({ type, body, parameter, pageSize: EXPORT_PAGE_SIZE });
  if (!firstPage) {
    throw new Error("Invalid fuel analysis table response");
  }

  let rows = [...firstPage.rows];
  let lastPageRows = firstPage.rows;

  for (let page = 2; page <= firstPage.pageCount && lastPageRows.length > 0; page += 1) {
    const nextPage = await fetchTablePage({ type, body, parameter, pageSize: EXPORT_PAGE_SIZE, ...getPageCursor(lastPageRows, page - 1, page) });
    if (!nextPage) {
      throw new Error("Invalid fuel analysis table response");
    }

    rows = [...rows, ...nextPage.rows];
    lastPageRows = nextPage.rows;
  }

  return rows;
};
