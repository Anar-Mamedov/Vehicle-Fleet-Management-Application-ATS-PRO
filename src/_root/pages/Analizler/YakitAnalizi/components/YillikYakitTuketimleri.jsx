import React, { useMemo } from "react";
import { Spin, Table } from "antd";
import { useWatch } from "react-hook-form";
import PropTypes from "prop-types";
import { t } from "i18next";
import SelectInput from "../../../../components/form/selects/SelectInput";
import TuketimBarGrafigi from "./TuketimBarGrafigi";
import YakitAnalizKarti from "./YakitAnalizKarti";
import { getGostergeSecenekleri, getYilSecenekleri } from "../utils/grafikSecenekleri";
import { FORM_ALANLARI, colors } from "../utils/constants";
import { formatNumber } from "../utils/formatters";
import { yillikRows } from "../utils/exportMappers";
import { miktarBasligi } from "../utils/kolonBasliklari";
import { downloadRowsAsXlsx } from "../../OperasyonAnalizi/utils/exporters";

// type=6: seçilen yıl aralığındaki her yıl için toplam miktar ve tutar (verisi olmayan yıl 0 döner)
export default function YillikYakitTuketimleri({ rows, loading, modalSubtitle }) {
  const [baslangicYil, bitisYil, gosterge] = useWatch({ name: [FORM_ALANLARI.yillikBaslangicYil, FORM_ALANLARI.yillikBitisYil, FORM_ALANLARI.yillikGosterge] });

  const data = useMemo(
    () =>
      [...rows]
        .sort((first, second) => first.yil - second.yil)
        .map((item) => ({ etiket: String(item.yil), tooltipEtiket: String(item.yil), toplamMiktar: Number(item.toplamMiktar) || 0, toplamTutar: Number(item.toplamTutar) || 0 })),
    [rows]
  );

  // Başlangıç yılı bitişten büyük, bitiş yılı başlangıçtan küçük seçilemez
  const yilSecenekleri = getYilSecenekleri();
  const baslangicSecenekleri = yilSecenekleri.map((option) => ({ ...option, disabled: option.value > bitisYil }));
  const bitisSecenekleri = yilSecenekleri.map((option) => ({ ...option, disabled: option.value < baslangicYil }));

  const baslik = t("yillikYakitTuketimleri");
  const handleDownload = () => downloadRowsAsXlsx(yillikRows(rows), baslik);

  const tabloKolonlari = [
    { title: t("yilTekil"), dataIndex: "yil", key: "yil" },
    { title: miktarBasligi(), dataIndex: "toplamMiktar", key: "toplamMiktar", align: "right", render: (value) => formatNumber(value) },
    { title: t("tutar"), dataIndex: "toplamTutar", key: "toplamTutar", align: "right", render: (value) => formatNumber(value) },
  ];

  const secimler = (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <SelectInput name={FORM_ALANLARI.yillikBaslangicYil} options={baslangicSecenekleri} allowClear={false} style={{ width: 84 }} />
      <span style={{ color: colors.muted }}>–</span>
      <SelectInput name={FORM_ALANLARI.yillikBitisYil} options={bitisSecenekleri} allowClear={false} style={{ width: 84 }} />
      <SelectInput name={FORM_ALANLARI.yillikGosterge} options={getGostergeSecenekleri()} allowClear={false} style={{ width: 110 }} />
    </div>
  );

  return (
    <YakitAnalizKarti
      title={baslik}
      extra={secimler}
      modalSubtitle={`${modalSubtitle} · ${baslangicYil} – ${bitisYil}`}
      onDownload={handleDownload}
      expandedContent={<TuketimBarGrafigi data={data} gosterge={gosterge} color={colors.yillikBar} height={460} />}
      dataContent={<Table columns={tabloKolonlari} dataSource={rows} rowKey="yil" size="small" pagination={false} locale={{ emptyText: t("veriYok") }} />}
    >
      <Spin spinning={loading}>
        <TuketimBarGrafigi data={data} gosterge={gosterge} color={colors.yillikBar} />
      </Spin>
    </YakitAnalizKarti>
  );
}

YillikYakitTuketimleri.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  loading: PropTypes.bool.isRequired,
  modalSubtitle: PropTypes.string.isRequired,
};
