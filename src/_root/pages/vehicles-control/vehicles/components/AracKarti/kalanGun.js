// Yenileme tarihine kalan gün rozetinin tonu: geçmiş ve yakın tarihler kırmızı, yaklaşanlar sarı, uzak olanlar yeşil.
export const KRITIK_GUN_SINIRI = 15;
export const YAKLASAN_GUN_SINIRI = 45;

export const KALAN_GUN_TONLARI = {
  kritik: { zemin: "#fef2f2", renk: "#dc2626" },
  yaklasan: { zemin: "#fffbeb", renk: "#b45309" },
  uzak: { zemin: "#ecfdf5", renk: "#047857" },
};

export const getKalanGunTonu = (kalanGun) => {
  if (kalanGun <= KRITIK_GUN_SINIRI) {
    return "kritik";
  }
  if (kalanGun <= YAKLASAN_GUN_SINIRI) {
    return "yaklasan";
  }
  return "uzak";
};
