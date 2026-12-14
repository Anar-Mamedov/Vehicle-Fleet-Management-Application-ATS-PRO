import React, { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { t } from "i18next";
import { Alert, Button, ConfigProvider, Modal, Tabs, message } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { LuSave, LuX } from "react-icons/lu";
import { AddVehicleService } from "../../../../../api/services/vehicles/vehicles/services";
import GeneralInfo from "./GeneralInfo";
import PersonalFields from "../../../../components/form/personal-fields/PersonalFields";
import TextInput from "../../../../components/form/inputs/TextInput";
import NumberInput from "../../../../components/form/inputs/NumberInput";
import ModalInput from "../../../../components/form/inputs/ModalInput";
import DatePickerSelectYear from "../../../../components/form/inputs/DatePickerSelectYear";
import LokasyonTablo from "../../../../components/form/LokasyonTable";
import Marka from "../../../../components/form/selects/Marka";
import Model from "../../../../components/form/selects/Model";
import Driver from "../../../../components/form/selects/Driver";
import MaterialType from "../../../../components/form/selects/MaterialType";
import KodIDSelectbox from "../../../../components/KodIDSelectbox";
import AlanGrubu from "../components/AracKarti/AlanGrubu";
import FormAlani from "../components/AracKarti/FormAlani";
import KartBolumu from "../components/AracKarti/KartBolumu";
import SekmeEtiketi from "../components/AracKarti/SekmeEtiketi";
import { KART_PENCERESI_STILLERI, SEKME_TEMASI } from "../components/AracKarti/aracKartiTemasi";
import {
  BaslikButonlari,
  BaslikButonu,
  BosFotograf,
  FotografKutusu,
  FotografSutunu,
  KartBasligi,
  KartBaslikMetni,
  KartSayfasi,
  UstKart,
  UstKartIzgarasi,
} from "../components/AracKarti/AracKartiStilleri";
import { CodeItemValidateService } from "../../../../../api/services/code/services";
import AxiosInstance from "../../../../../api/http";

const ALWAYS_REQUIRED_FIELDS = ["plaka", "aracTip", "lokasyon", "marka", "model", "yakitTip"];

const AddModal = ({ setStatus, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isValid, setIsValid] = useState("normal");
  const [activeKey, setActiveKey] = useState("1");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [mandatoryFields, setMandatoryFields] = useState({});
  const [isLokasyonModalOpen, setIsLokasyonModalOpen] = useState(false);

  const [fields, setFields] = useState([
    {
      label: "ozelAlan1",
      key: "OZELALAN_1",
      value: `${t("ozelAlan")} 1`,
      type: "text",
    },
    {
      label: "ozelAlan2",
      key: "OZELALAN_2",
      value: `${t("ozelAlan")} 2`,
      type: "text",
    },
    {
      label: "ozelAlan3",
      key: "OZELALAN_3",
      value: `${t("ozelAlan")} 3`,
      type: "text",
    },
    {
      label: "ozelAlan4",
      key: "OZELALAN_4",
      value: `${t("ozelAlan")} 4`,
      type: "text",
    },
    {
      label: "ozelAlan5",
      key: "OZELALAN_5",
      value: `${t("ozelAlan")} 5`,
      type: "text",
    },
    {
      label: "ozelAlan6",
      key: "OZELALAN_6",
      value: `${t("ozelAlan")} 6`,
      type: "text",
    },
    {
      label: "ozelAlan7",
      key: "OZELALAN_7",
      value: `${t("ozelAlan")} 7`,
      type: "text",
    },
    {
      label: "ozelAlan8",
      key: "OZELALAN_8",
      value: `${t("ozelAlan")} 8`,
      type: "text",
    },
    {
      label: "ozelAlan9",
      key: "OZELALAN_9",
      value: `${t("ozelAlan")} 9`,
      type: "select",
      code: 865,
      name2: "ozelAlanKodId9",
    },
    {
      label: "ozelAlan10",
      key: "OZELALAN_10",
      value: `${t("ozelAlan")} 10`,
      type: "select",
      code: 866,
      name2: "ozelAlanKodId10",
    },
    {
      label: "ozelAlan11",
      key: "OZELALAN_11",
      value: `${t("ozelAlan")} 11`,
      type: "number",
    },
    {
      label: "ozelAlan12",
      key: "OZELALAN_12",
      value: `${t("ozelAlan")} 12`,
      type: "number",
    },
  ]);

  const defaultValues = {
    plaka: "",
    aracTipID: null,
    aracTip: undefined,
    guncelKm: "",
    markaId: null,
    modelId: null,
    yil: "",
    aracGrubuID: null,
    aracGrubu: undefined,
    aracCinsiID: null,
    aracCinsi: undefined,
    renkID: null,
    renk: undefined,
    lokasyon: "",
    lokasyonId: null,
    mulkiyet: "",
    departmanID: null,
    departman: undefined,
    surucuId: null,
    yakitTipId: null,
    muayeneTarih: "",
    sozlesmeTarih: "",
    egzosTarih: "",
    vergiTarih: "",
    takografTarih: "",
    ozelAlan1: "",
    ozelAlan2: "",
    ozelAlan3: "",
    ozelAlan4: "",
    ozelAlan5: "",
    ozelAlan6: "",
    ozelAlan7: "",
    ozelAlan8: "",
    ozelAlanKodId9: null,
    ozelAlanKodId10: null,
    ozelAlan11: null,
    ozelAlan12: null,
  };

  const methods = useForm({
    defaultValues: defaultValues,
  });
  const { handleSubmit, reset, watch, setValue } = methods;

  const isRequired = (key) => {
    return ALWAYS_REQUIRED_FIELDS.includes(key) || (mandatoryFields ? mandatoryFields[key] === true : false);
  };

  useEffect(() => {
    if (watch("plaka")) {
      const body = {
        tableName: "Arac",
        code: watch("plaka"),
      };
      CodeItemValidateService(body)
        .then((res) => {
          if (res.data.status) {
            setIsValid("error");
          } else {
            setIsValid("success");
          }
        })
        .catch((error) => {
          console.error("Validation error:", error);
          setIsValid("error");
        });
    } else {
      setIsValid("normal"); // Reset validation when plaka is empty
    }
  }, [watch("plaka")]);

  useEffect(() => {
    if (isModalOpen) {
      AxiosInstance.get("MandatoryFields/GetMandatoryFieldsByModule?module=arac")
        .then((response) => {
          if (response.data && response.data.fields) {
            setMandatoryFields(response.data.fields);
          }
        })
        .catch((error) => {
          console.error("Error fetching mandatory fields:", error);
        });
    }
  }, [isModalOpen]);

  const handleInvalidSubmit = (formErrors) => {
    const errorFieldNames = Object.keys(formErrors);
    const hasGeneralInfoError = errorFieldNames.some((fieldName) => !fieldName.startsWith("ozelAlan"));

    setActiveKey(hasGeneralInfoError ? "1" : "2");
  };

  const handleOk = handleSubmit(async (value) => {
    setLoading(true);
    setErrorMessage(""); // Reset error message before submission

    const kmLog = value.guncelKm
      ? {
          plaka: value.plaka,
          tarih: dayjs().format("YYYY-MM-DD"),
          saat: dayjs().format("HH:mm"),
          yeniKm: value.guncelKm,
          dorse: false,
          lokasyonId: value.lokasyonId,
        }
      : null;

    const body = {
      plaka: value.plaka,
      yil: value.yil ? dayjs(value.yil).year() : 0,
      markaId: value.markaId || 0,
      modelId: value.modelId || 0,
      aracGrubuId: value.aracGrubuID || 0,
      aracRenkId: value.renkID || 0,
      AracCinsiKodId: value.aracCinsiID || 0,
      lokasyonId: value.lokasyonId || 0,
      departmanId: value.departmanID || 0,
      surucuId: value.surucuId || 0,
      aracTipId: value.aracTipID || 0,
      guncelKm: value.guncelKm || 0,
      muayeneTarih: value.muayeneTarih ? dayjs(value.muayeneTarih).format("YYYY-MM-DD") : null,
      egzosTarih: value.egzosTarih ? dayjs(value.egzosTarih).format("YYYY-MM-DD") : null,
      vergiTarih: value.vergiTarih ? dayjs(value.vergiTarih).format("YYYY-MM-DD") : null,
      takografTarih: value.takografTarih ? dayjs(value.takografTarih).format("YYYY-MM-DD") : null,
      sozlesmeTarih: value.sozlesmeTarih ? dayjs(value.sozlesmeTarih).format("YYYY-MM-DD") : null,
      yakitTipId: value.yakitTipId || 0,
      kmLog: kmLog,
      ozelAlan1: value.ozelAlan1 || "",
      ozelAlan2: value.ozelAlan2 || "",
      ozelAlan3: value.ozelAlan3 || "",
      ozelAlan4: value.ozelAlan4 || "",
      ozelAlan5: value.ozelAlan5 || "",
      ozelAlan6: value.ozelAlan6 || "",
      ozelAlan7: value.ozelAlan7 || "",
      ozelAlan8: value.ozelAlan8 || "",
      ozelAlanKodId9: value.ozelAlanKodId9 || -1,
      ozelAlanKodId10: value.ozelAlanKodId10 || -1,
      ozelAlan11: value.ozelAlan11 || 0,
      ozelAlan12: value.ozelAlan12 || 0,
    };

    try {
      const res = await AddVehicleService(body);
      if (res?.data.statusCode === 201) {
        setIsModalOpen(false);
        onRefresh();
        reset(defaultValues);
        setIsValid("normal");
        setActiveKey("1");
        message.success(t("aracBasariylaEklendi"));
      } else {
        setErrorMessage(res?.data.message || t("islemBasarisiz"));
        message.error(res?.data.message || t("islemBasarisiz"));
      }
    } catch (error) {
      console.error("An error occurred:", error);
      setErrorMessage(t("sunucuHatasi"));
      message.error(t("sunucuHatasi"));
    } finally {
      setLoading(false);
    }
  }, handleInvalidSubmit);

  const personalProps = {
    form: "Arac",
    fields,
    setFields,
    mandatoryFields,
  };

  const handleClose = () => {
    setIsModalOpen(false);
    setActiveKey("1");
    reset(defaultValues);
    setIsValid("normal");
    setErrorMessage("");
  };

  const items = [
    {
      key: "1",
      label: <SekmeEtiketi label={t("genelBilgiler")} />,
      forceRender: true,
      children: <GeneralInfo mandatoryFields={mandatoryFields} />,
    },
    {
      key: "2",
      label: <SekmeEtiketi label={t("ozelAlanlar")} />,
      forceRender: true,
      children: (
        <KartBolumu>
          <PersonalFields personalProps={personalProps} />
        </KartBolumu>
      ),
    },
  ];

  // Plaka benzersizlik kontrolü: kayıtlıysa kırmızı, boştaysa yeşil kenarlık; boşken kartın kendi kenarlığı
  let plakaStyle;
  if (isValid === "error") {
    plakaStyle = { borderColor: "#dc3545" };
  } else if (isValid === "success") {
    plakaStyle = { borderColor: "#23b545" };
  }

  return (
    <div>
      <Button
        type="primary"
        className="btn primary-btn"
        onClick={() => {
          setIsModalOpen(true);
        }}
      >
        <PlusOutlined /> {t("ekle")}
      </Button>
      <Modal
        title={null}
        closable={false}
        open={isModalOpen}
        onCancel={handleClose}
        maskClosable={false}
        footer={null}
        width="90%"
        style={{ top: 20, maxWidth: 1400 }}
        styles={KART_PENCERESI_STILLERI}
        destroyOnClose
      >
        <FormProvider {...methods}>
          <form>
            <KartSayfasi>
              <KartBasligi>
                <KartBaslikMetni>{t("yeniAracGiris")}</KartBaslikMetni>
                <BaslikButonlari>
                  <BaslikButonu $ton="lacivert" icon={<LuSave />} onClick={handleOk} disabled={isValid === "error"} loading={loading}>
                    {t("kaydet")}
                  </BaslikButonu>
                  <BaslikButonu $ton="koyu" icon={<LuX />} onClick={handleClose}>
                    {t("kapat")}
                  </BaslikButonu>
                </BaslikButonlari>
              </KartBasligi>

              {errorMessage && <Alert type="error" showIcon message={errorMessage} />}

              <UstKart>
                <UstKartIzgarasi>
                  <FotografSutunu>
                    <FotografKutusu>
                      <BosFotograf src="/images/ResimYok.jpeg" alt="" />
                    </FotografKutusu>
                  </FotografSutunu>

                  <AlanGrubu sutun={3}>
                    <FormAlani label={t("plaka")} required={isRequired("plaka")}>
                      <TextInput name="plaka" style={plakaStyle} required={isRequired("plaka")} />
                    </FormAlani>
                    <FormAlani label={t("aracTip")} required={isRequired("aracTip")}>
                      <KodIDSelectbox name1="aracTip" kodID={100} isRequired={isRequired("aracTip")} />
                    </FormAlani>
                    <FormAlani label={t("guncelKm")} required={isRequired("guncelKm")}>
                      <NumberInput name="guncelKm" required={isRequired("guncelKm")} />
                    </FormAlani>
                    <FormAlani label={t("lokasyon")} required={isRequired("lokasyon")}>
                      <ModalInput
                        name="lokasyon"
                        readonly={true}
                        required={isRequired("lokasyon")}
                        onPlusClick={() => setIsLokasyonModalOpen(true)}
                        onMinusClick={() => {
                          setValue("lokasyon", null);
                          setValue("lokasyonId", null);
                        }}
                      />
                    </FormAlani>
                    <FormAlani label={t("marka")} required={isRequired("marka")}>
                      <Marka required={isRequired("marka")} />
                    </FormAlani>
                    <FormAlani label={t("model")} required={isRequired("model")}>
                      <Model required={isRequired("model")} />
                    </FormAlani>
                    <FormAlani label={t("surucu")} required={isRequired("surucu")}>
                      <Driver required={isRequired("surucu")} />
                    </FormAlani>
                    <FormAlani label={t("yakitTip")} required={isRequired("yakitTip")}>
                      <MaterialType name="yakitTip" codeName="yakitTipId" type="YAKIT" required={isRequired("yakitTip")} />
                    </FormAlani>
                    <FormAlani label={t("modelYili")} required={isRequired("yil")}>
                      <DatePickerSelectYear name="yil" required={isRequired("yil")} />
                    </FormAlani>
                  </AlanGrubu>
                </UstKartIzgarasi>
              </UstKart>

              <ConfigProvider theme={SEKME_TEMASI}>
                <Tabs activeKey={activeKey} onChange={setActiveKey} items={items} />
              </ConfigProvider>
            </KartSayfasi>
          </form>

          <LokasyonTablo
            isModalVisible={isLokasyonModalOpen}
            setIsModalVisible={setIsLokasyonModalOpen}
            onSubmit={(selectedData) => {
              setValue("lokasyon", selectedData.location);
              setValue("lokasyonId", selectedData.key);
            }}
          />
        </FormProvider>
      </Modal>
    </div>
  );
};

AddModal.propTypes = {
  setStatus: PropTypes.func,
  onRefresh: PropTypes.func.isRequired,
};

export default AddModal;
