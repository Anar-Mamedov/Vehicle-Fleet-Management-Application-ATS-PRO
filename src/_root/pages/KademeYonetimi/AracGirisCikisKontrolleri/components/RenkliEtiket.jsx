import React from "react";
import PropTypes from "prop-types";
import { Tag } from "antd";
import { t } from "i18next";

// Kontrol durumu, sonuç ve geçiş kararı etiketi: rengin açık tonu zemin olur, başında aynı renkte nokta durur
const RenkliEtiket = ({ tanim }) => {
  if (!tanim) return "—";

  return (
    <Tag style={{ borderRadius: "12px", margin: 0, color: tanim.color, backgroundColor: `${tanim.color}1a`, border: `1px solid ${tanim.color}4d` }}>
      <span style={{ display: "inline-block", width: "6px", height: "6px", borderRadius: "50%", backgroundColor: tanim.color, marginRight: "6px", verticalAlign: "middle" }} />
      {t(tanim.labelKey)}
    </Tag>
  );
};

RenkliEtiket.propTypes = {
  tanim: PropTypes.shape({
    labelKey: PropTypes.string.isRequired,
    color: PropTypes.string.isRequired,
  }),
};

export default RenkliEtiket;
