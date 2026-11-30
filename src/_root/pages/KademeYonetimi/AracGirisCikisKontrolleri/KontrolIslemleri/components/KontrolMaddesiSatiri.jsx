import React from "react";
import PropTypes from "prop-types";
import { useFormContext, useWatch } from "react-hook-form";
import { Tag } from "antd";
import { CheckOutlined, CloseOutlined, MinusOutlined } from "@ant-design/icons";
import { t } from "i18next";
import RadioButtonGroupInput from "../../../../../components/form/radio/RadioButtonGroupInput";
import SelectInput from "../../../../../components/form/selects/SelectInput";
import TextInput from "../../../../../components/form/inputs/TextInput";
import NumberInput from "../../../../../components/form/inputs/NumberInput";
import DateInput from "../../../../../components/form/date/DateInput";
import Textarea from "../../../../../components/form/inputs/Textarea";
import { hintStyle, labelStyle } from "../../../KademeTanimlari/components/uiStyles";
import { CEVAP_ALANI, EVET_HAYIR_CEVAPLARI, SONUC_DURUM, getCevapAlani } from "../../kontrolKaydi";

const satirStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "10px",
  padding: "14px 16px",
  borderBottom: "1px solid #f0f0f0",
};

const uygunsuzlukKutusuStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "4px",
  padding: "10px 12px",
  borderRadius: "8px",
  backgroundColor: "#fafafa",
};

const getSonucOptions = () => [
  { value: SONUC_DURUM.UYGUN, label: t("uygun"), icon: <CheckOutlined />, color: "#16a34a" },
  { value: SONUC_DURUM.UYGUN_DEGIL, label: t("uygunDegil"), icon: <CloseOutlined />, color: "#dc2626" },
  { value: SONUC_DURUM.UYGULANMAZ, label: t("uygulanmaz"), icon: <MinusOutlined />, color: "#595959" },
];

const toOptions = (values) => values.map((value) => ({ value, label: value }));

const CevapAlani = ({ cevapAlani, madde, name }) => {
  if (cevapAlani === CEVAP_ALANI.EVET_HAYIR) {
    return <SelectInput name={name} options={EVET_HAYIR_CEVAPLARI.map((value) => ({ value, label: t(value === "Evet" ? "evet" : "hayir") }))} placeholder={t("seciniz")} />;
  }
  if (cevapAlani === CEVAP_ALANI.SECIM) return <SelectInput name={name} options={toOptions(madde.cevapSecenekleri)} placeholder={t("seciniz")} />;
  if (cevapAlani === CEVAP_ALANI.SAYI) return <NumberInput name={name} />;
  if (cevapAlani === CEVAP_ALANI.TARIH) return <DateInput name={name} style={{ width: "100%" }} />;
  return <TextInput name={name} />;
};

CevapAlani.propTypes = {
  cevapAlani: PropTypes.string.isRequired,
  madde: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
};

// Kontrol formundaki tek madde: sonuç düğmeleri (Uygun / Uygun Değil / Uygulanamaz), cevap tipine göre ek cevap alanı,
// "Uygun Değil" seçilince zorunlu uygunsuzluk açıklaması
const KontrolMaddesiSatiri = ({ madde, index }) => {
  const { control } = useFormContext();
  const durum = useWatch({ control, name: `sonuclar.${index}.durum` });
  const cevapAlani = getCevapAlani(madde);
  const sira = String(index + 1).padStart(2, "0");

  return (
    <div style={satirStyle}>
      <div className="flex" style={{ flexWrap: "wrap", gap: "12px", alignItems: "center", justifyContent: "space-between" }}>
        <div className="flex" style={{ flexWrap: "wrap", gap: "8px", alignItems: "center", minWidth: 0, flex: "1 1 280px" }}>
          <span style={hintStyle}>{sira}</span>
          <span style={{ fontSize: "14px", color: "#141414" }}>
            {madde.maddeAdi}
            {madde.zorunlu && <span style={{ color: "#ff4d4f" }}> *</span>}
          </span>
          {madde.kritik && (
            <Tag color="red" style={{ margin: 0 }}>
              {t("kritik")}
            </Tag>
          )}
          {madde.gecisiEngeller && (
            <Tag color="orange" style={{ margin: 0 }}>
              {t("gecisiEngeller")}
            </Tag>
          )}
        </div>
        <RadioButtonGroupInput name={`sonuclar.${index}.durum`} options={getSonucOptions()} />
      </div>

      {cevapAlani && (
        <div className="flex flex-col gap-1" style={{ maxWidth: "420px" }}>
          <label style={labelStyle}>
            {t("cevap")}
            {madde.zorunlu && <span style={{ color: "#ff4d4f" }}> *</span>}
          </label>
          <CevapAlani cevapAlani={cevapAlani} madde={madde} name={`sonuclar.${index}.cevap`} />
        </div>
      )}

      {Number(durum) === SONUC_DURUM.UYGUN_DEGIL && (
        <div style={uygunsuzlukKutusuStyle}>
          <label style={labelStyle}>
            {t("uygunsuzlukAciklamasi")}
            <span style={{ color: "#ff4d4f" }}> *</span>
          </label>
          <Textarea name={`sonuclar.${index}.aciklama`} rows={2} />
        </div>
      )}
    </div>
  );
};

KontrolMaddesiSatiri.propTypes = {
  madde: PropTypes.shape({
    siraNo: PropTypes.number,
    maddeAdi: PropTypes.string,
    cevapTipi: PropTypes.string,
    cevapSecenekleri: PropTypes.array,
    zorunlu: PropTypes.bool,
    kritik: PropTypes.bool,
    gecisiEngeller: PropTypes.bool,
  }).isRequired,
  index: PropTypes.number.isRequired,
};

export default KontrolMaddesiSatiri;
