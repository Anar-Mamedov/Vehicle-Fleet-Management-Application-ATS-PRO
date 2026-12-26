import { formatIsoDateTimeForApi, toDayjsOrNull } from "../../../../../../utils/dateUtils";

// Çekmecedeki filtre satırlarını ve tarih aralığını, harcama listesi ve raporunun ortak gövdesine çevirir.
// Seçimler ID dizisi olarak gider; seçim yapılmayan filtre hiç gönderilmez. Bitiş günü, günün sonuna kadar dahildir.
export const buildHarcamaFiltresi = (satirlar, baslangic, bitis) => {
  const filtre = {};

  satirlar.forEach(({ alan, degerler }) => {
    if (alan && degerler?.length > 0) filtre[alan] = degerler;
  });

  const baslangicTarih = toDayjsOrNull(baslangic);
  const bitisTarih = toDayjsOrNull(bitis);
  if (baslangicTarih) filtre.baslangicTarih = formatIsoDateTimeForApi(baslangicTarih.startOf("day"));
  if (bitisTarih) filtre.bitisTarih = formatIsoDateTimeForApi(bitisTarih.endOf("day"));

  return filtre;
};
