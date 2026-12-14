import React from "react";
import PropTypes from "prop-types";
import { useFormContext, useWatch } from "react-hook-form";
import { t } from "i18next";
import DateInput from "../../../../../components/form/date/DateInput";
import { getDaysUntil } from "../../../../../../utils/dateUtils";
import { GunRozeti, TarihBilgisi, TarihEtiketi, TarihGirisi, TarihSatiri, ZorunluIsareti } from "./AracKartiStilleri";
import { KALAN_GUN_TONLARI, getKalanGunTonu } from "./kalanGun";

const getKalanGunMetni = (kalanGun) => {
  if (kalanGun < 0) {
    return t("gunGecti", { count: Math.abs(kalanGun) });
  }
  if (kalanGun === 0) {
    return t("bugun");
  }
  return t("gunKaldi", { count: kalanGun });
};

const KalanGunRozeti = ({ tarih }) => {
  const kalanGun = getDaysUntil(tarih);
  if (kalanGun === null) {
    return null;
  }

  const ton = KALAN_GUN_TONLARI[getKalanGunTonu(kalanGun)];
  return (
    <GunRozeti $zemin={ton.zemin} $renk={ton.renk}>
      {getKalanGunMetni(kalanGun)}
    </GunRozeti>
  );
};

KalanGunRozeti.propTypes = {
  tarih: PropTypes.any,
};

// Yenileme Tarihleri listesindeki bir satır: etiket, kalan gün rozeti ve tarih seçici.
const YenilemeTarihiSatiri = ({ name, label, required }) => {
  const { control } = useFormContext();
  const tarih = useWatch({ control, name });

  return (
    <TarihSatiri>
      <TarihBilgisi>
        <TarihEtiketi>
          {label}
          {required && <ZorunluIsareti>*</ZorunluIsareti>}
        </TarihEtiketi>
        <KalanGunRozeti tarih={tarih} />
      </TarihBilgisi>
      <TarihGirisi>
        <DateInput name={name} required={required} style={{ width: "100%" }} />
      </TarihGirisi>
    </TarihSatiri>
  );
};

YenilemeTarihiSatiri.propTypes = {
  name: PropTypes.string.isRequired,
  label: PropTypes.node.isRequired,
  required: PropTypes.bool,
};

export default YenilemeTarihiSatiri;
