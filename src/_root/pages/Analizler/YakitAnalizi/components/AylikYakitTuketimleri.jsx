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
import { formatMonthShortName, formatMonthYearLabel, formatNumber } from "../utils/formatters";
import { aylikRows } from "../utils/exportMappers";
import { miktarBasligi } from "../utils/kolonBasliklari";
import { downloadRowsAsXlsx } from "../../OperasyonAnalizi/utils/exporters";

// type=7: seçilen yılın 1-12. ayları için toplam miktar ve tutar (verisi olmayan ay 0 döner)
export default function AylikYakitTuketimleri({ rows, loading, modalSubtitle }) {
  const [yil, gosterge] = useWatch({ name: [FORM_ALANLARI.aylikYil, FORM_ALANLARI.aylikGosterge] });

  const siraliSatirlar = useMemo(() => [...rows].sort((first, second) => first.ay - second.ay), [rows]);

  const data = useMemo(
    () =>
      siraliSatirlar.map((item) => ({
        etiket: formatMonthShortName(item.ay),
        tooltipEtiket: formatMonthYearLabel(yil, item.ay),
        toplamMiktar: Number(item.toplamMiktar) || 0,
        toplamTutar: Number(item.toplamTutar) || 0,
      })),
    [siraliSatirlar, yil]
  );

  const baslik = t("aylikYakitTuketimleri");
  const handleDownload = () => downloadRowsAsXlsx(aylikRows(siraliSatirlar, yil), baslik);

  const tabloKolonlari = [
    { title: t("donem"), dataIndex: "ay", key: "ay", render: (value) => formatMonthYearLabel(yil, value) },
    { title: miktarBasligi(), dataIndex: "toplamMiktar", key: "toplamMiktar", align: "right", render: (value) => formatNumber(value) },
    { title: t("tutar"), dataIndex: "toplamTutar", key: "toplamTutar", align: "right", render: (value) => formatNumber(value) },
  ];

  const secimler = (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <SelectInput name={FORM_ALANLARI.aylikYil} options={getYilSecenekleri()} allowClear={false} style={{ width: 84 }} />
      <SelectInput name={FORM_ALANLARI.aylikGosterge} options={getGostergeSecenekleri()} allowClear={false} style={{ width: 110 }} />
    </div>
  );

  return (
    <YakitAnalizKarti
      title={baslik}
      extra={secimler}
      modalSubtitle={`${modalSubtitle} · ${yil}`}
      onDownload={handleDownload}
      expandedContent={<TuketimBarGrafigi data={data} gosterge={gosterge} color={colors.aylikBar} height={460} />}
      dataContent={<Table columns={tabloKolonlari} dataSource={siraliSatirlar} rowKey="ay" size="small" pagination={false} locale={{ emptyText: t("veriYok") }} />}
    >
      <Spin spinning={loading}>
        <TuketimBarGrafigi data={data} gosterge={gosterge} color={colors.aylikBar} />
      </Spin>
    </YakitAnalizKarti>
  );
}

AylikYakitTuketimleri.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  loading: PropTypes.bool.isRequired,
  modalSubtitle: PropTypes.string.isRequired,
};
