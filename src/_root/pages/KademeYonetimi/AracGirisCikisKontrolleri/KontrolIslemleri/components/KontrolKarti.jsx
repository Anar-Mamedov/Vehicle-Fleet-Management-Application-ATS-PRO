import React from "react";
import PropTypes from "prop-types";
import { t } from "i18next";
import { hintStyle } from "../../../KademeTanimlari/components/uiStyles";
import TakipKarti, { KartAlani } from "../../../components/TakipKarti";
import { formatDateByLocale } from "../../../../../components/FormattedDate";
import { getSablonDegerEtiketi } from "../../FormSablonlari/constants";
import { getDorsePlakaMetni, getKayitDurumTanimi } from "../../kontrolKaydi";
import RenkliEtiket from "../../components/RenkliEtiket";

const plakaStyle = { fontSize: "15px", fontWeight: 600, color: "#141414", lineHeight: "22px" };

// Kart görünümündeki taslak kontrol; liste satırındaki bilgilerin özeti ve aynı işlem düğmeleri
const KontrolKarti = ({ kayit, kontrolYonu, islemler, onPlakaTikla }) => (
  <TakipKarti islemler={islemler}>
    <div className="flex" style={{ justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
      <div className="flex flex-col" style={{ minWidth: 0 }}>
        <a role="link" tabIndex={0} style={plakaStyle} onClick={() => onPlakaTikla(kayit)} onKeyDown={(e) => e.key === "Enter" && onPlakaTikla(kayit)}>
          {kayit.plaka || "—"}
        </a>
        {getDorsePlakaMetni(kayit) && <span style={hintStyle}>{t("dorseBilgisi", { plaka: getDorsePlakaMetni(kayit) })}</span>}
      </div>
      <RenkliEtiket tanim={getKayitDurumTanimi(kayit.durum)} />
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
      <KartAlani label={t("kontrolNoktasi")}>{kayit.lokasyonIsim}</KartAlani>
      <KartAlani label={t("yon")}>{getSablonDegerEtiketi(kontrolYonu)}</KartAlani>
      <KartAlani label={t("sablon")}>{kayit.formAdi}</KartAlani>
      <KartAlani label={t("baslangic")}>{kayit.tarih ? `${formatDateByLocale(kayit.tarih)} ${formatDateByLocale(kayit.tarih, "HH:mm", "")}` : null}</KartAlani>
      <KartAlani label={t("kontrolEden")}>{kayit.islemYapanIsim}</KartAlani>
      <KartAlani label={t("surucu")}>{kayit.surucuIsim}</KartAlani>
    </div>
  </TakipKarti>
);

KontrolKarti.propTypes = {
  kayit: PropTypes.object.isRequired,
  kontrolYonu: PropTypes.string,
  islemler: PropTypes.node,
  onPlakaTikla: PropTypes.func.isRequired,
};

export default KontrolKarti;
