import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, Popover, Typography } from "antd";
import { MoreOutlined } from "@ant-design/icons";
import { t } from "i18next";
import Sil from "./components/Sil";
import RequestToService from "../../../../../components/RequestToService";
import OnayaGonder from "./components/OnayaGonder";
import Iptal from "./components/Iptal";
import KademeyeAktarModal from "./components/KademeyeAktarModal";
import IsEmriUpdateModal from "../../../../KademeYonetimi/KademeIsEmirleri/update/UpdateModal";
import useModulGorunur from "../../../../../../hooks/useModulGorunur";

const { Text } = Typography;

// Kademeye Aktar yalnızca müşterinin menüsünde Kademe Yönetimi varsa gösterilir (GetClientModules menuAdi)
const KADEME_YONETIMI_MODULU = "kademeYonetimi";

export default function ContextMenu({ selectedRows, refreshTableData, approvalStatus }) {
  const [visible, setVisible] = useState(false);
  const [kademeyeAktarAcik, setKademeyeAktarAcik] = useState(false);
  const [isEmriId, setIsEmriId] = useState(null);
  const kademeYonetimiGorunur = useModulGorunur(KADEME_YONETIMI_MODULU);

  const handleVisibleChange = (visible) => {
    setVisible(visible);
  };

  const hidePopover = () => {
    setVisible(false);
  };

  const openKademeyeAktar = () => {
    hidePopover();
    setKademeyeAktarAcik(true);
  };

  // Tek kayıt aktarıldıysa açılan iş emri, Servise Aktar'daki gibi hemen gösterilir
  const handleAktarildi = (yeniIsEmriId) => {
    refreshTableData();
    setIsEmriId(yeniIsEmriId);
  };

  // Check if all selected rows have status "beklemede" or "inceleniyor"
  const allRowsAreBeklemede = selectedRows.every((row) => {
    const status = row.talepDurum?.trim().toLowerCase();
    return status === "beklemede" || status === "incelemede";
  });

  // Check if all selected rows have status "beklemede", "inceleniyor", or "onaylandi"
  const allRowsAreValidForService = selectedRows.every((row) => {
    const status = row.talepDurum?.trim().toLowerCase();
    return status === "beklemede" || status === "incelemede" || status === "onaylandi";
  });

  const content = (
    <div>
      {selectedRows.length >= 1 && <Sil selectedRows={selectedRows} refreshTableData={refreshTableData} hidePopover={hidePopover} />}
      {selectedRows.length == 1 && allRowsAreBeklemede && <Iptal selectedRows={selectedRows} refreshTableData={refreshTableData} hidePopover={hidePopover} />}
      {selectedRows.length >= 1 && allRowsAreValidForService && <RequestToService selectedRows={selectedRows} refreshTableData={refreshTableData} hidePopover={hidePopover} />}
      {selectedRows.length >= 1 && allRowsAreValidForService && kademeYonetimiGorunur && (
        <Button type="link" onClick={openKademeyeAktar} style={{ padding: "unset", height: "unset" }}>
          {t("kademeyeAktar")}
        </Button>
      )}
      {selectedRows.length >= 1 && approvalStatus && allRowsAreBeklemede && (
        <OnayaGonder selectedRows={selectedRows} refreshTableData={refreshTableData} hidePopover={hidePopover} />
      )}
    </div>
  );
  return (
    <>
      <Popover placement="bottom" content={content} trigger="click" open={visible} onOpenChange={handleVisibleChange}>
        <Button
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0px 5px",
            backgroundColor: "#2BC770",
            borderColor: "#2BC770",
            height: "32px",
          }}
        >
          {selectedRows.length >= 1 && <Text style={{ color: "white", marginLeft: "3px" }}>{selectedRows.length}</Text>}
          <MoreOutlined style={{ color: "white", fontSize: "20px", margin: "0" }} />
        </Button>
      </Popover>
      {/* Aktarım sonrası seçim temizlenince menü içeriği kaldırıldığı için modallar menünün dışında durur */}
      <KademeyeAktarModal open={kademeyeAktarAcik} selectedRows={selectedRows} onClose={() => setKademeyeAktarAcik(false)} onAktarildi={handleAktarildi} />
      <IsEmriUpdateModal selectedRow={isEmriId ? { siraNo: isEmriId } : null} open={Boolean(isEmriId)} onClose={() => setIsEmriId(null)} onRefresh={refreshTableData} />
    </>
  );
}

ContextMenu.propTypes = {
  selectedRows: PropTypes.arrayOf(PropTypes.object).isRequired,
  refreshTableData: PropTypes.func.isRequired,
  approvalStatus: PropTypes.bool,
};
