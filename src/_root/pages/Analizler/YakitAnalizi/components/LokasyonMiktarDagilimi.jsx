import React, { useMemo } from "react";
import { Empty, Spin, Table } from "antd";
import { Cell, Pie, PieChart, Tooltip } from "recharts";
import PropTypes from "prop-types";
import { t } from "i18next";
import YakitAnalizKarti from "./YakitAnalizKarti";
import { BIRIM, LOKASYON_DAGILIM_PREVIEW_COUNT, colors, digerLokasyonRengi, lokasyonRenkleri } from "../utils/constants";
import { formatNumber, formatShare, formatWithUnit, safeText, sumWithInputPrecision } from "../utils/formatters";
import { miktarBasligi } from "../utils/kolonBasliklari";
import { lokasyonDagilimRows } from "../utils/exportMappers";
import { downloadRowsAsXlsx } from "../../OperasyonAnalizi/utils/exporters";

// Sabit renkler bitince (çok lokasyonlu firmalarda) ton altın açıyla ilerletilir; böylece renkler tekrar etmez
const ALTIN_ACI = 137.508;

const getDilimRengi = (index) =>
  index < lokasyonRenkleri.length ? lokasyonRenkleri[index] : `hsl(${Math.round((index * ALTIN_ACI) % 360)}, 62%, 48%)`;

// Halka grafik ve sağındaki lejant; ortada toplam miktar yazar
function DagilimGorunumu({ dilimler, toplam, boyut }) {
  if (dilimler.length === 0) {
    return <Empty description={t("veriYok")} image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, flexWrap: "wrap" }}>
      <div style={{ position: "relative", width: boyut, height: boyut, flexShrink: 0 }}>
        <PieChart width={boyut} height={boyut}>
          <Pie data={dilimler} dataKey="toplamMiktar" nameKey="lokasyon" innerRadius={boyut * 0.34} outerRadius={boyut / 2 - 4} paddingAngle={1} stroke="#ffffff" isAnimationActive={false}>
            {dilimler.map((dilim) => (
              <Cell key={dilim.anahtar} fill={dilim.renk} />
            ))}
          </Pie>
          <Tooltip formatter={(value, name) => [`${formatWithUnit(value, BIRIM.litre)} (${formatShare(value, toplam)})`, name]} />
        </PieChart>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          <div style={{ fontSize: boyut > 200 ? 20 : 15, fontWeight: 700, color: colors.title, whiteSpace: "nowrap" }}>{formatWithUnit(toplam, BIRIM.litre)}</div>
          <div style={{ fontSize: 11, color: colors.muted }}>{t("toplam")}</div>
        </div>
      </div>

      <div style={{ flex: "1 1 200px", minWidth: 0, maxWidth: 420 }}>
        {dilimler.map((dilim) => (
          <div key={dilim.anahtar} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: `1px solid ${colors.divider}`, fontSize: 12 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: dilim.renk, flexShrink: 0 }} />
            <span style={{ flex: 1, minWidth: 0, color: colors.title, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={dilim.lokasyon}>
              {dilim.lokasyon}
            </span>
            <span style={{ fontWeight: 600, color: colors.title, whiteSpace: "nowrap" }}>{formatWithUnit(dilim.toplamMiktar, BIRIM.litre)}</span>
            <span style={{ width: 48, textAlign: "right", color: colors.muted, whiteSpace: "nowrap" }}>{formatShare(dilim.toplamMiktar, toplam)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

DagilimGorunumu.propTypes = {
  dilimler: PropTypes.arrayOf(PropTypes.object).isRequired,
  toplam: PropTypes.number.isRequired,
  boyut: PropTypes.number.isRequired,
};

// type=8: lokasyonlara göre toplam miktar. Kartta en büyük 6 lokasyon ayrı, kalanlar "Diğer" diliminde;
// Büyüt penceresinde tüm lokasyonlar ayrı dilim olarak gösterilir. Pay oranı toplam miktara göre ekranda hesaplanır.
export default function LokasyonMiktarDagilimi({ rows, loading, modalSubtitle }) {
  const tumDilimler = useMemo(
    () =>
      rows
        .map((item, index) => ({ anahtar: `${item.lokasyonId ?? "lokasyon"}-${index}`, lokasyon: safeText(item.lokasyon), toplamMiktar: Number(item.toplamMiktar) || 0 }))
        .sort((first, second) => second.toplamMiktar - first.toplamMiktar)
        .map((item, index) => ({ ...item, renk: getDilimRengi(index) })),
    [rows]
  );

  const toplam = useMemo(() => sumWithInputPrecision(tumDilimler.map((item) => item.toplamMiktar)), [tumDilimler]);

  const kartDilimleri = useMemo(() => {
    if (tumDilimler.length <= LOKASYON_DAGILIM_PREVIEW_COUNT) {
      return tumDilimler;
    }

    const ilkDilimler = tumDilimler.slice(0, LOKASYON_DAGILIM_PREVIEW_COUNT - 1);
    const digerMiktar = sumWithInputPrecision(tumDilimler.slice(LOKASYON_DAGILIM_PREVIEW_COUNT - 1).map((item) => item.toplamMiktar));

    return [...ilkDilimler, { anahtar: "diger", lokasyon: t("diger"), toplamMiktar: digerMiktar, renk: digerLokasyonRengi }];
  }, [tumDilimler]);

  const baslik = t("lokasyonlaraGoreMiktarDagilimi");
  const handleDownload = () => downloadRowsAsXlsx(lokasyonDagilimRows(tumDilimler), baslik);

  const tabloKolonlari = [
    { title: t("lokasyon"), dataIndex: "lokasyon", key: "lokasyon", ellipsis: true },
    { title: miktarBasligi(), dataIndex: "toplamMiktar", key: "toplamMiktar", width: 160, align: "right", render: (value) => formatNumber(value) },
    { title: t("oran"), key: "oran", width: 110, align: "right", render: (_, record) => formatShare(record.toplamMiktar, toplam) },
  ];

  return (
    <YakitAnalizKarti
      title={baslik}
      modalSubtitle={modalSubtitle}
      onDownload={handleDownload}
      expandedContent={<DagilimGorunumu dilimler={tumDilimler} toplam={toplam} boyut={280} />}
      dataContent={<Table columns={tabloKolonlari} dataSource={tumDilimler} rowKey="anahtar" size="small" pagination={false} locale={{ emptyText: t("veriYok") }} />}
    >
      <Spin spinning={loading}>
        <DagilimGorunumu dilimler={kartDilimleri} toplam={toplam} boyut={180} />
      </Spin>
    </YakitAnalizKarti>
  );
}

LokasyonMiktarDagilimi.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  loading: PropTypes.bool.isRequired,
  modalSubtitle: PropTypes.string.isRequired,
};
