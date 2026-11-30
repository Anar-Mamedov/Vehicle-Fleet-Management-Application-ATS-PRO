import { message } from "antd";
import { t } from "i18next";

// API yanıtlarının başarı ve hata mesajlarını backend üretir (Accept-Language'e göre); frontend mesaj metni yazmaz.
// Mesaj, yanıt gövdesinde ({ status, statusCode, message }) ya da axios hatasının yanıtında gelir.
export const getApiMesaji = (kaynak) => kaynak?.response?.data?.message || kaynak?.data?.message || "";

// Başarılı yanıtta backend'in mesajı gösterilir; mesaj gönderilmediyse hiçbir şey gösterilmez
export const showApiBasariMesaji = (response) => {
  const mesaj = getApiMesaji(response);
  if (mesaj) message.success(mesaj);
};

// Hatalı yanıtta backend'in mesajı gösterilir. Genel mesaj yalnızca backend'den hiç mesaj gelmediğinde
// (sunucuya ulaşılamadı, zaman aşımı, gövdesiz yanıt) gösterilir, aksi halde kullanıcı işlemin sonucunu göremez.
export const showApiHataMesaji = (kaynak) => {
  message.error(getApiMesaji(kaynak) || t("islemBasarisiz"));
};
