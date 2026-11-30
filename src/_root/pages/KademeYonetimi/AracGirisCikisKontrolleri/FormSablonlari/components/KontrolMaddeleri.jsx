import React from "react";
import PropTypes from "prop-types";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Button, Empty, Tooltip } from "antd";
import { CopyOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { t } from "i18next";
import TextInput from "../../../../../components/form/inputs/TextInput";
import SelectInput from "../../../../../components/form/selects/SelectInput";
import CheckboxInput from "../../../../../components/form/checkbox/CheckboxInput";
import { hintStyle, labelStyle, sectionTitleStyle } from "../../../KademeTanimlari/components/uiStyles";
import { getCevapTipiOptions, isSecenekliCevapTipi } from "../constants";
import { getMaddeKopyasi, getYeniMadde, isKayitliMadde } from "../formHelpers";

const satirStyle = {
  display: "flex",
  gap: "12px",
  alignItems: "flex-start",
  padding: "14px 0",
  borderBottom: "1px solid #f0f0f0",
};

const siraStyle = { ...hintStyle, width: "24px", paddingTop: "26px", textAlign: "right", flexShrink: 0 };

const bayrakStyle = { display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", whiteSpace: "nowrap" };

const MaddeBayragi = ({ name, label }) => (
  <label style={bayrakStyle}>
    <CheckboxInput name={name} />
    {label}
  </label>
);

MaddeBayragi.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
};

const MaddeSatiri = ({ index, onKopyala, onSil }) => {
  const { control } = useFormContext();
  const madde = useWatch({ control, name: `checkListItems.${index}` });
  const kayitli = isKayitliMadde(madde);
  const secenekli = isSecenekliCevapTipi(madde?.cevapTipi);
  const sira = String(index + 1).padStart(2, "0");

  return (
    <div style={satirStyle}>
      <span style={siraStyle}>{sira}</span>
      <div className="flex flex-col" style={{ flex: 1, gap: "10px", minWidth: 0 }}>
        <div className="flex" style={{ flexWrap: "wrap", gap: "12px", alignItems: "flex-start" }}>
          <div className="flex flex-col gap-1" style={{ flex: "1 1 280px", minWidth: 0 }}>
            <label style={labelStyle}>
              {t("maddeAdi")}
              <span style={{ color: "#ff4d4f" }}> *</span>
            </label>
            <TextInput name={`checkListItems.${index}.maddeAdi`} required />
          </div>
          <div className="flex flex-col gap-1" style={{ width: "200px" }}>
            <label style={labelStyle}>
              {t("cevapTipi")}
              <span style={{ color: "#ff4d4f" }}> *</span>
            </label>
            <Tooltip title={kayitli ? t("kayitliMaddeCevapTipiDegistirilemez") : undefined}>
              <div>
                <SelectInput name={`checkListItems.${index}.cevapTipi`} options={getCevapTipiOptions()} allowClear={false} required checked={kayitli} />
              </div>
            </Tooltip>
          </div>
          <div className="flex" style={{ flexWrap: "wrap", gap: "14px", paddingTop: "28px" }}>
            <MaddeBayragi name={`checkListItems.${index}.zorunlu`} label={t("zorunlu")} />
            <MaddeBayragi name={`checkListItems.${index}.kritik`} label={t("kritik")} />
            <MaddeBayragi name={`checkListItems.${index}.gecisiEngeller`} label={t("gecisiEngeller")} />
          </div>
        </div>
        {secenekli && (
          <div className="flex flex-col gap-1">
            <label style={labelStyle}>
              {t("seceneklerVirgulle")}
              {!kayitli && <span style={{ color: "#ff4d4f" }}> *</span>}
            </label>
            <TextInput name={`checkListItems.${index}.secenekler`} required={!kayitli} checked={kayitli} placeholder={t("seceneklerOrnek")} />
          </div>
        )}
      </div>
      <div className="flex" style={{ gap: "4px", paddingTop: "24px" }}>
        <Tooltip title={t("maddeyiKopyala")}>
          <Button type="text" icon={<CopyOutlined />} onClick={() => onKopyala(index)} aria-label={t("maddeyiKopyala")} />
        </Tooltip>
        <Tooltip title={t("maddeyiSil")}>
          <Button type="text" danger icon={<DeleteOutlined />} onClick={() => onSil(index)} aria-label={t("maddeyiSil")} />
        </Tooltip>
      </div>
    </div>
  );
};

MaddeSatiri.propTypes = {
  index: PropTypes.number.isRequired,
  onKopyala: PropTypes.func.isRequired,
  onSil: PropTypes.func.isRequired,
};

// Şablonun kontrol maddeleri. Kayıtlı bir madde silinince ID'si onMaddeSilindi ile bildirilir (checkListDeletedItemIds);
// henüz kaydedilmemiş madde yalnızca ekrandan kaldırılır.
const KontrolMaddeleri = ({ formId, onMaddeSilindi }) => {
  const { control, getValues } = useFormContext();
  // Maddelerin kendi siraNo alanı olduğu için alan dizisinin anahtarı ayrı bir adla tutulur
  const { fields, append, insert, remove } = useFieldArray({ control, name: "checkListItems", keyName: "alanAnahtari" });

  const handleKopyala = (index) => {
    insert(index + 1, getMaddeKopyasi(getValues(`checkListItems.${index}`), formId));
  };

  const handleSil = (index) => {
    const madde = getValues(`checkListItems.${index}`);
    if (isKayitliMadde(madde)) onMaddeSilindi(madde.siraNo);
    remove(index);
  };

  return (
    <div>
      <span style={{ ...sectionTitleStyle, marginBottom: "4px" }}>
        {t("kontrolMaddeleri")} <span style={{ ...hintStyle, fontWeight: 400 }}>({fields.length})</span>
      </span>
      {fields.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("kontrolMaddesiYok")} />
      ) : (
        fields.map((field, index) => <MaddeSatiri key={field.alanAnahtari} index={index} onKopyala={handleKopyala} onSil={handleSil} />)
      )}
      <Button icon={<PlusOutlined />} onClick={() => append(getYeniMadde(formId))} style={{ marginTop: "14px" }}>
        {t("kontrolMaddesiEkle")}
      </Button>
    </div>
  );
};

KontrolMaddeleri.propTypes = {
  formId: PropTypes.number.isRequired,
  onMaddeSilindi: PropTypes.func.isRequired,
};

export default KontrolMaddeleri;
