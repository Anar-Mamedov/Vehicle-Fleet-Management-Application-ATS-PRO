import React, { useState } from "react";
import { Button, Card, Dropdown, Modal, Typography } from "antd";
import { MoreOutlined } from "@ant-design/icons";
import { LuDownload, LuFileSpreadsheet, LuMaximize2 } from "react-icons/lu";
import PropTypes from "prop-types";
import { t } from "i18next";
import { colors } from "../utils/constants";

const { Text } = Typography;

// Büyüt penceresinin gövdesi ile içindeki tablo gövdesi birlikte hesaplanır (RULES.md 14).
// 170px: modal üst boşluğu (20) + iki satırlı başlık (62) + içerik dolgusu (40) + alt boşluk (48).
// Tablo gövdesine kalan: pencere gövdesinden üstteki arama satırı (44), tablo başlığı ve alttaki toplam/sayfalama
// satırı (44) düşülür, 2px pay bırakılır. Başlık tek satırda 36px, grup başlıklı tablolarda iki satırda 71px tutar.
// Yatay kaydırma çubuğu tablo gövdesinin içinde kaldığı için ayrıca düşülmez. Biri değişirse hepsi birlikte güncellenir.
export const EXPANDED_MODAL_BODY_HEIGHT = "calc(100vh - 170px)";
export const getExpandedTableScrollY = (baslikSatiriSayisi) => (baslikSatiriSayisi > 1 ? "calc(100vh - 331px)" : "calc(100vh - 296px)");

// Verileri Görüntüle pencereleri birkaç kolonlu küçük tablolar gösterir; tam genişlikte sayılar etiketlerinden kopar
const DATA_MODAL_WIDTH = 760;

const FIXED_BODY_STYLE = { height: EXPANDED_MODAL_BODY_HEIGHT, overflow: "hidden" };
const SCROLLABLE_BODY_STYLE = { maxHeight: EXPANDED_MODAL_BODY_HEIGHT, overflow: "auto" };

const CARD_STYLE = { borderRadius: 10, border: `1px solid ${colors.cardBorder}`, height: "100%", display: "flex", flexDirection: "column" };
const CARD_HEADER_STYLE = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, padding: "12px 16px", borderBottom: `1px solid ${colors.divider}` };
// Başlık ve seçimler aynı satıra sığmazsa seçimler başlığın altına iner; başlık kesilmez, menü sağ üstte kalır
const CARD_HEADER_MAIN_STYLE = { flex: 1, minWidth: 0, display: "flex", alignItems: "center", flexWrap: "wrap", columnGap: 12, rowGap: 8 };
const CARD_TITLE_STYLE = { flex: "0 1 auto", minWidth: 0, maxWidth: "100%", fontSize: 15, fontWeight: 600, color: colors.title, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
const CARD_BODY_STYLE = { padding: 16, flex: 1 };

const MENU_ICON_STYLE = { fontSize: 15 };

// Excel düğmesi modalın kapatma (X) düğmesiyle çakışmasın diye başlığın sağında boşluk bırakılır
function PencereBasligi({ title, subtitle, onDownload, downloading }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, paddingRight: 40 }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 18, fontWeight: 600, color: colors.title, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
        {/* Pencere yüksekliği iki satırlı başlığa göre hesaplandığı için alt başlık tek satırda kalır; çok sayıda
            lokasyon adı sığmazsa "..." ile kısalır, tam metin üzerine gelince görünür */}
        {subtitle ? (
          <Text type="secondary" ellipsis={{ tooltip: subtitle }} style={{ display: "block", fontSize: 12, fontWeight: 400 }}>
            {subtitle}
          </Text>
        ) : null}
      </div>
      {onDownload ? (
        <Button icon={<LuDownload />} loading={downloading} onClick={onDownload} style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
          {t("excelEAktar")}
        </Button>
      ) : null}
    </div>
  );
}

PencereBasligi.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  onDownload: PropTypes.func,
  downloading: PropTypes.bool,
};

