import React, { useState } from "react";
import PropTypes from "prop-types";
import { t } from "i18next";
import { useFormContext, useWatch } from "react-hook-form";
import { Button, Modal, Tooltip } from "antd";
import { ArrowUpOutlined, ArrowDownOutlined } from "@ant-design/icons";
import { LuCalendarClock, LuEllipsis, LuFuel, LuRadar, LuTag, LuUsers } from "react-icons/lu";
import NumberInput from "../../../../components/form/inputs/NumberInput";
import TextInput from "../../../../components/form/inputs/TextInput";
import CheckboxInput from "../../../../components/form/checkbox/CheckboxInput";
import YanButonluInput from "../../../../components/form/inputs/YanButonluInput";
import KodIDSelectbox from "../../../../components/KodIDSelectbox";
import VehicleList from "./VehiclesList";
import KartBolumu from "../../vehicles/components/AracKarti/KartBolumu";
import AlanGrubu from "../../vehicles/components/AracKarti/AlanGrubu";
import AlanTemasi from "../../vehicles/components/AracKarti/AlanTemasi";
import FormAlani from "../../vehicles/components/AracKarti/FormAlani";
import YenilemeTarihiSatiri from "../../vehicles/components/AracKarti/YenilemeTarihiSatiri";
import { BolumIzgarasi, KucukDeger, TarihListesi, UyariSatiri } from "../../vehicles/components/AracKarti/AracKartiStilleri";

const YENILEME_TARIHLERI = [
  { name: "muayeneTarih", label: "muayeneTarihi" },
  { name: "egzosTarih", label: "egzozEmisyon" },
  { name: "vergiTarih", label: "vergi" },
  { name: "sozlesmeTarih", label: "sozlesmeTarihi" },
  { name: "takografTarih", label: "takograf" },
];

// Gerçekleşen tüketimin öngörülen aralığa göre yönü: altında yeşil aşağı ok, üstünde kırmızı yukarı ok, aralıkta "~"
const getTuketimIsareti = (gerceklesen, onGorulen, onGorulenMin) => {
  if (!gerceklesen) return null;

  if (onGorulenMin !== null && onGorulenMin !== 0) {
    if (gerceklesen < onGorulenMin) {
      return <ArrowDownOutlined style={{ color: "green", marginLeft: 4 }} />;
    } else if (gerceklesen > onGorulen) {
      return <ArrowUpOutlined style={{ color: "red", marginLeft: 4 }} />;
    } else if (gerceklesen >= onGorulenMin && gerceklesen <= onGorulen) {
      return <span style={{ marginLeft: 4 }}>~</span>;
    }
  } else if (onGorulen !== null && onGorulen !== 0 && gerceklesen < onGorulen) {
    return <ArrowDownOutlined style={{ color: "green", marginLeft: 4 }} />;
  }

  return null;
};

