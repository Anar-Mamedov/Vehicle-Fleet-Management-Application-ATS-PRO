import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import PropTypes from "prop-types";
import { Radio } from "antd";
import styled from "styled-components";

const DEFAULT_COLOR = "#1677ff";

// Düğmeler arasında boşluk olduğu için Ant Design'ın bitişik düğmelere çizdiği ayırıcı çizgi (::before) her düğmenin
// solunda çift kenarlık gibi görünür; her düğmenin kendi kenarlığı olduğundan ayırıcı gizlenir.
const StyledRadioGroup = styled(Radio.Group)`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;

  .ant-radio-button-wrapper::before {
    display: none;
  }
`;

// Ant Design düğme içeriğini kendi span'ine koyar; ikon ile metin arasındaki boşluk bu iç içerikte verilir
const contentStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
};

// Sabit seçeneklerden yalnızca birinin buton görünümünde seçildiği global alan (ör. Uygun / Uygun Değil / Uygulanamaz).
// Form değeri seçilen seçeneğin value'sudur. Seçili düğme seçeneğin rengini (color) alır.
// allowDeselect verilirse seçili düğmeye tekrar tıklamak seçimi kaldırır (değer null olur).
const RadioButtonGroupInput = ({ name, options = [], readonly, allowDeselect = false, onChange }) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const changeValue = (value) => {
          field.onChange(value);
          onChange?.(value);
        };

        return (
          <StyledRadioGroup value={field.value ?? null} disabled={readonly} optionType="button" onChange={(e) => changeValue(e.target.value)}>
            {options.map((option) => {
              const color = option.color || DEFAULT_COLOR;
              const selected = field.value === option.value;
              // Ant Design seçili düğmeye tekrar tıklanınca Radio.Group onChange'i tetiklemez; seçimi kaldırma tıklamadan yakalanır
              const deselectable = allowDeselect && selected && !readonly;

              return (
                <Radio.Button
                  key={option.value}
                  value={option.value}
                  onClick={deselectable ? () => changeValue(null) : undefined}
                  style={{
                    fontSize: "13px",
                    borderRadius: "6px",
                    borderInlineStartWidth: "1px",
                    color: selected ? color : undefined,
                    borderColor: selected ? color : undefined,
                    backgroundColor: selected ? `${color}14` : undefined,
                  }}
                >
                  <span style={contentStyle}>
                    {option.icon}
                    {option.label}
                  </span>
                </Radio.Button>
              );
            })}
          </StyledRadioGroup>
        );
      }}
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
  allowDeselect: PropTypes.bool,
  onChange: PropTypes.func,
};

export default RadioButtonGroupInput;
