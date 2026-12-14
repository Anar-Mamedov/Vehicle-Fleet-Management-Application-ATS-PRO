import React from "react";
import PropTypes from "prop-types";
import { AlanEtiketi, AlanEtiketSatiri, AlanKutusu, ZorunluIsareti } from "./AracKartiStilleri";

// Etiket (zorunluysa *), etiketin sağında isteğe bağlı ek bilgi ve altında form elemanı.
const FormAlani = ({ label, required, extra, children }) => (
  <AlanKutusu>
    <AlanEtiketSatiri>
      <AlanEtiketi>
        {label}
        {required && <ZorunluIsareti>*</ZorunluIsareti>}
      </AlanEtiketi>
      {extra}
    </AlanEtiketSatiri>
    {children}
  </AlanKutusu>
);

FormAlani.propTypes = {
  label: PropTypes.node.isRequired,
  required: PropTypes.bool,
  extra: PropTypes.node,
  children: PropTypes.node,
};

export default FormAlani;
