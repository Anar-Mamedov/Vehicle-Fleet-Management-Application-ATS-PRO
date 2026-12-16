import React, { useState } from "react";
import { Button, Card, Typography, message } from "antd";
import { LuSearch } from "react-icons/lu";
import { useFormContext } from "react-hook-form";
import PropTypes from "prop-types";
import { t } from "i18next";
import DateRangeInput from "../../../../components/form/date/DateRangeInput";
import KodIDSelectbox from "../../../../components/KodIDSelectbox";
import LokasyonTable from "../../../../components/LokasyonTable";
import PlakaSelectbox from "../../../../components/PlakaSelectbox";
import SurucuMultiSelectbox from "../../../../components/SurucuMultiSelectbox";
import { ARAC_GRUP_KOD_ID, FORM_ALANLARI, colors, emptyFilters, emptySecimAdlari } from "../utils/constants";
import { isDateRangeValid } from "../utils/requests";

const { Text } = Typography;

const TARIH_ALANI_FLEX = "1.4 1 230px";
const ALAN_FLEX = "1 1 160px";

function FiltreAlani({ label, flex, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, flex, minWidth: 0 }}>
      <Text style={{ fontSize: 12, fontWeight: 600, color: colors.title }}>{label}</Text>
      {children}
    </div>
  );
}

FiltreAlani.propTypes = {
  label: PropTypes.string.isRequired,
  flex: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

// Tarih aralığı + lokasyon, araç grubu, araç ve sürücü çoklu seçimleri. Filtreler yalnızca "Sorgula" ile uygulanır.
export default function YakitAnaliziFiltreleri({ loading, onApply }) {
  const { getValues } = useFormContext();
  const [filters, setFilters] = useState(emptyFilters);
  const [secimAdlari, setSecimAdlari] = useState(emptySecimAdlari);

  const updateFilter = (field, value) => setFilters((state) => ({ ...state, [field]: Array.isArray(value) ? value : [] }));
  const updateSecimAdlari = (alan, adlar) => setSecimAdlari((state) => ({ ...state, [alan]: adlar.filter(Boolean) }));

  // LokasyonTable seçili lokasyon nesnelerini gönderir, temizlendiğinde null döner
  const handleLokasyonChange = (secilenler) => {
    const lokasyonlar = Array.isArray(secilenler) ? secilenler.filter((item) => item.locationId) : [];
    updateFilter(
      "lokasyonIds",
      lokasyonlar.map((item) => item.locationId)
    );
    updateSecimAdlari(
      "lokasyon",
      lokasyonlar.map((item) => item.location)
    );
  };

  // Çoklu seçim kutuları id dizisiyle birlikte seçilen seçenekleri verir; adlar seçeneklerin etiketidir
  const handleCokluSecim = (filtreAlani, adAlani) => (ids, secenekler) => {
    updateFilter(filtreAlani, ids);
    updateSecimAdlari(adAlani, Array.isArray(secenekler) ? secenekler.map((secenek) => secenek?.label) : []);
  };

  const handleApply = () => {
    const dateRange = getValues(FORM_ALANLARI.tarihAraligi);

    // Tarih aralığı temizlenebildiği için boş seçim 366 gün uyarısından ayrı bildirilir
    if (!dateRange?.[0] || !dateRange?.[1]) {
      message.warning(t("tarihAraligiSeciniz"));
      return;
    }

    if (!isDateRangeValid(dateRange)) {
      message.warning(t("tarihAraligiEnFazla366Gun"));
      return;
    }

    onApply(filters, dateRange, secimAdlari);
  };

  return (
    <Card bordered={false} style={{ borderRadius: 10, border: `1px solid ${colors.cardBorder}` }} styles={{ body: { padding: 14 } }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 12 }}>
        <FiltreAlani label={t("tarihAraligi")} flex={TARIH_ALANI_FLEX}>
          <DateRangeInput name={FORM_ALANLARI.tarihAraligi} style={{ width: "100%" }} />
        </FiltreAlani>

        <FiltreAlani label={t("lokasyon")} flex={ALAN_FLEX}>
          <LokasyonTable fieldName={FORM_ALANLARI.lokasyon} multiSelect onSubmit={handleLokasyonChange} placeholder={t("tumu")} style={{ width: "100%" }} />
        </FiltreAlani>

        <FiltreAlani label={t("aracGrubu")} flex={ALAN_FLEX}>
          <KodIDSelectbox
            name1={FORM_ALANLARI.aracGrup}
            kodID={ARAC_GRUP_KOD_ID}
            addHide
            multiSelect
            isRequired={false}
            placeholder={t("tumu")}
            onChange={handleCokluSecim("aracGrupIds", "aracGrup")}
            inputWidth="100%"
            dropdownWidth="260px"
          />
        </FiltreAlani>

        <FiltreAlani label={t("arac")} flex={ALAN_FLEX}>
          <PlakaSelectbox name1={FORM_ALANLARI.arac} mode="multiple" isRequired={false} onChange={handleCokluSecim("aracIds", "arac")} inputWidth="100%" dropdownWidth="260px" />
        </FiltreAlani>

        <FiltreAlani label={t("surucu")} flex={ALAN_FLEX}>
          <SurucuMultiSelectbox name1={FORM_ALANLARI.surucu} placeholder={t("tumu")} onChange={handleCokluSecim("surucuIds", "surucu")} />
        </FiltreAlani>

        <Button
          type="primary"
          loading={loading}
          onClick={handleApply}
          icon={<LuSearch />}
          style={{ minWidth: 130, display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          {t("sorgula")}
        </Button>
      </div>
    </Card>
  );
}

YakitAnaliziFiltreleri.propTypes = {
  loading: PropTypes.bool.isRequired,
  onApply: PropTypes.func.isRequired,
};
