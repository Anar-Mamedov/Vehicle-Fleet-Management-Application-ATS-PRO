import React from "react";
import { Controller, useFormContext } from "react-hook-form";
import PropTypes from "prop-types";
import { Input, Typography } from "antd";
import { t } from "i18next";

const { Text } = Typography;

const rakamDisiniSil = (metin) => metin.replace(/\D/g, "");

// antd boş kutuları biçimlendiriciye boşluk olarak verir; boşluk silinseydi sonraki haneler sola kayardı
const kutulariBicimlendir = (metin) => metin.replace(/[^\d ]/g, "");

// Tek kullanımlık kod metin olarak tutulur, baştaki sıfırlar korunur ("012345").
// Kutuların değerini antd yönetir: yarım kod forma yazılıp geri verilseydi aradan silinen hanede kutular kayardı.
// Form alanı boşaltıldığında "" verilerek kutular da temizlenir.
const OtpInput = ({ name, length = 6, required = false, disabled = false, autoFocus = false, ariaLabel }) => {
  const { control } = useFormContext();

  return (
    <Controller
      name={name}
      control={control}
      rules={{
        validate: (value) => {
          if (!value) return required ? t("alanBosBirakilamaz") : true;
          return value.length === length || t("kodunTumHaneleriniGiriniz");
        },
      }}
      render={({ field, fieldState }) => (
        <>
          <Input.OTP
            ref={field.ref}
            length={length}
            size="large"
            inputMode="numeric"
            defaultValue={field.value ?? undefined}
            value={field.value ? undefined : ""}
            formatter={kutulariBicimlendir}
            onInput={(haneler) => field.onChange(rakamDisiniSil(haneler.join("")) || null)}
            status={fieldState.error ? "error" : undefined}
            disabled={disabled}
            autoFocus={autoFocus}
            aria-label={ariaLabel}
            role="group"
          />
          {fieldState.error && (
            <Text type="danger" style={{ display: "block", marginTop: "6px" }}>
              {fieldState.error.message}
            </Text>
          )}
        </>
      )}
    />
  );
};

OtpInput.propTypes = {
  name: PropTypes.string.isRequired,
  length: PropTypes.number,
  required: PropTypes.bool,
  disabled: PropTypes.bool,
  autoFocus: PropTypes.bool,
  ariaLabel: PropTypes.string,
};

export default OtpInput;
