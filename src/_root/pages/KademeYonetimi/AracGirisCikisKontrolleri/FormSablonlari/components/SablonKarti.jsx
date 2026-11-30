import React from "react";
import PropTypes from "prop-types";
import { Button, Dropdown, Tag, Typography } from "antd";
import {
  ArrowRightOutlined,
  CarOutlined,
  CheckCircleOutlined,
  ContainerOutlined,
  CopyOutlined,
  EditOutlined,
  EllipsisOutlined,
  FileProtectOutlined,
  PoweroffOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../../hooks/FormattedNumber";
import { hintStyle } from "../../../KademeTanimlari/components/uiStyles";
import { cerceveButonStyle, menuButonStyle } from "../../../components/islemButonStyles";
import { VARLIK_TIPI, getMaddeSayilari, getSablonDegerEtiketi, getSiraliMaddeler } from "../constants";

const { Text, Paragraph } = Typography;

// Kartta ilk birkaç madde gösterilir; kalanı "…" ile belirtilir
const ONIZLEME_MADDE_SAYISI = 3;

const VARLIK_IKONLARI = {
  [VARLIK_TIPI.ARAC]: CarOutlined,
  [VARLIK_TIPI.DORSE]: ContainerOutlined,
  [VARLIK_TIPI.EKIPMAN]: ToolOutlined,
};

const kartStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  padding: "16px",
  border: "1px solid #f0f0f0",
  borderRadius: "8px",
  backgroundColor: "white",
  minWidth: 0,
};

const ikonKutusuStyle = {
  width: "40px",
  height: "40px",
  borderRadius: "10px",
  backgroundColor: "#f4f0ff",
  color: "#722ed1",
  fontSize: "20px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
};

const sayiStyle = { fontSize: "13px", fontWeight: 600, color: "#141414" };

// Üç düğme en dar kartta (360px) da tek satıra sığsın diye iç boşluk daraltılır
const kartButonStyle = { ...cerceveButonStyle, padding: "0 8px" };

const Sayi = ({ label, value }) => (
  <span style={hintStyle}>
    {label} <span style={sayiStyle}>{formatNumberWithLocale(value)}</span>
  </span>
);

Sayi.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
};

const SablonKarti = ({ sablon, durumDegisiyor, onDuzenle, onKopyala, onKontrolBaslat, onDurumDegistir }) => {
  const Ikon = VARLIK_IKONLARI[sablon.varlikTipi] || FileProtectOutlined;
  const maddeler = getSiraliMaddeler(sablon);
  const sayilar = getMaddeSayilari(sablon);
  const aktif = Boolean(sablon.durum);

  const menu = {
    items: [{ key: "durum", icon: <PoweroffOutlined />, label: aktif ? t("pasifeAl") : t("aktifEt"), disabled: durumDegisiyor }],
    onClick: () => onDurumDegistir(sablon),
  };

  return (
    <div style={kartStyle}>
      <div className="flex" style={{ gap: "12px", alignItems: "flex-start" }}>
        <div style={ikonKutusuStyle}>
          <Ikon />
        </div>
        <div className="flex flex-col" style={{ flex: 1, minWidth: 0 }}>
          <Text strong ellipsis={{ tooltip: sablon.sablonAdi }} style={{ fontSize: "15px" }}>
            {sablon.sablonAdi || "—"}
          </Text>
          <Paragraph style={{ ...hintStyle, marginBottom: 0 }} ellipsis={{ rows: 2, tooltip: sablon.aciklama }}>
            {sablon.aciklama || ""}
          </Paragraph>
        </div>
        <Dropdown menu={menu} trigger={["click"]} placement="bottomRight">
          <Button style={menuButonStyle} icon={<EllipsisOutlined />} aria-label={t("islemler")} />
        </Dropdown>
      </div>

      <div className="flex" style={{ flexWrap: "wrap", gap: "6px" }}>
        {sablon.kontrolYonu && (
          <Tag color="purple" style={{ margin: 0 }}>
            {getSablonDegerEtiketi(sablon.kontrolYonu)}
          </Tag>
        )}
        {sablon.varlikTipi && <Tag style={{ margin: 0 }}>{getSablonDegerEtiketi(sablon.varlikTipi)}</Tag>}
      </div>

      <span style={{ ...hintStyle, textTransform: "uppercase", minHeight: "18px" }}>{sablon.lokasyon || ""}</span>

      <div className="flex flex-col" style={{ gap: "6px", paddingTop: "12px", borderTop: "1px solid #f0f0f0", minHeight: "88px" }}>
        {maddeler.slice(0, ONIZLEME_MADDE_SAYISI).map((madde, index) => (
          <div key={madde.siraNo || index} className="flex" style={{ gap: "8px", alignItems: "center", minWidth: 0 }}>
            <CheckCircleOutlined style={{ color: "#8c8c8c" }} />
            <span style={hintStyle}>{String(index + 1).padStart(2, "0")}</span>
            <Text ellipsis style={{ fontSize: "13px" }}>
              {madde.maddeAdi}
            </Text>
          </div>
        ))}
        {maddeler.length > ONIZLEME_MADDE_SAYISI && <span style={{ ...hintStyle, color: "#722ed1", fontWeight: 600 }}>…</span>}
        {maddeler.length === 0 && <span style={hintStyle}>{t("kontrolMaddesiYok")}</span>}
      </div>

      <div className="flex" style={{ gap: "14px", alignItems: "center", flexWrap: "wrap" }}>
        <Sayi label={t("maddeSayisi")} value={sayilar.madde} />
        <Sayi label={t("kritik")} value={sayilar.kritik} />
        <Sayi label={t("zorunlu")} value={sayilar.zorunlu} />
        <Tag color={aktif ? "green" : "default"} style={{ margin: "0 0 0 auto" }}>
          {aktif ? t("aktif") : t("pasif")}
        </Tag>
      </div>

      <div className="flex" style={{ flexWrap: "wrap", gap: "6px", marginTop: "auto" }}>
        <Button style={kartButonStyle} icon={<EditOutlined />} onClick={() => onDuzenle(sablon)}>
          {t("duzenle")}
        </Button>
        <Button style={kartButonStyle} icon={<CopyOutlined />} onClick={() => onKopyala(sablon)}>
          {t("kopyala")}
        </Button>
        <Button style={{ ...kartButonStyle, color: aktif ? "#722ed1" : undefined }} disabled={!aktif} onClick={() => onKontrolBaslat(sablon)}>
          {t("kontrolBaslat")} <ArrowRightOutlined />
        </Button>
      </div>
    </div>
  );
};

SablonKarti.propTypes = {
  sablon: PropTypes.shape({
    siraNo: PropTypes.number,
    sablonAdi: PropTypes.string,
    aciklama: PropTypes.string,
    kontrolYonu: PropTypes.string,
    varlikTipi: PropTypes.string,
    lokasyon: PropTypes.string,
    durum: PropTypes.bool,
    checkListItems: PropTypes.array,
  }).isRequired,
  durumDegisiyor: PropTypes.bool,
  onDuzenle: PropTypes.func.isRequired,
  onKopyala: PropTypes.func.isRequired,
  onKontrolBaslat: PropTypes.func.isRequired,
  onDurumDegistir: PropTypes.func.isRequired,
};

export default SablonKarti;
