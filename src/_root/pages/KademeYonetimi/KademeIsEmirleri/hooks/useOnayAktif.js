import { useEffect, useState } from "react";
import { GetApprovalSettingsListService } from "../../../../../api/services/onay/services";

// Onay Ayarları'ndaki bir onay türünün (ONAY_TIPI) aktif olup olmadığını okur.
// Tür onayTipId ile bulunur; tanim alanı kullanıcının dilinde metin geldiği için karşılaştırmada kullanılmaz.
// Ayar okunamazsa veya listede yoksa null döner; ekran bu durumda her iki sonucu da anlatan metni gösterir.
const useOnayAktif = (onayTipId, enabled) => {
  const [onayAktif, setOnayAktif] = useState(null);

  useEffect(() => {
    if (!enabled) return undefined;

    let ignore = false;
    setOnayAktif(null);

    GetApprovalSettingsListService()
      .then((res) => {
        if (ignore) return;
        const ayar = Array.isArray(res?.data) ? res.data.find((item) => item.onayTipId === onayTipId) : null;
        setOnayAktif(ayar ? Boolean(ayar.onayAktif) : null);
      })
      .catch(() => {
        if (!ignore) setOnayAktif(null);
      });

    return () => {
      ignore = true;
    };
  }, [onayTipId, enabled]);

  return onayAktif;
};

export default useOnayAktif;