const GeneralInfo = ({ mandatoryFields }) => {
  const { setValue, control } = useFormContext();
  const [open, setOpen] = useState(false);
  const [vehicle, setVehicle] = useState(false);
  const [gerceklesen, onGorulen, onGorulenMin] = useWatch({ control, name: ["gerceklesen", "onGorulen", "onGorulenMin"] });

  const isRequired = (key) => {
    return mandatoryFields ? mandatoryFields[key] === true : false;
  };

  const isAracGrubuRequired = isRequired("aracGrubu") || isRequired("grup");

  const footer = [
    <Button
      key="submit"
      className="btn btn-min primary-btn"
      onClick={() => {
        setValue("bagliArac", vehicle[0].plaka);
        setValue("bagliAracId", vehicle[0].aracId);
        setOpen(false);
      }}
    >
      {t("ekle")}
    </Button>,
    <Button key="back" className="btn btn-min cancel-btn" onClick={() => setOpen(false)}>
      {t("iptal")}
    </Button>,
  ];

  const gerceklesenBilgisi = (
    <KucukDeger>
      {t("gerceklesen")}:
      <Tooltip title={`${t("gerceklesen")}: ${gerceklesen}`}>
        <strong>
          {gerceklesen}
          {getTuketimIsareti(gerceklesen, onGorulen, onGorulenMin)}
        </strong>
      </Tooltip>
    </KucukDeger>
  );

  return (
    <>
      <BolumIzgarasi>
        <KartBolumu icon={<LuTag />} title={t("aracSiniflandirma")}>
          <AlanGrubu sutun={2}>
            <FormAlani label={t("aracCinsi")} required={isRequired("aracCinsi")}>
              <KodIDSelectbox name1="aracCinsi" kodID={107} isRequired={isRequired("aracCinsi")} />
            </FormAlani>
            <FormAlani label={t("aracGrup")} required={isAracGrubuRequired}>
              <KodIDSelectbox name1="aracGrubu" kodID={101} isRequired={isAracGrubuRequired} />
            </FormAlani>
            <FormAlani label={t("renk")} required={isRequired("aracRenk")}>
              <KodIDSelectbox name1="renk" kodID={111} isRequired={isRequired("aracRenk")} />
            </FormAlani>
            <FormAlani label={t("hgs")}>
              <TextInput name="hgsNo" />
            </FormAlani>
            <FormAlani label={t("vitesTip")}>
              <KodIDSelectbox name1="vitesTipi" kodID={902} isRequired={false} />
            </FormAlani>
            <FormAlani label={t("durum")}>
              <KodIDSelectbox name1="durum" kodID={122} isRequired={false} />
            </FormAlani>
          </AlanGrubu>
        </KartBolumu>

        <KartBolumu icon={<LuUsers />} title={t("kullanimVeOrganizasyon")}>
          <AlanGrubu sutun={2}>
            <FormAlani label={t("mulkiyet")}>
              <KodIDSelectbox name1="mulkiyet" kodID={891} isRequired={false} />
            </FormAlani>
            <FormAlani label={t("departman")} required={isRequired("departman")}>
              <KodIDSelectbox name1="departman" kodID={200} isRequired={isRequired("departman")} />
            </FormAlani>
            <FormAlani label={t("kullanimAmaci")}>
              <KodIDSelectbox name1="kullanimAmaci" kodID={887} isRequired={false} />
            </FormAlani>
            <FormAlani label={t("bagliArac")}>
              <YanButonluInput name="bagliArac" buttonIcon={<LuEllipsis />} buttonLabel={t("bagliArac")} onButtonClick={() => setOpen(true)} />
            </FormAlani>
            <FormAlani label={t("maliyetMerkezi")}>
              <KodIDSelectbox name1="maliyetMerkezi" kodID={930} isRequired={false} />
            </FormAlani>
            <FormAlani label={t("projeBirim")}>
              <KodIDSelectbox name1="proje" kodID={929} isRequired={false} />
            </FormAlani>
            <FormAlani label={t("anahtarKodu")}>
              <TextInput name="anahtarKodu" />
            </FormAlani>
            <FormAlani label={t("yedekAnahtar")}>
              <KodIDSelectbox name1="yedekAnahtar" kodID={888} isRequired={false} />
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

        <KartBolumu icon={<LuRadar />} title={t("takipVeKapasite")} genislik={2}>
          <AlanGrubu sutun={4}>
            <FormAlani label={t("utts")}>
              <TextInput name="utts" />
            </FormAlani>
            <FormAlani label={t("gpsId")}>
              <TextInput name="gpsId" />
            </FormAlani>
            <FormAlani label={t("DepoBataryaKapasitesi")}>
              <NumberInput name="DepoBataryaKapasitesi" />
            </FormAlani>
            <FormAlani label={t("tamDepoSarjIleMenzil")}>
              <NumberInput name="tamDepoSarjIleMenzil" />
            </FormAlani>
          </AlanGrubu>
        </KartBolumu>

        <KartBolumu icon={<LuFuel />} title={`${t("yakitTuketimKontrol")} (100 km)`} extra={gerceklesenBilgisi}>
          <AlanGrubu sutun={2}>
            <FormAlani label={t("minYakitTuketimi")}>
              <NumberInput name="onGorulenMin" />
            </FormAlani>
            <FormAlani label={t("maxYakitTuketimi")}>
              <NumberInput name="onGorulen" />
            </FormAlani>
            <UyariSatiri>
              {t("uyari")}
              <CheckboxInput name="uyari" />
            </UyariSatiri>
          </AlanGrubu>
        </KartBolumu>
      </BolumIzgarasi>

      <Modal title={t("araclar")} open={open} onCancel={() => setOpen(false)} maskClosable={false} footer={footer} width={1200}>
        <VehicleList setVehicle={setVehicle} open={open} />
      </Modal>
    </>
  );
};

GeneralInfo.propTypes = {
  mandatoryFields: PropTypes.object,
};

export default GeneralInfo;
