import { formatIsoDateTimeForApi, toDayjsOrNull } from "../../../../../../../utils/dateUtils";
import { includesSearchText } from "../../../../../../../utils/searchUtils";

// Kod yönetimindeki "plaka değişiklik nedenleri" listesi
export const PLAKA_DEGISIM_NEDENI_KOD_ID = 931;

// Plaka, sonraki değişikliğin yapıldığı günden bir gün öncesine kadar geçerlidir; iki değişiklik aynı günse o gün biter.
const getBitisTarihi = (baslangicDegeri, sonrakiBaslangicDegeri) => {
  const baslangic = toDayjsOrNull(baslangicDegeri);
  const sonrakiBaslangic = toDayjsOrNull(sonrakiBaslangicDegeri);
  if (!sonrakiBaslangic) return null;

  const bitis = sonrakiBaslangic.subtract(1, "day");
  return baslangic && bitis.isBefore(baslangic, "day") ? baslangic : bitis;
};

// GetHistory en son eklenen kaydı başta döndürür ve yalnızca değişiklik tarihini verir: ilk kayıt aktif plakadır,
// diğerlerinin bitişi bir sonraki değişikliğin (dizide bir önceki kaydın) tarihinden bulunur.
export const buildPlakaGecmisi = (kayitlar) =>
  kayitlar.map((kayit, index) => ({
    ...kayit,
    aktif: index === 0,
    bitisTarih: index === 0 ? null : getBitisTarihi(kayit.degisimTarih, kayitlar[index - 1].degisimTarih),
  }));

// Plaka, neden veya kullanıcıya göre arama
export const filterPlakaGecmisi = (kayitlar, arama) =>
  kayitlar.filter((kayit) => [kayit.eskiPlaka, kayit.yeniPlaka, kayit.neden, kayit.degistiren].some((metin) => includesSearchText(metin, arama.trim())));

// Boş bırakılan isteğe bağlı alanlar (undefined) isteğe eklenmez; tarih gönderilmezse sunucu zamanı kullanılır.
export const buildPlakaDegisimBody = ({ aracId, eskiPlaka, yeniPlaka, nedenID, degisimTarih, aciklama }) => ({
  aracId: Number(aracId),
  eskiPlaka,
  yeniPlaka,
  nedenKodId: nedenID || undefined,
  degisimTarih: formatIsoDateTimeForApi(degisimTarih) || undefined,
  aciklama: aciklama?.trim() || undefined,
});
