import React from "react";
import PropTypes from "prop-types";
import { Controller, useFormContext } from "react-hook-form";
import { Button, Input } from "antd";
import { t } from "i18next";

const butonStyle = { flexShrink: 0, backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#64748b" };

// Salt okunur değer + sağında ayrı bir buton (geçmiş/liste penceresi açmak için, ör. Güncel Km "...", Bağlı Araç "...").
const YanButonluInput = ({ name, required, disabled, placeholder, buttonIcon, buttonLabel, onButtonClick }) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      rules={{ required: required ? t("alanBosBirakilamaz") : false }}
      render={({ field, fieldState: { error } }) => (
        <div style={{ display: "flex", flexDirection: "column", gap: "4px", width: "100%", minWidth: 0 }}>
          <div style={{ display: "flex", gap: "6px", width: "100%" }}>
            <Input {...field} style={{ flex: 1, minWidth: 0 }} status={error ? "error" : ""} placeholder={placeholder} readOnly disabled={disabled} />
            <Button icon={buttonIcon} onClick={onButtonClick} disabled={disabled} aria-label={buttonLabel} title={buttonLabel} style={butonStyle} />
          </div>
          {error && <span style={{ color: "red" }}>{error.message}</span>}
        </div>
      )}
    />
  );
};

YanButonluInput.propTypes = {
  name: PropTypes.string.isRequired,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  placeholder: PropTypes.string,
  buttonIcon: PropTypes.node.isRequired,
  buttonLabel: PropTypes.string,
  onButtonClick: PropTypes.func,
};

export default YanButonluInput;
