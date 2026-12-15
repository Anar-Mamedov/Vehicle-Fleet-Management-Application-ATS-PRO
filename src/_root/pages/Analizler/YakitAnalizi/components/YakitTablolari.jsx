import React from "react";
import { Tag } from "antd";
import PropTypes from "prop-types";
import { t } from "i18next";
import DegisimGostergesi from "./DegisimGostergesi";
import SayfaliTabloKarti from "./SayfaliTabloKarti";
import { ARAC_KARSILASTIRMA_TYPE, LOKASYON_PERFORMANS_TYPE, SURUCU_VERIMLILIK_TYPE, TUKETIM_DEGISIM_TYPE, colors } from "../utils/constants";
import { formatNumber, safeText } from "../utils/formatters";
import { mesafeBasligi, ortalamaTuketimBasligi, yakitBasligi } from "../utils/kolonBasliklari";
import { aracKarsilastirmaRows, lokasyonPerformansRows, surucuVerimlilikRows, tuketimDegisimRows } from "../utils/exportMappers";

// Her kolon genişlik taşır: Büyüt penceresinde fazla alan kolonlara bu oranla dağılır, ilk kolon tek başına yayılmaz.
// İlk (tanımlayıcı) kolon tasarımdaki gibi kalın yazılır. Uzun ad olabilen kolonlar kartta kartMaxGenislik ile kısalır
// (yarım genişlikteki kartlar 1600px ekranda da sığsın diye); tam ad üzerine gelince ve Büyüt penceresinde görünür.
const anaKolon = (dataIndex, title, width, kartMaxGenislik) => ({
  title,
  dataIndex,
  key: dataIndex,
  width,
  kartMaxGenislik,
  ellipsis: true,
  render: (value) => <span style={{ fontWeight: 600, color: colors.title }}>{safeText(value)}</span>,
});

const sayiKolonu = (dataIndex, title, width) => ({ title, dataIndex, key: dataIndex, width, ellipsis: true, render: (value) => formatNumber(value) });

// Durum yerelleştirilmiş metindir (Accept-Language); sabit bir kod gibi yorumlanmadığı için tek renkte gösterilir
const durumKolonu = () => ({ title: t("durum"), dataIndex: "durum", key: "durum", width: 120, ellipsis: true, render: (value) => (value ? <Tag bordered={false}>{value}</Tag> : "-") });

// Önceki ve bu dönemin ortalama tüketimi tek grup başlığı altında gösterilir; birim diğer tablolardaki gibi
// "Ort. Tüketim (L/100 km)" başlığında yazar, alt başlıklar kısa kaldığı için kartlara sığar
const donemTuketimGrubu = () => ({
  title: ortalamaTuketimBasligi(),
  key: "donemTuketimi",
  align: "center",
  children: [sayiKolonu("oncekiOrtalamaTuketim", t("oncekiDonem"), 140), sayiKolonu("ortalamaTuketim", t("buDonem"), 140)],
});

// Tüketim değişiminde düşüş iyidir (yeşil aşağı ok)
const degisimKolonu = () => ({ title: t("degisimYuzdesi"), dataIndex: "degisimYuzdesi", key: "degisimYuzdesi", width: 120, ellipsis: true, render: (value) => <DegisimGostergesi value={value} /> });

const ortakProps = {
  requestBody: PropTypes.object.isRequired,
  modalSubtitle: PropTypes.string.isRequired,
  onLoadResult: PropTypes.func.isRequired,
};

// type=9: lokasyon adına göre aranır
export function LokasyonYakitPerformansi(props) {
  const columns = [
    anaKolon("lokasyon", t("lokasyon"), 240, 160),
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
      aramaPlaceholder={t("aramaAlani", { alan: t("lokasyon") })}
      exportRows={lokasyonPerformansRows}
    />
  );
}

LokasyonYakitPerformansi.propTypes = ortakProps;

// type=10: plakaya göre aranır
export function AracBazliYakitKarsilastirmasi(props) {
  const columns = [
    anaKolon("plaka", t("plaka"), 140),
    {
      title: t("aracModel"),
      key: "aracModel",
      width: 280,
      // Uzun marka/model adları kartta tabloyu taşırmasın; tam ad Büyüt penceresinde ve üzerine gelince görünür
      kartMaxGenislik: 220,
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
      aramaPlaceholder={t("aramaAlani", { alan: t("plaka") })}
      exportRows={aracKarsilastirmaRows}
    />
  );
}

AracBazliYakitKarsilastirmasi.propTypes = ortakProps;

// type=11: plakaya göre aranır
export function YakitTuketimDegisimAnalizi(props) {
  const columns = [
    anaKolon("plaka", t("plaka"), 160),
    donemTuketimGrubu(),
    degisimKolonu(),
    durumKolonu(),
  ];

  return (
    <SayfaliTabloKarti
      {...props}
      type={TUKETIM_DEGISIM_TYPE}
      title={t("yakitTuketimDegisimAnalizi")}
      columns={columns}
      aramaPlaceholder={t("aramaAlani", { alan: t("plaka") })}
      exportRows={tuketimDegisimRows}
    />
  );
}

YakitTuketimDegisimAnalizi.propTypes = ortakProps;

// type=12: sürücü adına göre aranır. Dönem kolonları Tüketim Değişim Analizi ile aynı sırada ve adla gösterilir.
export function SurucuBazliYakitVerimliligi(props) {
  const columns = [
    anaKolon("surucu", t("surucu"), 220, 130),
    sayiKolonu("toplamMesafe", mesafeBasligi(), 110),
    donemTuketimGrubu(),
    degisimKolonu(),
    durumKolonu(),
  ];

  return (
    <SayfaliTabloKarti
      {...props}
      type={SURUCU_VERIMLILIK_TYPE}
      title={t("surucuBazliYakitVerimliligi")}
      columns={columns}
      aramaPlaceholder={t("aramaAlani", { alan: t("surucu") })}
      exportRows={surucuVerimlilikRows}
    />
  );
}

SurucuBazliYakitVerimliligi.propTypes = ortakProps;
