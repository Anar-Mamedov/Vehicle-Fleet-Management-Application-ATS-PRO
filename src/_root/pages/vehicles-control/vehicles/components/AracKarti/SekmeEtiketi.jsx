import React from "react";
import PropTypes from "prop-types";
import { SayiRozeti, SekmeEtiketMetni } from "./AracKartiStilleri";

// Sekme adı ve varsa yanında kayıt sayısı rozeti (Resimler 3 gibi).
const SekmeEtiketi = ({ label, count }) => (
  <SekmeEtiketMetni>
    {label}
    {count !== undefined && count !== null && <SayiRozeti>{count}</SayiRozeti>}
  </SekmeEtiketMetni>
);

SekmeEtiketi.propTypes = {
  label: PropTypes.node.isRequired,
  count: PropTypes.number,
};

export default SekmeEtiketi;
