import { t } from "i18next";
import { formatAbsolutePercent, formatMonthYearLabel, safeText } from "./formatters";
import { buDonemBasligi, mesafeBasligi, miktarBasligi, oncekiDonemBasligi, ortalamaTuketimBasligi, yakitBasligi } from "./kolonBasliklari";

// Excel kolonları ekrandaki tablolarla aynı sırada ve aynı başlıklarla yazılır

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
    [oncekiDonemBasligi()]: item.oncekiOrtalamaTuketim,
    [buDonemBasligi()]: item.ortalamaTuketim,
    [t("degisimYuzdesi")]: formatSignedPercent(item.degisimYuzdesi),
    [t("durum")]: safeText(item.durum),
  }));

export const surucuVerimlilikRows = (rows = []) =>
  rows.map((item) => ({
    [t("surucu")]: safeText(item.surucu),
    [mesafeBasligi()]: item.toplamMesafe,
    [oncekiDonemBasligi()]: item.oncekiOrtalamaTuketim,
    [buDonemBasligi()]: item.ortalamaTuketim,
    [t("degisimYuzdesi")]: formatSignedPercent(item.degisimYuzdesi),
    [t("durum")]: safeText(item.durum),
  }));
