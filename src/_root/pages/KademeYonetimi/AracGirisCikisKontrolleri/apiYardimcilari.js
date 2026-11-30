import { t } from "i18next";

// Ekleme/güncelleme/iptal/silme yanıtları { status, statusCode, message } gövdesiyle döner
// (ör. ekleme 200, güncelleme 202). Hata mesajı backend'de Accept-Language'e göre yerelleştirilir.
export const isBasariliYanit = (response) => response?.data?.status === true && [200, 201, 202].includes(response?.data?.statusCode);

// Mesaj ya başarısız yanıtın gövdesinde ya da axios hatasının yanıtında gelir; yoksa genel mesaj gösterilir
export const getHataMesaji = (kaynak) => kaynak?.response?.data?.message || kaynak?.data?.message || t("islemBasarisiz");
