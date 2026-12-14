import React from "react";
import PropTypes from "prop-types";
import { t } from "i18next";
import { LuGauge, LuMapPin } from "react-icons/lu";
import { formatNumberWithLocale } from "../../../../../hooks/FormattedNumber";
import { DurumAyraci, DurumNoktasi, DurumOgesi, DurumSeridi } from "../../vehicles/components/AracKarti/AracKartiStilleri";
import { DURUM_RENKLERI } from "../../vehicles/components/AracKarti/aracKartiTemasi";

// Öncelik sırası: ikame > arşiv > aktif > pasif
const getAracDurumu = (arac) => {
  if (arac.ikame) {
    return { renk: DURUM_RENKLERI.ikame, metin: t("ikameAraclar") };
  }
  if (arac.arsiv) {
    return { renk: DURUM_RENKLERI.arsiv, metin: t("arsiv") };
  }
  if (arac.aktif) {
    return { renk: DURUM_RENKLERI.aktif, metin: t("aktif") };
  }
  return { renk: DURUM_RENKLERI.pasif, metin: t("pasif") };
};

// Fotoğrafın altındaki şerit: durum (tarihçe açar), lokasyon (lokasyon değişikliği açar), güncel km (km geçmişi açar).
const AracDurumSeridi = ({ arac, lokasyon, guncelKm, onDurumClick, onLokasyonClick, onKmClick }) => {
  const durum = getAracDurumu(arac);

  return (
    <DurumSeridi>
      <DurumOgesi type="button" onClick={onDurumClick} title={t("durumTarihcesi")}>
        <DurumNoktasi $renk={durum.renk} />
        <span>{durum.metin}</span>
      </DurumOgesi>
      <DurumAyraci />
      <DurumOgesi type="button" onClick={onLokasyonClick} title={t("lokasyon")}>
        <LuMapPin style={{ color: "#ef4444", flexShrink: 0 }} />
        <span>{lokasyon || "-"}</span>
      </DurumOgesi>
      <DurumAyraci />
      <DurumOgesi type="button" onClick={onKmClick} title={t("kilometreGuncellemeGecmisi")}>
        <LuGauge style={{ color: "#64748b", flexShrink: 0 }} />
        <span>{`${formatNumberWithLocale(guncelKm || 0)} km`}</span>
      </DurumOgesi>
    </DurumSeridi>
  );
};

AracDurumSeridi.propTypes = {
  arac: PropTypes.shape({
    ikame: PropTypes.bool,
    arsiv: PropTypes.bool,
    aktif: PropTypes.bool,
  }).isRequired,
  lokasyon: PropTypes.string,
  guncelKm: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onDurumClick: PropTypes.func,
  onLokasyonClick: PropTypes.func,
  onKmClick: PropTypes.func,
};

export default AracDurumSeridi;