// Yakıt analizi bölümlerinin ortak kart kabuğu: başlık, başlığın yanındaki seçimler ve sağdaki işlem menüsü.
// Menü tasarımdaki sırayla kurulur: grafiklerde "Verileri Görüntüle, Excel'e Aktar, Büyüt", tablolarda "Büyüt, Excel'e Aktar".
export default function YakitAnalizKarti({
  title,
  extra = null,
  modalSubtitle = undefined,
  onDownload = undefined,
  downloading = false,
  expandedContent = null,
  expandedFixedHeight = false,
  dataContent = null,
  onExpandOpen = undefined,
  onExpandedDownload = undefined,
  children,
}) {
  const [expandedOpen, setExpandedOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);

  const expandItem = { key: "expand", icon: <LuMaximize2 style={MENU_ICON_STYLE} />, label: t("buyut") };
  const excelItem = { key: "excel", icon: <LuDownload style={MENU_ICON_STYLE} />, label: t("excelEAktar"), disabled: downloading };
  const dataItem = { key: "data", icon: <LuFileSpreadsheet style={MENU_ICON_STYLE} />, label: t("verileriGoruntule") };
  const menuItems = dataContent ? [dataItem, excelItem, expandItem] : [expandItem, excelItem];

  const handleMenuClick = ({ key }) => {
    if (key === "expand") {
      onExpandOpen?.();
      setExpandedOpen(true);
    }
    if (key === "data") {
      setDataOpen(true);
    }
    if (key === "excel") {
      onDownload?.();
    }
  };

  const pencereBasligi = <PencereBasligi title={title} subtitle={modalSubtitle} onDownload={onDownload} downloading={downloading} />;
  const genisPencereBasligi = onExpandedDownload ? <PencereBasligi title={title} subtitle={modalSubtitle} onDownload={onExpandedDownload} downloading={downloading} /> : pencereBasligi;

  return (
    <>
      <Card bordered={false} style={CARD_STYLE} styles={{ body: { padding: 0, display: "flex", flexDirection: "column", flex: 1 } }}>
        <div style={CARD_HEADER_STYLE}>
          <div style={CARD_HEADER_MAIN_STYLE}>
            <div style={CARD_TITLE_STYLE} title={title}>
              {title}
            </div>
            {extra ? <div style={{ marginLeft: "auto" }}>{extra}</div> : null}
          </div>
          <Dropdown trigger={["click"]} placement="bottomRight" menu={{ items: menuItems, onClick: handleMenuClick }}>
            <Button type="text" size="small" aria-label={title} icon={<MoreOutlined style={{ fontSize: 18, color: colors.muted }} />} />
          </Dropdown>
        </div>
        <div style={CARD_BODY_STYLE}>{children}</div>
      </Card>

      <Modal
        title={genisPencereBasligi}
        open={expandedOpen}
        onCancel={() => setExpandedOpen(false)}
        footer={null}
        width="92vw"
        style={{ top: 20 }}
        styles={{ body: expandedFixedHeight ? FIXED_BODY_STYLE : SCROLLABLE_BODY_STYLE }}
        destroyOnClose
      >
        {expandedContent || children}
      </Modal>

      {dataContent ? (
        <Modal title={pencereBasligi} open={dataOpen} onCancel={() => setDataOpen(false)} footer={null} width={DATA_MODAL_WIDTH} style={{ top: 20 }} styles={{ body: SCROLLABLE_BODY_STYLE }} destroyOnClose>
          {dataContent}
        </Modal>
      ) : null}
    </>
  );
}

YakitAnalizKarti.propTypes = {
  title: PropTypes.string.isRequired,
  extra: PropTypes.node,
  // Büyüt ve Verileri Görüntüle pencerelerinde başlığın altında görünen açıklama (aktif filtreler vb.)
  modalSubtitle: PropTypes.string,
  onDownload: PropTypes.func,
  downloading: PropTypes.bool,
  // Verilmezse Büyüt penceresinde kartın içeriği gösterilir
  expandedContent: PropTypes.node,
  // Kendi içinde kayan tablolarda pencere gövdesi sabit yükseklikte tutulur, tek kaydırma tablonun içindedir
  expandedFixedHeight: PropTypes.bool,
  // Verildiğinde menüye "Verileri Görüntüle" eklenir; grafik bölümlerinin tablo görünümü
  dataContent: PropTypes.node,
  // Büyüt penceresi açılırken çağrılır (pencereye özel arama gibi durumları sıfırlamak için)
  onExpandOpen: PropTypes.func,
  // Büyüt penceresindeki Excel düğmesi farklı kapsamla indirecekse (ör. pencerede yapılan arama) verilir
  onExpandedDownload: PropTypes.func,
  children: PropTypes.node.isRequired,
};
