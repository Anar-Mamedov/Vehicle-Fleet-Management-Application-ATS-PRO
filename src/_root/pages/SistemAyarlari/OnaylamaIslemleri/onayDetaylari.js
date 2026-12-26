// Onay türlerinin backend'deki sabit kimlikleri (ApprovalSettings/GetApprovalSettingsList → onayTipId)
export const ONAY_TIPI = {
  LOKASYON_TRANSFERI: 1,
  ARIZA_SERVIS_AKTARIMI: 2,
  IS_TAMAMLAMA: 3,
  MALZEME_TALEBI: 4,
  SERVIS_TAMAMLAMA: 5,
};

const DETAYI_ACILABILEN_TIPLER = Object.values(ONAY_TIPI);

// Onay kayıtlarında onayTipId 0, islemTipi ise kullanıcının dilinde bir metin olarak gelir ("Lokasyon Transferi", "Location Transfer").
// Onay Ayarları aynı metni (tanim) onayTipId ile birlikte verdiği için tür, metin karşılaştırılarak dilden bağımsız bulunur.
// Kayıt onayTipId'yi dolu gönderirse doğrudan o kullanılır.
export const addOnayTipi = (kayitlar, onayAyarlari) => {
  const tipler = new Map(onayAyarlari.map((ayar) => [ayar.tanim, ayar.onayTipId]));
  return kayitlar.map((kayit) => ({ ...kayit, onayTipId: kayit.onayTipId || tipler.get(kayit.islemTipi) || 0 }));
};

// Satırın açacağı detayın türünü (ONAY_TIPI) döndürür; türü bilinmeyen ya da ilgili kaydı gelmeyen (kayitId: 0) satırda null döner
export const getOnayDetayTipi = (kayit) => {
  if (!kayit?.kayitId) return null;
  return DETAYI_ACILABILEN_TIPLER.includes(kayit.onayTipId) ? kayit.onayTipId : null;
};
