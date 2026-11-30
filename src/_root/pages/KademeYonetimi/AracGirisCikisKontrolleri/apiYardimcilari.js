// Ekleme/güncelleme/iptal/silme yanıtları { status, statusCode, message } gövdesiyle döner
// (ör. ekleme 200, güncelleme 202). Mesajlar src/utils/apiMesajlari.js ile backend'den gösterilir.
export const isBasariliYanit = (response) => response?.data?.status === true && [200, 201, 202].includes(response?.data?.statusCode);
