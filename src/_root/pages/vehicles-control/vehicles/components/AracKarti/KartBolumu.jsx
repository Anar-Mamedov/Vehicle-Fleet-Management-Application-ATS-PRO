import React from "react";
import PropTypes from "prop-types";
import { BolumBasligi, BolumBaslikMetni, BolumBaslikSol, BolumIkonu, BolumKarti } from "./AracKartiStilleri";

// Araç kartındaki beyaz kart; başlık verilirse ikonlu başlık satırı çıkar.
// genislik: kart ızgarasında geniş ekranda kaplayacağı sütun sayısı (1-3).
const KartBolumu = ({ icon, title, extra, genislik = 1, children }) => (
  <BolumKarti $genislik={genislik}>
    {title && (
      <BolumBasligi>
        <BolumBaslikSol>
          {icon && <BolumIkonu aria-hidden="true">{icon}</BolumIkonu>}
          <BolumBaslikMetni>{title}</BolumBaslikMetni>
        </BolumBaslikSol>
        {extra}
      </BolumBasligi>
    )}
    {children}
  </BolumKarti>
);

KartBolumu.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.node,
  extra: PropTypes.node,
  genislik: PropTypes.number,
  children: PropTypes.node,
};

export default KartBolumu;
