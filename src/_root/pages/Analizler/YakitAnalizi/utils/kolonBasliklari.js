import { t } from "i18next";
import { BIRIM } from "./constants";

// Ekrandaki tablo kolonları ve Excel başlıkları aynı metinleri kullanır.
// Ölçü birimi başlıkta yazar, hücrelerde yalnız sayı olur; birimler çeviri dosyasında değil sabitlerde tutulur.
const birimliBaslik = (anahtar, birim) => `${t(anahtar)} (${birim})`;

export const miktarBasligi = () => birimliBaslik("miktar", BIRIM.litre);
export const yakitBasligi = () => birimliBaslik("yakit", BIRIM.litre);
export const mesafeBasligi = () => birimliBaslik("mesafe", BIRIM.km);
export const ortalamaTuketimBasligi = () => birimliBaslik("ortTuketim", BIRIM.ortalamaTuketim);
export const oncekiDonemBasligi = () => birimliBaslik("ortTuketimOncekiDonem", BIRIM.ortalamaTuketim);
export const buDonemBasligi = () => birimliBaslik("ortTuketimBuDonem", BIRIM.ortalamaTuketim);
