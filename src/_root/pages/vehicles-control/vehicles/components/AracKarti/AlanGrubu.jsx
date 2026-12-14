import React from "react";
import PropTypes from "prop-types";
import AlanTemasi from "./AlanTemasi";
import { AlanIzgarasi } from "./AracKartiStilleri";

// Araç kartı alanlarını verilen sütun sayısında dizer (telefonda tek, küçük ekranda en fazla iki sütun).
const AlanGrubu = ({ sutun = 3, children }) => (
  <AlanTemasi>
    <AlanIzgarasi $sutun={sutun}>{children}</AlanIzgarasi>
  </AlanTemasi>
);

AlanGrubu.propTypes = {
  sutun: PropTypes.number,
  children: PropTypes.node,
};

export default AlanGrubu;
