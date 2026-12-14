import React from "react";
import PropTypes from "prop-types";
import { ConfigProvider } from "antd";
import { ALAN_TEMASI } from "./aracKartiTemasi";

// Araç kartındaki form alanlarına kartın ölçülerini (yükseklik, köşe, kenarlık, yazı boyu) verir.
const AlanTemasi = ({ children }) => <ConfigProvider theme={ALAN_TEMASI}>{children}</ConfigProvider>;

AlanTemasi.propTypes = {
  children: PropTypes.node,
};

export default AlanTemasi;
