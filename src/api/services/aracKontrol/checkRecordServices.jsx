import http from "../../http";

// Araç giriş/çıkış kontrol kayıtları (sayfa kodu 00101). Filtreler POST gövdesinde, sayfalama ve pageSize query'de gider.
// Kontrol işlemleri ekranı yalnızca taslakları (durum 4), kontrol geçmişi taslak dışındaki kayıtları listeler.
export const GetDraftRecordsService = async (diff, setPointId, search, filters, pageSize) => {
  return await http.post(`/CheckRecord/GetDraftRecords?setPointId=${setPointId}&diff=${diff}&parameter=${encodeURIComponent(search)}&pageSize=${pageSize}`, filters);
};

export const GetFinalizedRecordsService = async (diff, setPointId, search, filters, pageSize) => {
  return await http.post(`/CheckRecord/GetFinalizedRecords?setPointId=${setPointId}&diff=${diff}&parameter=${encodeURIComponent(search)}&pageSize=${pageSize}`, filters);
};

// Liste yanıtında checkResults boş gelir; sonuçlar yalnızca detaydan okunur ve güncellemeden önce detay alınır
export const GetRecordItemByIdService = async (id) => {
  return await http.get(`/CheckRecord/GetRecordItemById?id=${id}`);
};

// Kontrol sonuçları kayıtla birlikte (checkResults) gönderilir; ayrı bir sonuç servisi yoktur
export const AddRecordItemService = async (data) => {
  return await http.post(`/CheckRecord/AddRecordItem`, data);
};

export const UpdateRecordItemService = async (data) => {
  return await http.post(`/CheckRecord/UpdateRecordItem`, data);
};

// Yalnızca geçiş kararı false olan kaydı iptal eder (durum 3); sonuçlar silinmez
export const CancelRecordItemByIdService = async (id) => {
  return await http.post(`/CheckRecord/CancelRecordItemById?id=${id}`);
};

// Gövde silinecek kayıtların id dizisidir (ör. [42, 43]); bağlı sonuçlar da silinir
export const DeleteRecordItemByIdService = async (ids) => {
  return await http.post(`/CheckRecord/DeleteRecordItemById`, ids);
};

// Kontrol geçmişi KPI kutuları: her kutu ayrı type ile, listeyle aynı arama metni ve filtre gövdesiyle çağrılır; yanıt doğrudan sayıdır
export const GetCheckRecordStatisticsByTypeService = async (type, search, filters) => {
  return await http.post(`/CheckRecordStatistics/GetInfoByType?type=${type}&parameter=${encodeURIComponent(search)}`, filters);
};
