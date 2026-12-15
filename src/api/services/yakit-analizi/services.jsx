import http from "../../http";

// Yakıt Analizi V2: kartlar, grafikler ve tablolar aynı uçtan "type" ile alınır.
// Filtreler gövdede gider; tablo tiplerinde (9-12) arama ve sayfalama query string'e eklenir
// (parameter, setPointId, diff, pageSize). Axios params değerleri URL için kodlar.
export const GetFuelAnalysisInfoByTypeService = async (type, body, query = {}) => {
  return await http.post(`/FuelAnalysis/GetInfoByType`, body, { params: { type, ...query } });
};
