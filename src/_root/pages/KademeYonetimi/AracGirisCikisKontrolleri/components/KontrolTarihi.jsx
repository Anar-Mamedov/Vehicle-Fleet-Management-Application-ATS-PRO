import React from "react";
import PropTypes from "prop-types";
import { toDayjsOrNull } from "../../../../../utils/dateUtils";
import { formatDateByLocale } from "../../../../components/FormattedDate";
import { hintStyle } from "../../KademeTanimlari/components/uiStyles";

// Kontrol tarihi tek alanda tarih + saat olarak gelir; tarih üstte, saat altta gösterilir
const KontrolTarihi = ({ tarih }) => {
  if (!toDayjsOrNull(tarih)) return "—";

  return (
    <div className="flex flex-col">
      <span>{formatDateByLocale(tarih)}</span>
      <span style={hintStyle}>{formatDateByLocale(tarih, "HH:mm", "")}</span>
    </div>
  );
};

KontrolTarihi.propTypes = {
  tarih: PropTypes.string,
};

export default KontrolTarihi;
