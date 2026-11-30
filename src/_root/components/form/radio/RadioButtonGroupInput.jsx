import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import PropTypes from "prop-types";
import { Radio } from "antd";

const DEFAULT_COLOR = "#1677ff";

const buttonStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  fontSize: "13px",
};

// Sabit seçeneklerden yalnızca birinin buton görünümünde seçildiği global alan (ör. Uygun / Uygun Değil / Uygulanamaz).
// Form değeri seçilen seçeneğin value'sudur. Seçili düğme seçeneğin rengini (color) alır.
const RadioButtonGroupInput = ({ name, options = [], readonly, onChange }) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Radio.Group
          value={field.value ?? null}
          disabled={readonly}
          optionType="button"
          onChange={(e) => {
            field.onChange(e.target.value);
            onChange?.(e.target.value);
          }}
          style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}
        >
          {options.map((option) => {
            const color = option.color || DEFAULT_COLOR;
            const selected = field.value === option.value;

            return (
              <Radio.Button
                key={option.value}
                value={option.value}
                style={{
                  ...buttonStyle,
                  borderRadius: "6px",
                  borderInlineStartWidth: "1px",
                  color: selected ? color : undefined,
                  borderColor: selected ? color : undefined,
                  backgroundColor: selected ? `${color}14` : undefined,
                }}
              >
                {option.icon}
                {option.label}
              </Radio.Button>
            );
          })}
        </Radio.Group>
      )}
    />
  );
};

RadioButtonGroupInput.propTypes = {
  name: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      label: PropTypes.node,
      icon: PropTypes.node,
      color: PropTypes.string,
    })
  ),
  readonly: PropTypes.bool,
  onChange: PropTypes.func,
};

export default RadioButtonGroupInput;
