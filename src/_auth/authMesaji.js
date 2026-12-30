import { getApiMesaji, showApiHataMesaji } from "../utils/apiMesajlari";

// Auth servisleri hata metnini `message` alanında ya da düz metin gövdede döndürür; HTML hata sayfası mesaj sayılmaz
const getAuthMesaji = (kaynak) => {
  const mesaj = getApiMesaji(kaynak);
  if (mesaj) return mesaj;

  const govde = kaynak?.response?.data ?? kaynak?.data;
  const metin = typeof govde === "string" ? govde.trim() : "";
  return metin.startsWith("<") ? "" : metin;
};

// Backend mesaj göndermediyse verilen metin, o da yoksa genel hata mesajı gösterilir
export const showAuthHataMesaji = (kaynak, varsayilanMesaj) => {
  showApiHataMesaji({ data: { message: getAuthMesaji(kaynak) || varsayilanMesaj } });
};
