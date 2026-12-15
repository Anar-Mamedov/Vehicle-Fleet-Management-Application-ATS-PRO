import React from "react";
import { Empty } from "antd";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import PropTypes from "prop-types";
import { t } from "i18next";
import { BIRIM, GOSTERGE, colors } from "../utils/constants";
import { formatNumber, formatWithUnit } from "../utils/formatters";

const TOOLTIP_CURSOR = { fill: colors.chartCursor };
const TOOLTIP_CONTENT_STYLE = { border: `1px solid ${colors.cardBorder}`, borderRadius: 8, boxShadow: "0 6px 16px rgba(15, 23, 42, 0.12)", padding: "8px 12px" };
const TOOLTIP_LABEL_STYLE = { color: colors.title, fontWeight: 600, marginBottom: 4 };
const EKSEN_YAZISI = { fontSize: 11, fill: colors.muted };

export const getGostergeAdi = (gosterge) => (gosterge === GOSTERGE.TUTAR ? t("yakitTutari") : t("yakitMiktari"));

export const formatGostergeDegeri = (value, gosterge) => (gosterge === GOSTERGE.TUTAR ? formatNumber(value) : formatWithUnit(value, BIRIM.litre));

// Yıllık ve aylık yakıt grafikleri: tek seri, seçili göstergeye (miktar/tutar) göre çubuk.
// data satırları: { etiket (eksen), tooltipEtiket, toplamMiktar, toplamTutar }
export default function TuketimBarGrafigi({ data, gosterge, color, height = 260 }) {
  if (data.length === 0) {
    return <Empty description={t("veriYok")} image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  // Grafik sabit yükseklikteki kutuda çizilir: satır içi svg'nin taban çizgisi boşluğu kutudan taşıp
  // Büyüt penceresinde gereksiz kaydırma çubuğu açmasın. İpucu kutusu zaten grafik alanının içinde kalır.
  return (
    <div style={{ height, overflow: "hidden" }}>
      <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid stroke={colors.grid} strokeDasharray="4 4" vertical={false} />
        <XAxis dataKey="etiket" interval={0} tickLine={false} axisLine={false} tick={EKSEN_YAZISI} />
        <YAxis tickLine={false} axisLine={false} tick={EKSEN_YAZISI} tickFormatter={formatNumber} width={64} />
        <Tooltip
          cursor={TOOLTIP_CURSOR}
          contentStyle={TOOLTIP_CONTENT_STYLE}
          labelStyle={TOOLTIP_LABEL_STYLE}
          formatter={(value) => [formatGostergeDegeri(value, gosterge), getGostergeAdi(gosterge)]}
          labelFormatter={(_, payload) => payload?.[0]?.payload?.tooltipEtiket || ""}
        />
        <Bar dataKey={gosterge} fill={color} radius={[3, 3, 0, 0]} maxBarSize={44} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

TuketimBarGrafigi.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      etiket: PropTypes.string.isRequired,
      tooltipEtiket: PropTypes.string.isRequired,
      toplamMiktar: PropTypes.number,
      toplamTutar: PropTypes.number,
    })
  ).isRequired,
  gosterge: PropTypes.oneOf(Object.values(GOSTERGE)).isRequired,
  color: PropTypes.string.isRequired,
  height: PropTypes.number,
};
