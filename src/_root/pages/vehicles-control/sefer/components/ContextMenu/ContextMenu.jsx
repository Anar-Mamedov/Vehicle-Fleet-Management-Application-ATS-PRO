import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, Popover, Typography } from "antd";
import { MoreOutlined, CarOutlined } from "@ant-design/icons";
import { t } from "i18next";
import Sil from "./components/Sil";
import Kopyala from "./components/Kopyala";
import TopluOperasyonModal from "../../toplu-operasyon/TopluOperasyonModal";

const { Text } = Typography;

export default function ContextMenu({ selectedRows, refreshTableData }) {
  const [visible, setVisible] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);

  const handleVisibleChange = (visible) => {
    setVisible(visible);
  };

  const hidePopover = () => {
    setVisible(false);
  };

  const openBulkModal = () => {
    hidePopover();
    setIsBulkOpen(true);
  };

  const content = (
    <div>
      <Button style={{ paddingLeft: "0px" }} type="link" icon={<CarOutlined />} onClick={openBulkModal}>
        {t("aracSecerekOperasyonOlustur")}
      </Button>
      {selectedRows.length >= 1 && (
        <>
          <Kopyala selectedRows={selectedRows} refreshTableData={refreshTableData} hidePopover={hidePopover} />
          <Sil selectedRows={selectedRows} refreshTableData={refreshTableData} hidePopover={hidePopover} />
        </>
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
      <TopluOperasyonModal open={isBulkOpen} onClose={() => setIsBulkOpen(false)} onRefresh={refreshTableData} />
    </>
  );
}

ContextMenu.propTypes = {
  selectedRows: PropTypes.arrayOf(PropTypes.object).isRequired,
  refreshTableData: PropTypes.func.isRequired,
};
