import React from "react";
import { Card, Col, Grid, Row, Typography } from "antd";
import { LuCircleDollarSign, LuFuel, LuGauge, LuMapPin, LuTruck } from "react-icons/lu";
import PropTypes from "prop-types";
import { t } from "i18next";
import DegisimGostergesi from "./DegisimGostergesi";
import { BIRIM, colors } from "../utils/constants";
import { formatNumber, formatWithUnit } from "../utils/formatters";

const { Text } = Typography;
const { useBreakpoint } = Grid;

// type=1..5 kartları; her kartın değer, önceki dönem alanı ve birimi servis yanıtındaki adlarla eşlenir.
// Tutar para birimi simgesi olmadan gösterilir: para birimi uygulama ayarından gelmediği sürece simge sabit yazılmaz.
const KART_TANIMLARI = [
  { type: 1, titleKey: "toplamYakitTuketimi", Icon: LuFuel, deger: "toplamMiktar", onceki: "oncekiDonemToplamMiktar", getBirim: () => BIRIM.litre },
  { type: 2, titleKey: "toplamYakitTutari", Icon: LuCircleDollarSign, deger: "toplamTutar", onceki: "oncekiDonemToplamTutar", getBirim: () => null },
  {
    type: 3,
    titleKey: "aracBasinaYakitTuketimi",
    Icon: LuTruck,
    deger: "aracBasinaMiktar",
    onceki: "oncekiDonemAracBasinaMiktar",
    getBirim: () => `${BIRIM.litre}/${t("aracBirimi")}`,
  },
  { type: 4, titleKey: "ortalamaTuketim", Icon: LuGauge, deger: "ortalamaTuketim", onceki: "oncekiDonemOrtalamaTuketim", getBirim: () => BIRIM.ortalamaTuketim },
  // Mesafede artış olumlu kabul edilir; tasarımda yukarı ok yeşildir
  { type: 5, titleKey: "toplamMesafe", Icon: LuMapPin, deger: "toplamMesafe", onceki: "oncekiDonemToplamMesafe", getBirim: () => BIRIM.km, artisIyi: true },
];

const formatDeger = (value, birim) => (birim ? formatWithUnit(value, birim) : formatNumber(value));

function KpiKarti({ tanim, data }) {
  const { titleKey, Icon, deger, onceki, getBirim, artisIyi = false } = tanim;
  const birim = getBirim();
  const degerMetni = formatDeger(data?.[deger], birim);
  // Değer 0 iken karşılaştırma her zaman %100 düşüş çıkardığı için değişim satırı gösterilmez
  const degisimGoster = Number(data?.[deger]) !== 0 && data?.oran !== null && data?.oran !== undefined;

  return (
    <Card bordered={false} style={{ borderRadius: 10, border: `1px solid ${colors.cardBorder}`, height: "100%" }} styles={{ body: { padding: 14 } }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8 }}>
        <Text style={{ fontSize: 12, fontWeight: 600, color: colors.title, lineHeight: 1.4 }}>{t(titleKey)}</Text>
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: 8,
            border: `1px solid ${colors.cardBorder}`,
            background: colors.iconBox,
            color: colors.muted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 17,
            flexShrink: 0,
          }}
        >
          <Icon />
        </span>
      </div>
      <div style={{ marginTop: 8, fontSize: 22, fontWeight: 700, color: colors.title, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={degerMetni}>
        {degerMetni}
      </div>
      {degisimGoster ? (
        <div style={{ marginTop: 6, fontSize: 11, display: "flex", alignItems: "center", gap: 6 }} title={`${t("oncekiDonem")}: ${formatDeger(data?.[onceki], birim)}`}>
          <span style={{ color: colors.muted }}>{t("oncekiDonemeGoreBaslik")}</span>
          <DegisimGostergesi value={data.oran} artisIyi={artisIyi} />
        </div>
      ) : null}
    </Card>
  );
}

KpiKarti.propTypes = {
  tanim: PropTypes.shape({
    titleKey: PropTypes.string.isRequired,
    Icon: PropTypes.elementType.isRequired,
    deger: PropTypes.string.isRequired,
    onceki: PropTypes.string.isRequired,
    getBirim: PropTypes.func.isRequired,
    artisIyi: PropTypes.bool,
  }).isRequired,
  data: PropTypes.object,
};

// Beş kart geniş ekranda (xxl) tek satırda eşit dağılır. Daha dar ekranlarda 3+2 dizilir; tek satıra sığmayan
// beşinci kartın kendi satırını tek başına kaplaması (4+1) önlenir.
export default function KpiKartlari({ dataByType }) {
  const screens = useBreakpoint();
  const kartFlex = screens.xxl ? "1 1 0" : "1 1 300px";

  return (
    <Row gutter={[12, 12]}>
      {KART_TANIMLARI.map((tanim) => (
        <Col key={tanim.type} flex={kartFlex}>
          <KpiKarti tanim={tanim} data={dataByType[tanim.type]} />
        </Col>
      ))}
    </Row>
  );
}

KpiKartlari.propTypes = {
  // type numarasına göre servis yanıtları (1-5)
  dataByType: PropTypes.object.isRequired,
};
