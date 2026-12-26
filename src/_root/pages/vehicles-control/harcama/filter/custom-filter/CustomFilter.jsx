import { CloseOutlined, FilterOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Col, Drawer, Row, Typography, Select, Space } from "antd";
import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import styled from "styled-components";
import { useFormContext } from "react-hook-form";
import { t } from "i18next";
import { CodeControlService, CustomCodeControlService } from "../../../../../../api/service";
import { showApiHataMesaji } from "../../../../../../utils/apiMesajlari";
import { filterOptionByLabel } from "../../../../../../utils/searchUtils";
import DateInput from "../../../../../components/form/date/DateInput";
import LokasyonTable from "../../../../../components/LokasyonTable";
import { buildHarcamaFiltresi } from "./harcamaFiltresi";
import "./style.css";

const { Text } = Typography;

const StyledCloseOutlined = styled(CloseOutlined)`
  svg {
    width: 10px;
    height: 10px;
  }
`;

const CloseButton = styled.div`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #80808048;
  cursor: pointer;
`;

const HARCAMA_TURU_KOD_ID = 204;
const LOKASYON_ALANI = "lokasyonIds";

// Filtre alanları API gövdesindeki ID dizilerinin adlarıdır; etiketler çeviri anahtarıdır
const FILTRE_ALANLARI = [
  { value: "aracIds", labelKey: "plaka" },
  { value: "surucuIds", labelKey: "surucu" },
  { value: LOKASYON_ALANI, labelKey: "lokasyon" },
  { value: "harcamaTuruKodIds", labelKey: "harcamaTuru" },
];

// Lokasyon ağaç tablosundan seçildiği için burada yer almaz
const SECENEK_YUKLEYICILERI = {
  aracIds: async () => {
    const response = await CustomCodeControlService("Vehicle/GetVehiclePlates");
    return response.data.map((item) => ({ value: item.aracId, label: item.plaka }));
  },
  surucuIds: async () => {
    const response = await CustomCodeControlService("Driver/GetDriverListForSelectInput");
    return response.data.map((item) => ({ value: item.surucuId, label: item.isim }));
  },
  harcamaTuruKodIds: async () => {
    const response = await CodeControlService(HARCAMA_TURU_KOD_ID);
    return response.data.map((item) => ({ value: item.siraNo, label: item.codeText }));
  },
};

