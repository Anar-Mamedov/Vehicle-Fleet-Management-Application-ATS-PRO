import React from "react";
import PropTypes from "prop-types";
import { useFormContext } from "react-hook-form";
import { Button, Input } from "antd";
import { MenuOutlined, SearchOutlined } from "@ant-design/icons";
import { t } from "i18next";
import SelectInput from "../../../../components/form/selects/SelectInput";
import DateRangeInput from "../../../../components/form/date/DateRangeInput";
import LokasyonTable from "../../../../components/LokasyonTable";
import { getSureOptions } from "../../KademeIsEmirleri/constants";
import { getGecisKarariFiltreOptions, getKayitDurumFiltreOptions } from "../kontrolKaydi";

const ikonButonStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0px 8px",
  height: "32px",
};

// Kontrol listelerinin araç çubuğu. Arama yalnızca araç plakası ve şablon adına uygulanır (backend).
// Filtreler forma yazılır, liste arama düğmesi/Enter ile okunur. Sonuç ve geçiş kararı filtreleri yalnızca geçmişte vardır.
const KontrolFiltreleri = ({ searchTerm, onSearchTermChange, onSearch, onSutunAyarlari, gecmis = false, sagTaraf }) => {
  const { setValue } = useFormContext();

  const handleLokasyonChange = (selectedData) => {
    const ids = Array.isArray(selectedData) ? selectedData.map((item) => item.locationId).filter((id) => id !== undefined && id !== null) : [];
    setValue("lokasyonIds", ids);
  };

  return (
    <div
      style={{
        backgroundColor: "white",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "15px",
        gap: "10px",
        padding: "15px",
        borderRadius: "8px",
      }}
    >
      <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
        <Button style={ikonButonStyle} onClick={onSutunAyarlari} aria-label={t("sutunlariYonet")}>
          <MenuOutlined />
        </Button>
        <Input
          style={{ width: "260px" }}
          type="text"
          placeholder={t("kontrolAramaPlaceholder")}
          value={searchTerm}
          onChange={(e) => onSearchTermChange(e.target.value)}
          onPressEnter={onSearch}
          suffix={<SearchOutlined style={{ color: "#0091ff" }} onClick={onSearch} />}
        />
        <div style={{ width: "130px" }}>
          <SelectInput name="sureFiltre" options={getSureOptions()} allowClear={false} placeholder={t("donem")} />
        </div>
        <DateRangeInput name="tarihAraligi" style={{ width: "230px" }} />
        {gecmis && (
          <>
            <div style={{ width: "160px" }}>
              <SelectInput name="durumFiltre" options={getKayitDurumFiltreOptions()} placeholder={t("tumSonuclar")} />
            </div>
            <div style={{ width: "160px" }}>
              <SelectInput name="gecisKarariFiltre" options={getGecisKarariFiltreOptions()} placeholder={t("tumKararlar")} />
            </div>
          </>
        )}
        <LokasyonTable fieldName="kontrolNoktalariFiltre" multiSelect onSubmit={handleLokasyonChange} placeholder={t("tumKontrolNoktalari")} style={{ width: "200px" }} />
        <Button onClick={onSearch} icon={<SearchOutlined />} style={{ backgroundColor: "#1890ff", borderColor: "#1890ff", color: "#fff" }} aria-label={t("ara")} />
      </div>
      {sagTaraf}
    </div>
  );
};

KontrolFiltreleri.propTypes = {
  searchTerm: PropTypes.string.isRequired,
  onSearchTermChange: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  onSutunAyarlari: PropTypes.func.isRequired,
  gecmis: PropTypes.bool,
  sagTaraf: PropTypes.node,
};

export default KontrolFiltreleri;
