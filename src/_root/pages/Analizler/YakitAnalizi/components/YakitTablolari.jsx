import React from "react";
import { Tag } from "antd";
import PropTypes from "prop-types";
import { t } from "i18next";
import DegisimGostergesi from "./DegisimGostergesi";
import SayfaliTabloKarti from "./SayfaliTabloKarti";
import { ARAC_KARSILASTIRMA_TYPE, BIRIM, LOKASYON_PERFORMANS_TYPE, SURUCU_VERIMLILIK_TYPE, TUKETIM_DEGISIM_TYPE, colors } from "../utils/constants";
import { formatNumber, formatWithUnit, safeText } from "../utils/formatters";
import { aracKarsilastirmaRows, lokasyonPerformansRows, surucuVerimlilikRows, tuketimDegisimRows } from "../utils/exportMappers";

// Kolon başlıkları ölçü birimini taşır; birimler çeviri dosyasında değil sabitlerde tutulur
const yakitBasligi = () => `${t("yakit")} (${BIRIM.litre})`;
const mesafeBasligi = () => `${t("mesafe")} (${BIRIM.km})`;
const ortalamaTuketimBasligi = () => `${t("ortTuketim")} (${BIRIM.ortalamaTuketim})`;

// İlk (tanımlayıcı) kolon tasarımdaki gibi kalın yazılır ve genişliksiz bırakılıp kalan alanı doldurur
const anaKolon = (dataIndex, title) => ({
  title,
  dataIndex,
  key: dataIndex,
  ellipsis: true,
  render: (value) => <span style={{ fontWeight: 600, color: colors.title }}>{safeText(value)}</span>,
});

const sayiKolonu = (dataIndex, title, width) => ({ title, dataIndex, key: dataIndex, width, ellipsis: true, render: (value) => formatNumber(value) });

const ortalamaTuketimKolonu = (dataIndex, title, width) => ({ title, dataIndex, key: dataIndex, width, ellipsis: true, render: (value) => formatWithUnit(value, BIRIM.ortalamaTuketim) });

// Durum yerelleştirilmiş metindir (Accept-Language); sabit bir kod gibi yorumlanmadığı için tek renkte gösterilir
const durumKolonu = () => ({ title: t("durum"), dataIndex: "durum", key: "durum", width: 110, ellipsis: true, render: (value) => (value ? <Tag bordered={false}>{value}</Tag> : "-") });

// Tüketim değişiminde düşüş iyidir (yeşil aşağı ok)
const degisimKolonu = (title) => ({ title, dataIndex: "degisimYuzdesi", key: "degisimYuzdesi", width: 110, ellipsis: true, render: (value) => <DegisimGostergesi value={value} /> });

const ortakProps = {
  requestBody: PropTypes.object.isRequired,
  modalSubtitle: PropTypes.string.isRequired,
  onLoadResult: PropTypes.func.isRequired,
};

// type=9: lokasyon adına göre aranır
export function LokasyonYakitPerformansi(props) {
  const columns = [
    anaKolon("lokasyon", t("lokasyon")),
    sayiKolonu("aracSayisi", t("aracSayisi"), 100),
    sayiKolonu("toplamMiktar", yakitBasligi(), 110),
    sayiKolonu("toplamMesafe", mesafeBasligi(), 120),
    sayiKolonu("ortalamaTuketim", ortalamaTuketimBasligi(), 180),
    sayiKolonu("toplamTutar", t("toplamTutar"), 130),
    sayiKolonu("kmBasinaTutar", t("kmBasinaTutar"), 100),
  ];

  return (
    <SayfaliTabloKarti
      {...props}
      type={LOKASYON_PERFORMANS_TYPE}
      title={t("lokasyonYakitPerformansi")}
      columns={columns}
      scrollX={980}
      aramaPlaceholder={t("aramaAlani", { alan: t("lokasyon") })}
      exportRows={lokasyonPerformansRows}
    />
  );
}

LokasyonYakitPerformansi.propTypes = ortakProps;

// type=10: plakaya göre aranır
export function AracBazliYakitKarsilastirmasi(props) {
  const columns = [
    anaKolon("plaka", t("plaka")),
    {
      title: t("aracModel"),
      key: "aracModel",
      width: 240,
      ellipsis: true,
      render: (_, record) => [record.marka, record.model].filter(Boolean).join(" ") || "-",
    },
    sayiKolonu("toplamMesafe", mesafeBasligi(), 120),
    sayiKolonu("toplamMiktar", yakitBasligi(), 110),
    sayiKolonu("ortalamaTuketim", ortalamaTuketimBasligi(), 180),
    sayiKolonu("toplamTutar", t("toplamTutar"), 130),
    sayiKolonu("kmBasinaTutar", t("kmBasinaTutar"), 100),
    durumKolonu(),
  ];

  return (
    <SayfaliTabloKarti
      {...props}
      type={ARAC_KARSILASTIRMA_TYPE}
      title={t("aracBazliYakitKarsilastirmasi")}
      columns={columns}
      scrollX={1210}
      aramaPlaceholder={t("aramaAlani", { alan: t("plaka") })}
      exportRows={aracKarsilastirmaRows}
    />
  );
}

AracBazliYakitKarsilastirmasi.propTypes = ortakProps;

// type=11: plakaya göre aranır
export function YakitTuketimDegisimAnalizi(props) {
  const columns = [
    anaKolon("plaka", t("plaka")),
    ortalamaTuketimKolonu("oncekiOrtalamaTuketim", t("oncekiDonem"), 130),
    ortalamaTuketimKolonu("ortalamaTuketim", t("buDonem"), 130),
    degisimKolonu(t("degisimYuzdesi")),
    durumKolonu(),
  ];

  return (
    <SayfaliTabloKarti
      {...props}
      type={TUKETIM_DEGISIM_TYPE}
      title={t("yakitTuketimDegisimAnalizi")}
      columns={columns}
      scrollX={620}
      aramaPlaceholder={t("aramaAlani", { alan: t("plaka") })}
      exportRows={tuketimDegisimRows}
    />
  );
}

YakitTuketimDegisimAnalizi.propTypes = ortakProps;

// type=12: sürücü adına göre aranır
export function SurucuBazliYakitVerimliligi(props) {
  const columns = [
    anaKolon("surucu", t("surucu")),
    sayiKolonu("toplamMesafe", mesafeBasligi(), 110),
    ortalamaTuketimKolonu("ortalamaTuketim", t("ortTuketim"), 130),
    ortalamaTuketimKolonu("oncekiOrtalamaTuketim", t("oncekiDonem"), 130),
    degisimKolonu(t("degisim")),
    durumKolonu(),
  ];

  return (
    <SayfaliTabloKarti
      {...props}
      type={SURUCU_VERIMLILIK_TYPE}
      title={t("surucuBazliYakitVerimliligi")}
      columns={columns}
      scrollX={740}
      aramaPlaceholder={t("aramaAlani", { alan: t("surucu") })}
      exportRows={surucuVerimlilikRows}
    />
  );
}

SurucuBazliYakitVerimliligi.propTypes = ortakProps;
