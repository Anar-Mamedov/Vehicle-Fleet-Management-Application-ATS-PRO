import React from "react";
import PropTypes from "prop-types";
import { t } from "i18next";
import { LuCalendarClock, LuTag } from "react-icons/lu";
import KodIDSelectbox from "../../../../components/KodIDSelectbox";
import DorseMultiSelectbox from "../../../../components/DorseMultiSelectbox";
import KartBolumu from "../components/AracKarti/KartBolumu";
import AlanGrubu from "../components/AracKarti/AlanGrubu";
import AlanTemasi from "../components/AracKarti/AlanTemasi";
import FormAlani from "../components/AracKarti/FormAlani";
import YenilemeTarihiSatiri from "../components/AracKarti/YenilemeTarihiSatiri";
import { BolumIzgarasi, TarihListesi } from "../components/AracKarti/AracKartiStilleri";

const YENILEME_TARIHLERI = [
  { name: "muayeneTarih", label: "muayeneTarihi" },
  { name: "egzosTarih", label: "egzozTarihi" },
  { name: "vergiTarih", label: "vergiTarihi" },
  { name: "sozlesmeTarih", label: "sozlesmeTarihi" },
  { name: "takografTarih", label: "takograf" },
];

const GeneralInfo = ({ mandatoryFields }) => {
  const isRequired = (key) => {
    return mandatoryFields ? mandatoryFields[key] === true : false;
  };

  return (
    <BolumIzgarasi>
      <KartBolumu icon={<LuTag />} title={t("aracBilgileri")} genislik={2}>
        <AlanGrubu sutun={2}>
          <FormAlani label={t("aracCinsi")} required={isRequired("aracCinsi")}>
            <KodIDSelectbox name1="aracCinsi" kodID={107} isRequired={isRequired("aracCinsi")} />
          </FormAlani>
          <FormAlani label={t("aracGrup")} required={isRequired("aracGrubu")}>
            <KodIDSelectbox name1="aracGrubu" kodID={101} isRequired={isRequired("aracGrubu")} />
          </FormAlani>
          <FormAlani label={t("renk")} required={isRequired("aracRenk")}>
            <KodIDSelectbox name1="renk" kodID={111} isRequired={isRequired("aracRenk")} />
          </FormAlani>
          <FormAlani label={t("departman")} required={isRequired("departman")}>
            <KodIDSelectbox name1="departman" kodID={200} isRequired={isRequired("departman")} />
          </FormAlani>
          <FormAlani label={t("bagliArac")}>
            <DorseMultiSelectbox name1="bagliArac" />
          </FormAlani>
        </AlanGrubu>
      </KartBolumu>

      <KartBolumu icon={<LuCalendarClock />} title={t("yenilenmeTarihleri")}>
        <AlanTemasi>
          <TarihListesi>
            {YENILEME_TARIHLERI.map((tarih) => (
              <YenilemeTarihiSatiri key={tarih.name} name={tarih.name} label={t(tarih.label)} required={isRequired(tarih.name)} />
            ))}
          </TarihListesi>
        </AlanTemasi>
      </KartBolumu>
    </BolumIzgarasi>
  );
};

GeneralInfo.propTypes = {
  mandatoryFields: PropTypes.object,
};

export default GeneralInfo;
