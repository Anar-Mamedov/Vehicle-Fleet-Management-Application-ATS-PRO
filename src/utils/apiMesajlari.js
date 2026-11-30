import { message } from "antd";
import { t } from "i18next";

// API yanıtlarının başarı ve hata mesajlarını backend üretir (Accept-Language'e göre); frontend mesaj metni yazmaz.
// Mesaj, yanıt gövdesinde ({ status, statusCode, message }) ya da axios hatasının yanıtında gelir.
export const getApiMesaji = (kaynak) => kaynak?.response?.data?.message || kaynak?.data?.message || "";

// İşlemin başarılı olup olmadığı yalnızca yanıt gövdesindeki statusCode'a göre belirlenir: 2xx (200–299, 204 dahil) başarılıdır
export const isApiBasarili = (response) => {
  const statusCode = Number(response?.data?.statusCode);
  return statusCode >= 200 && statusCode < 300;
};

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

// Ekleme, güncelleme, iptal, silme gibi işlemlerin sonucu: başarı/hata ikonu statusCode'a göre seçilir, metin backend'in
// mesajıdır. Sonucu döndürür; başarılıysa çağıran listeyi yeniler, modalı kapatır.
export const showApiSonucMesaji = (response) => {
  const basarili = isApiBasarili(response);
  if (basarili) showApiBasariMesaji(response);
  else showApiHataMesaji(response);
  return basarili;
};
