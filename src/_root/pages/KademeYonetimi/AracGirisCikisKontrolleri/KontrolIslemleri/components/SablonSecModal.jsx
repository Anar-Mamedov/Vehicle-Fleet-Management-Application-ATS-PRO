import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Button, Empty, Modal, Radio, Spin } from "antd";
import { ArrowRightOutlined } from "@ant-design/icons";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../../hooks/FormattedNumber";
import { hintStyle } from "../../../KademeTanimlari/components/uiStyles";
import { getMaddeSayilari, getSablonDegerEtiketi } from "../../FormSablonlari/constants";

const kartStyle = (secili) => ({
  display: "flex",
  gap: "10px",
  alignItems: "flex-start",
  padding: "14px 16px",
  borderRadius: "8px",
  border: `1px solid ${secili ? "#722ed1" : "#f0f0f0"}`,
  backgroundColor: secili ? "#f9f5ff" : "white",
  cursor: "pointer",
  textAlign: "left",
  width: "100%",
});

// Yeni kontrolden önce aktif şablonlardan biri seçilir
const SablonSecModal = ({ open, sablonlar, loading, onClose, onSec }) => {
  const aktifSablonlar = sablonlar.filter((sablon) => sablon.durum);
  const ilkAktifSablonId = aktifSablonlar[0]?.siraNo ?? null;
  const [seciliId, setSeciliId] = useState(null);

  // Modal her açılışta ilk aktif şablon seçili gelir
  useEffect(() => {
    if (open) setSeciliId(ilkAktifSablonId);
  }, [open, ilkAktifSablonId]);

  const footer = [
    <Button key="iptal" className="btn btn-min cancel-btn" onClick={onClose}>
      {t("iptal")}
    </Button>,
    <Button key="basla" className="btn btn-min primary-btn" disabled={!seciliId} onClick={() => onSec(seciliId)}>
      {t("kontroleBasla")} <ArrowRightOutlined />
    </Button>,
  ];

  return (
    <Modal title={t("kontrolSablonuSec")} open={open} onCancel={onClose} footer={footer} width={760} destroyOnClose>
      <span style={{ ...hintStyle, display: "block", marginBottom: "12px" }}>{t("aktifSablonlar")}</span>
      <Spin spinning={loading}>
        {aktifSablonlar.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("aktifSablonYok")} />
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "10px" }}>
            {aktifSablonlar.map((sablon) => {
              const sayilar = getMaddeSayilari(sablon);
              const secili = seciliId === sablon.siraNo;

              return (
                <button key={sablon.siraNo} type="button" style={kartStyle(secili)} onClick={() => setSeciliId(sablon.siraNo)}>
                  <Radio checked={secili} />
                  <div className="flex flex-col" style={{ gap: "4px", minWidth: 0 }}>
                    <span style={{ fontWeight: 600, color: "#141414" }}>{sablon.sablonAdi}</span>
                    <span style={{ fontSize: "13px" }}>{[getSablonDegerEtiketi(sablon.kontrolYonu), getSablonDegerEtiketi(sablon.varlikTipi)].filter(Boolean).join(" · ")}</span>
                    {sablon.lokasyon && <span style={{ ...hintStyle, textTransform: "uppercase" }}>{sablon.lokasyon}</span>}
                    <span style={{ fontSize: "13px" }}>
                      {t("maddeKritikOzeti", { madde: formatNumberWithLocale(sayilar.madde), kritik: formatNumberWithLocale(sayilar.kritik) })}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Spin>
    </Modal>
  );
};

SablonSecModal.propTypes = {
  open: PropTypes.bool.isRequired,
  sablonlar: PropTypes.array.isRequired,
  loading: PropTypes.bool,
  onClose: PropTypes.func.isRequired,
  onSec: PropTypes.func.isRequired,
};

export default SablonSecModal;
