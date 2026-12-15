import { t } from "i18next";
import { BIRIM } from "./constants";
import { formatAbsolutePercent, formatMonthYearLabel, safeText } from "./formatters";

// Excel başlıkları ekrandaki kolon başlıklarıyla aynı olsun diye tek yerde tutulur
const miktarBasligi = () => `${t("miktar")} (${BIRIM.litre})`;
const yakitBasligi = () => `${t("yakit")} (${BIRIM.litre})`;
const mesafeBasligi = () => `${t("mesafe")} (${BIRIM.km})`;
const ortalamaTuketimBasligi = () => `${t("ortTuketim")} (${BIRIM.ortalamaTuketim})`;

// Değişim yüzdesi işaretiyle yazılır; Excel'de ok yerine eksi işareti düşüşü gösterir
const formatSignedPercent = (value) => (Number(value) < 0 ? `-${formatAbsolutePercent(value)}` : formatAbsolutePercent(value));

export const yillikRows = (rows = []) =>
  rows.map((item) => ({
    [t("yilTekil")]: item.yil,
    [miktarBasligi()]: item.toplamMiktar,
    [t("tutar")]: item.toplamTutar,
  }));

export const aylikRows = (rows = [], yil) =>
  rows.map((item) => ({
    [t("donem")]: formatMonthYearLabel(yil, item.ay),
    [miktarBasligi()]: item.toplamMiktar,
    [t("tutar")]: item.toplamTutar,
  }));

export const lokasyonDagilimRows = (rows = []) =>
  rows.map((item) => ({
    [t("lokasyon")]: safeText(item.lokasyon),
    [miktarBasligi()]: item.toplamMiktar,
  }));

export const lokasyonPerformansRows = (rows = []) =>
  rows.map((item) => ({
    [t("lokasyon")]: safeText(item.lokasyon),
    [t("aracSayisi")]: item.aracSayisi,
    [yakitBasligi()]: item.toplamMiktar,
    [mesafeBasligi()]: item.toplamMesafe,
    [ortalamaTuketimBasligi()]: item.ortalamaTuketim,
    [t("toplamTutar")]: item.toplamTutar,
    [t("kmBasinaTutar")]: item.kmBasinaTutar,
  }));

export const aracKarsilastirmaRows = (rows = []) =>
  rows.map((item) => ({
    [t("plaka")]: safeText(item.plaka),
    [t("marka")]: safeText(item.marka),
    [t("model")]: safeText(item.model),
    [mesafeBasligi()]: item.toplamMesafe,
    [yakitBasligi()]: item.toplamMiktar,
    [ortalamaTuketimBasligi()]: item.ortalamaTuketim,
    [t("toplamTutar")]: item.toplamTutar,
    [t("kmBasinaTutar")]: item.kmBasinaTutar,
    [t("durum")]: safeText(item.durum),
  }));

export const tuketimDegisimRows = (rows = []) =>
  rows.map((item) => ({
    [t("plaka")]: safeText(item.plaka),
    [`${t("oncekiDonem")} (${BIRIM.ortalamaTuketim})`]: item.oncekiOrtalamaTuketim,
    [`${t("buDonem")} (${BIRIM.ortalamaTuketim})`]: item.ortalamaTuketim,
    [t("degisimYuzdesi")]: formatSignedPercent(item.degisimYuzdesi),
    [t("durum")]: safeText(item.durum),
  }));

export const surucuVerimlilikRows = (rows = []) =>
  rows.map((item) => ({
    [t("surucu")]: safeText(item.surucu),
    [mesafeBasligi()]: item.toplamMesafe,
    [ortalamaTuketimBasligi()]: item.ortalamaTuketim,
    [`${t("oncekiDonem")} (${BIRIM.ortalamaTuketim})`]: item.oncekiOrtalamaTuketim,
    [t("degisimYuzdesi")]: formatSignedPercent(item.degisimYuzdesi),
    [t("durum")]: safeText(item.durum),
  }));
