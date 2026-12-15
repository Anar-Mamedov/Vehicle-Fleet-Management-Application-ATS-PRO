import React from "react";
import { LuArrowDown, LuArrowUp } from "react-icons/lu";
import PropTypes from "prop-types";
import { colors } from "../utils/constants";
import { formatAbsolutePercent } from "../utils/formatters";

// İşaretli yüzde değişimi ok ve renkle gösterir (-20 = %20 düşüş).
// Yakıt tüketimi ve tutarında düşüş iyidir (yeşil); mesafe gibi artışın iyi olduğu değerlerde artisIyi verilir.
export default function DegisimGostergesi({ value, artisIyi = false }) {
  const sayi = Number(value);

  if (value === null || value === undefined || value === "" || Number.isNaN(sayi)) {
    return <span style={{ color: colors.muted }}>-</span>;
  }

  // Değişim yoksa ok ve kalın yazı kullanılmaz; diğer hücreler gibi sade görünür
  if (sayi === 0) {
    return <span style={{ color: colors.muted, whiteSpace: "nowrap" }}>{formatAbsolutePercent(sayi)}</span>;
  }

  const iyi = sayi > 0 === artisIyi;
  const OkIkonu = sayi < 0 ? LuArrowDown : LuArrowUp;

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 2, color: iyi ? colors.positive : colors.negative, fontWeight: 600, whiteSpace: "nowrap" }}>
      <OkIkonu />
      {formatAbsolutePercent(sayi)}
    </span>
  );
}

DegisimGostergesi.propTypes = {
  value: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  artisIyi: PropTypes.bool,
};