export default function CustomFilter({ onSubmit }) {
  const { watch, getValues } = useFormContext();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [secenekler, setSecenekler] = useState({});

  const startDate = watch("startDate");
  const endDate = watch("endDate");
  const isFilterApplied = rows.length > 0 || Boolean(startDate) || Boolean(endDate);

  const applyFilters = (filterRows) => {
    onSubmit(buildHarcamaFiltresi(filterRows, getValues("startDate"), getValues("endDate")));
  };

  // Tarih, çekmeceden ya da araç çubuğundaki zaman aralığından değişince liste hemen yenilenir.
  // Anahtar karşılaştırması ilk açılışta (tarih boşken) gereksiz ikinci isteği önler.
  const tarihAnahtari = [startDate, endDate].map((tarih) => tarih?.valueOf() ?? "").join("|");
  const uygulananTarihRef = useRef(tarihAnahtari);

  useEffect(() => {
    if (uygulananTarihRef.current === tarihAnahtari) return;
    uygulananTarihRef.current = tarihAnahtari;
    onSubmit(buildHarcamaFiltresi(rows, getValues("startDate"), getValues("endDate")));
  }, [tarihAnahtari, rows, onSubmit, getValues]);

  const updateRow = (rowId, values) => {
    setRows((prevRows) => prevRows.map((row) => (row.id === rowId ? { ...row, ...values } : row)));
  };

  const handleFilterTypeChange = async (alan, rowId) => {
    updateRow(rowId, { alan, degerler: [] });

    const secenekleriYukle = SECENEK_YUKLEYICILERI[alan];
    if (!secenekleriYukle || secenekler[alan]) return;

    try {
      const yeniSecenekler = await secenekleriYukle();
      setSecenekler((prev) => ({ ...prev, [alan]: yeniSecenekler }));
    } catch (error) {
      showApiHataMesaji(error);
    }
  };

  const handleLokasyonChange = (secim, rowId) => {
    updateRow(rowId, { degerler: (secim || []).map((lokasyon) => lokasyon.locationId) });
  };

  const handleSubmit = () => {
    applyFilters(rows);
    setOpen(false);
  };

  // Yalnızca kaldırılan satırın filtresi düşer; diğer satırlar ve tarih aralığı geçerli kalır
  const handleRemoveRow = (rowId) => {
    const kalanSatirlar = rows.filter((row) => row.id !== rowId);
    setRows(kalanSatirlar);
    applyFilters(kalanSatirlar);
  };

  const handleAddFilterClick = () => {
    setRows((prevRows) => [...prevRows, { id: Date.now(), alan: null, degerler: [] }]);
  };

  // Aynı alan iki satırda seçilemez
  const getAlanSecenekleri = (rowId) => {
    const kullanilanlar = rows.filter((row) => row.id !== rowId).map((row) => row.alan);
    return FILTRE_ALANLARI.filter(({ value }) => !kullanilanlar.includes(value)).map(({ value, labelKey }) => ({ value, label: t(labelKey) }));
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        style={{
          display: "flex",
          alignItems: "center",
          backgroundColor: isFilterApplied ? "#EBF6FE" : "#ffffffff",
        }}
      >
        <FilterOutlined />
        <span style={{ marginRight: "5px" }}>{t("filtreler")}</span>
        {isFilterApplied && <span className="blue-dot"></span>}
      </Button>
      <Drawer
        extra={
          <Space>
            <Button type="primary" onClick={handleSubmit}>
              {t("uygula")}
            </Button>
          </Space>
        }
        title={
          <span>
            <FilterOutlined style={{ marginRight: "8px" }} /> {t("filtreler")}
          </span>
        }
        placement="right"
        onClose={() => setOpen(false)}
        open={open}
      >
        <div
          style={{
            marginBottom: "20px",
            border: "1px solid #80808048",
            padding: "15px 10px",
            borderRadius: "8px",
          }}
        >
          <div style={{ marginBottom: "10px" }}>
            <Text style={{ fontSize: "14px" }}>{t("tarihAraligi")}</Text>
          </div>

          <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
            <DateInput name="startDate" placeholder={t("baslangicTarihi")} style={{ width: "100%" }} />
            <Text style={{ fontSize: "14px" }}>-</Text>
            <DateInput name="endDate" placeholder={t("bitisTarihi")} style={{ width: "100%" }} />
          </div>
        </div>
        {rows.map((row) => (
          <Row
            key={row.id}
            style={{
              marginBottom: "10px",
              border: "1px solid #80808048",
              padding: "15px 10px",
              borderRadius: "8px",
            }}
          >
            <Col span={24}>
              <Col
                span={24}
                style={{
                  marginBottom: "10px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text>{t("yeniFiltre")}</Text>
                <CloseButton onClick={() => handleRemoveRow(row.id)}>
                  <StyledCloseOutlined />
                </CloseButton>
              </Col>
              <Col span={24} style={{ marginBottom: "10px" }}>
                <Select
                  style={{ width: "100%", marginBottom: "10px" }}
                  showSearch
                  placeholder={t("filtreSeciniz")}
                  onChange={(value) => handleFilterTypeChange(value, row.id)}
                  value={row.alan || undefined}
                  filterOption={filterOptionByLabel}
                  options={getAlanSecenekleri(row.id)}
                />
                {row.alan === LOKASYON_ALANI && <LokasyonTable multiSelect onSubmit={(secim) => handleLokasyonChange(secim, row.id)} />}
                {row.alan && row.alan !== LOKASYON_ALANI && (
                  <Select
                    mode="multiple"
                    style={{ width: "100%" }}
                    showSearch
                    allowClear
                    placeholder={t("secimYapiniz")}
                    onChange={(values) => updateRow(row.id, { degerler: values })}
                    value={row.degerler}
                    filterOption={filterOptionByLabel}
                    options={secenekler[row.alan] || []}
                  />
                )}
              </Col>
            </Col>
          </Row>
        ))}
        <Button
          type="primary"
          onClick={handleAddFilterClick}
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            justifyContent: "center",
          }}
        >
          <PlusOutlined />
          {t("filtreEkle")}
        </Button>
      </Drawer>
    </>
  );
}

CustomFilter.propTypes = {
  onSubmit: PropTypes.func.isRequired,
};
