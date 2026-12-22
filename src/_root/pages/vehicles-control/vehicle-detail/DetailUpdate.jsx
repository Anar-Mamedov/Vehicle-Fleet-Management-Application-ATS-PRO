import React, { useContext, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { t } from "i18next";
import dayjs from "dayjs";
import { LuEllipsis, LuQrCode, LuRefreshCw, LuX } from "react-icons/lu";
import { Button, ConfigProvider, Modal, Tabs, Alert } from "antd";
import PropTypes from "prop-types";
import { PlakaContext } from "../../../../context/plakaSlice";
import { GetVehicleByIdService, UpdateVehicleService } from "../../../../api/services/vehicles/vehicles/services";
import { GetPhotosByRefGroupService } from "../../../../api/services/upload/services";
import { CodeItemValidateService } from "../../../../api/services/code/services";
import { toNullable, toNullableId } from "../../../../utils/formValueUtils";
import { showApiHataMesaji, showApiSonucMesaji } from "../../../../utils/apiMesajlari";
import AxiosInstance from "../../../../api/http";
import Arsivle from "../vehicles/components/ContextMenu/components/Arsivle";
import ArsivdenCikar from "../vehicles/components/ContextMenu/components/ArsivdenCikar";
import AktifYap from "../vehicles/components/ContextMenu/components/AktifYap";
import PasifeAl from "../vehicles/components/ContextMenu/components/PasifeAl";
import PersonalFields from "../../../components/form/personal-fields/PersonalFields";
import TextInput from "../../../components/form/inputs/TextInput";
import YanButonluInput from "../../../components/form/inputs/YanButonluInput";
import SurucuInput from "../../../components/form/inputs/SurucuInput";
import DatePickerSelectYear from "../../../components/form/inputs/DatePickerSelectYear";
import Marka from "../../../components/form/selects/Marka";
import Model from "../../../components/form/selects/Model";
import MaterialType from "../../../components/form/selects/MaterialType";
import KmLog from "../../../components/table/KmLog";
import GeneralInfo from "./tabs/GeneralInfo";
import DetailInfo from "./detail-info/DetailInfo";
import ProfilePhoto from "./tabs/ProfilePhoto";
import AracDurumSeridi from "./components/AracDurumSeridi";
import AddSurucu from "./detail-info/modals/surucu/AddModalForInput";
import AddLokasyon from "./detail-info/modals/lokasyon/AddModalForInput";
import ResimUpload from "./Resim/ResimUpload";
import DosyaUpload from "../../../components/Dosya/DosyaUpload";
import DurumTarihcesi from "./DurumTarihce/DurumTarihcesi";
import Textarea from "../../../components/form/inputs/Textarea";
import KodIDSelectbox from "../../../components/KodIDSelectbox";
import QRCodeGenerator from "../../../components/QRCodeGenerator";
import AlanGrubu from "../vehicles/components/AracKarti/AlanGrubu";
import AlanTemasi from "../vehicles/components/AracKarti/AlanTemasi";
import FormAlani from "../vehicles/components/AracKarti/FormAlani";
import KartBolumu from "../vehicles/components/AracKarti/KartBolumu";
import SekmeEtiketi from "../vehicles/components/AracKarti/SekmeEtiketi";
import { KART_PENCERESI_STILLERI, SEKME_TEMASI } from "../vehicles/components/AracKarti/aracKartiTemasi";
import {
  AlanEki,
  BaslikButonlari,
  BaslikButonu,
  FotografKutusu,
  FotografSutunu,
  KartBasligi,
  KartBaslikMetni,
  KartSayfasi,
  UstKart,
  UstKartIzgarasi,
} from "../vehicles/components/AracKarti/AracKartiStilleri";

const ALWAYS_REQUIRED_FIELDS = ["plaka", "aracTip", "lokasyon", "marka", "model", "yakitTip"];

const DetailUpdate = ({ isOpen, onClose, selectedId, onSuccess, onPlakaChange, selectedRows1 }) => {
  const { setPlaka, setAracId, setPrintData } = useContext(PlakaContext);
  const [profile, setProfile] = useState([]);
  const [urls, setUrls] = useState([]);
  const [dataSource, setDataSource] = useState({});
  const [data, setData] = useState({
    aktif: false,
    lokasyon: "",
    guncelKm: 0,
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(false);
  const [dataStatus, setDataStatus] = useState(false);
  const [kmHistryModal, setKmHistryModal] = useState(false);
  const [guncelKmTarih, setGuncelKmTarih] = useState("");
  const [activeKey, setActiveKey] = useState("1");
  // file
  const [filesUrl, setFilesUrl] = useState([]);
  const [files, setFiles] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [uploadFinished, setUploadFinished] = useState(1);
  // photo
  const [imageUrls, setImageUrls] = useState([]);
  const [loadingImages, setLoadingImages] = useState(false);
  const [images, setImages] = useState([]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLokasyonModalOpen, setIsLokasyonModalOpen] = useState(false);
  // Optional: Local state if needed elsewhere
  const [surucu, setSurucu] = useState("");
  const [surucuId, setSurucuId] = useState(null);

  const [photoCount, setPhotoCount] = useState(0);
  const [fileCount, setFileCount] = useState(0);

  const [durumNeden, setDurumNeden] = useState(null);
  const [durumTarihceModal, setDurumTarihceModal] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  const [photoUploaded, setPhotoUploaded] = useState(0);
  const [dosyaUploaded, setDosyaUploaded] = useState(0);

  const [isValid, setIsValid] = useState("normal");
  const [initialPlaka, setInitialPlaka] = useState("");

  const [mandatoryFields, setMandatoryFields] = useState({});

  const [fields, setFields] = useState([
    {
      label: "ozelAlan1",
      key: "OZELALAN_1",
      value: "Özel Alan 1",
      type: "text",
    },
    {
      label: "ozelAlan2",
      key: "OZELALAN_2",
      value: "Özel Alan 2",
      type: "text",
    },
    {
      label: "ozelAlan3",
      key: "OZELALAN_3",
      value: "Özel Alan 3",
      type: "text",
    },
    {
      label: "ozelAlan4",
      key: "OZELALAN_4",
      value: "Özel Alan 4",
      type: "text",
    },
    {
      label: "ozelAlan5",
      key: "OZELALAN_5",
      value: "Özel Alan 5",
      type: "text",
    },
    {
      label: "ozelAlan6",
      key: "OZELALAN_6",
      value: "Özel Alan 6",
      type: "text",
    },
    {
      label: "ozelAlan7",
      key: "OZELALAN_7",
      value: "Özel Alan 7",
      type: "text",
    },
    {
      label: "ozelAlan8",
      key: "OZELALAN_8",
      value: "Özel Alan 8",
      type: "text",
    },
    {
      label: "ozelAlan9",
      key: "OZELALAN_9",
      value: "Özel Alan 9",
      type: "select",
      code: 865,
      name2: "ozelAlanKodId9",
    },
    {
      label: "ozelAlan10",
      key: "OZELALAN_10",
      value: "Özel Alan 10",
      type: "select",
      code: 866,
      name2: "ozelAlanKodId10",
    },
    {
      label: "ozelAlan11",
      key: "OZELALAN_11",
      value: "Özel Alan 11",
      type: "number",
    },
    {
      label: "ozelAlan12",
      key: "OZELALAN_12",
      value: "Özel Alan 12",
      type: "number",
    },
  ]);

  const defaultValues = {
    plaka: "",
    aracTipID: 0,
    aracTip: undefined,
    guncelKm: 0,
    markaId: null,
    modelId: 0,
    yil: null,
    aracGrubuID: 0,
    aracGrubu: undefined,
    kullanimAmaciID: 0,
    kullanimAmaci: undefined,
    yedekAnahtarID: 0,
    yedekAnahtar: undefined,
    durumID: 0,
    durum: undefined,
    AracCinsiKodId: 0,
    aracCinsiID: 0,
    renkID: 0,
    renk: undefined,
    lokasyonId: 0,
    mulkiyet: null,
    mulkiyetID: null,
    maliyetMerkezi: null,
    maliyetMerkeziID: null,
    proje: null,
    projeID: null,
    departmanID: 0,
    surucuId: 0,
    yakitTipId: 0,
    uyari: false,
    utts: "",
    gpsId: "",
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
    ozelAlanKodId9: "",
    ozelAlanKodId10: "",
    ozelAlan11: "",
    ozelAlan12: "",
  };

  const methods = useForm({
    defaultValues: defaultValues,
  });

  const { setValue, handleSubmit, watch } = methods;

  const [popoverVisible, setPopoverVisible] = useState(false);

  const isRequired = (key) => {
    return ALWAYS_REQUIRED_FIELDS.includes(key) || (mandatoryFields ? mandatoryFields[key] === true : false);
  };

  // Function to refresh vehicle data
  const refreshVehicleData = () => {
    if (selectedId) {
      setLoading(true);
      GetVehicleByIdService(selectedId)
        .then((res) => {
          // Only update driver, location and plate information
          setPrintData((prevData) => ({
            ...prevData,
            surucuId: res.data.surucuId,
            surucu: res.data.surucu,
            lokasyonId: res.data.lokasyonId,
            lokasyon: res.data.lokasyon,
            guncelKm: res.data.guncelKm,
            sonKmGuncellemeTarih: res.data.sonKmGuncellemeTarih,
            plaka: res.data.plaka,
          }));

          // Update only specific fields in the data state
          setData((prevData) => ({
            ...prevData,
            lokasyon: res.data.lokasyon,
            guncelKm: res.data.guncelKm,
          }));

          // Update only specific form fields
          setGuncelKmTarih(res.data.sonKmGuncellemeTarih);
          setValue("guncelKm", res.data.guncelKm);
          setValue("surucuId", toNullableId(res.data.surucuId));
          setValue("surucu", toNullable(res.data.surucu));
          setValue("lokasyonId", toNullableId(res.data.lokasyonId));
          setValue("lokasyon", toNullable(res.data.lokasyon));

          // Plaka, plaka değişimi ekranından değiştiyse karta ve listeye yansıtılır; değişmediyse alana dokunulmaz ki
          // kullanıcının henüz kaydetmediği değer ezilmesin
          if (res.data.plaka !== initialPlaka) {
            setValue("plaka", res.data.plaka);
            setInitialPlaka(res.data.plaka);
            setPlaka(res.data.plaka);
            setDataSource((prevDataSource) => ({ ...prevDataSource, plaka: res.data.plaka }));
            onPlakaChange?.(res.data.aracId, res.data.plaka);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  useEffect(() => {
    if (isOpen) {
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
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && selectedId) {
      setLoading(true);
      GetVehicleByIdService(selectedId).then((res) => {
        setLoading(false);
        setPrintData(res.data);
        setDataSource(res.data);
        setData({
          ...data,
          aktif: res?.data.aktif,
          lokasyon: res.data.lokasyon,
          guncelKm: res?.data.guncelKm,
        });
        setValue("plaka", res?.data.plaka);
        setPlaka(res?.data.plaka);
        setInitialPlaka(res?.data.plaka);
        setAracId(res?.data.aracId);
        setGuncelKmTarih(res?.data.sonKmGuncellemeTarih);
        setValue("guncelKm", res?.data.guncelKm);
        setValue("aracTipID", toNullableId(res?.data.aracTipId));
        setValue("aracTip", toNullable(res?.data.aracTip));
        setValue("bagliAracId", toNullableId(res?.data.bagliAracId));
        setValue("bagliArac", toNullable(res?.data.bagliAracPlaka));
        setValue("hgsNo", res?.data.hgsNo);
        setValue("mulkiyetID", toNullableId(res?.data.aracMulkiyetKodId));
        setValue("mulkiyet", toNullable(res?.data.aracMulkiyet));
        setValue("maliyetMerkeziID", toNullableId(res?.data.maliyetMerkeziKodId));
        setValue("maliyetMerkezi", toNullable(res?.data.maliyetMerkezi));
        setValue("projeID", toNullableId(res?.data.projeKodId));
        setValue("proje", toNullable(res?.data.proje));
        setValue("aracCinsiID", toNullableId(res?.data.aracCinsiKodId ?? res?.data.aracCinsi));
        setValue("aracCinsi", toNullable(res?.data.aracCinsi));
        setValue("markaId", toNullableId(res?.data.markaId));
        setValue("marka", toNullable(res?.data.marka));
        setValue("model", toNullable(res?.data.model));
        setValue("modelId", toNullableId(res?.data.modelId));
        setValue("surucuId", toNullableId(res?.data.surucuId));
        setValue("surucu", toNullable(res?.data.surucu));
        setValue("kullanimAmaciID", toNullableId(res?.data.kullanimAmaciKodId));
        setValue("kullanimAmaci", toNullable(res?.data.kullanimAmaci));
        setValue("yedekAnahtarID", toNullableId(res?.data.yedekAnahtarKodId));
        setValue("yedekAnahtar", toNullable(res?.data.yedekAnahtar));
        setValue("anahtarKodu", res?.data.anahtarKodu);
        setValue("lokasyonId", toNullableId(res?.data.lokasyonId));
        setValue("lokasyon", toNullable(res?.data.lokasyon));
        setValue("yakitTipId", toNullableId(res?.data.yakitTipId));
        setValue("yakitTip", toNullable(res?.data.yakitTip));
        setValue("renkID", toNullableId(res?.data.aracRenkId));
        setValue("renk", toNullable(res?.data.renk));
        setValue("yil", res?.data.yil ? dayjs().year(res?.data.yil) : null);
        setValue("vitesTipiID", toNullableId(res.data.vitesTipiKodId));
        setValue("vitesTipi", toNullable(res.data.vitesTipi));
        setValue("aciklama", res?.data.aciklama);
        setValue("aracGrubuID", toNullableId(res?.data.aracGrubuId));
        setValue("aracGrubu", toNullable(res?.data.grup));
        setValue("departmanID", toNullableId(res?.data.departmanId));
        setValue("departman", toNullable(res?.data.departman));
        setValue("havuzGrup", res?.data.havuzGrup);
        setValue("durumID", toNullableId(res?.data.durumKodId));
        setValue("durum", toNullable(res?.data.durum));
        setValue("gpsId", res?.data.gpsId);
        setValue("utts", res?.data.utts);
        setValue("muayeneTarih", res?.data.muayeneTarih ? dayjs(res?.data.muayeneTarih) : null);
        setValue("sozlesmeTarih", res?.data.sozlesmeTarih ? dayjs(res?.data.sozlesmeTarih) : null);
        setValue("vergiTarih", res?.data.vergiTarih ? dayjs(res?.data.vergiTarih) : null);
        setValue("takografTarih", res?.data.takografTarih ? dayjs(res?.data.takografTarih) : null);
        setValue("egzosTarih", res?.data.egzosTarih ? dayjs(res?.data.egzosTarih) : null);
        setValue("onGorulen", res?.data.onGorulen.toFixed(Number(res?.data.ortalamaFormat)));
        setValue("onGorulenMin", res?.data.onGorulenMin.toFixed(Number(res?.data.ortalamaFormat)));
        setValue("gerceklesen", res?.data.gerceklesen.toFixed(Number(res?.data.ortalamaFormat)));
        setValue("ozelAlan1", res?.data.ozelAlan1);
        setValue("ozelAlan2", res?.data.ozelAlan2);
        setValue("ozelAlan3", res?.data.ozelAlan3);
        setValue("ozelAlan4", res?.data.ozelAlan4);
        setValue("ozelAlan5", res?.data.ozelAlan5);
        setValue("ozelAlan6", res?.data.ozelAlan6);
        setValue("ozelAlan7", res?.data.ozelAlan7);
        setValue("ozelAlan8", res?.data.ozelAlan8);
        setValue("ozelAlanKodId9", res?.data.ozelAlanKodId9);
        setValue("ozelAlanKodId10", res?.data.ozelAlanKodId10);
        setValue("ozelAlan9", res?.data.ozelAlan9);
        setValue("ozelAlan10", res?.data.ozelAlan10);
        setValue("ozelAlan11", res?.data.ozelAlan11);
        setValue("ozelAlan12", res?.data.ozelAlan12);
        setValue("uyari", res?.data.uyar);
        setUrls([...urls, res.data.defPhotoInfo]);
        setPhotoCount(res.data.resimSayisi);
        setFileCount(res.data.dokumanSayisi);
      });

      setLoadingImages(true);
      GetPhotosByRefGroupService(selectedId, "Arac")
        .then((res) => {
          setImageUrls(res.data);
        })
        .catch((err) => {
          console.error("Photo fetch error", err);
          setImageUrls([]);
        })
        .finally(() => {
          setLoadingImages(false);
        });
      // GetDocumentsByRefGroupService(selectedId, "Arac").then((res) => setFilesUrl(res.data));
    }
  }, [isOpen, selectedId]);

  const plakaWatch = watch("plaka");
  const qrCodeValue = selectedId ? `ARAC_ID:${selectedId}${plakaWatch ? `;PLAKA:${plakaWatch}` : ""}` : "ARAC_ID:0";
  const qrFileName = String(plakaWatch || `arac-${selectedId || "qr"}`).replace(/[\\/:*?"<>|]/g, "-");

  useEffect(() => {
    if (plakaWatch && plakaWatch !== initialPlaka) {
      const body = {
        tableName: "Arac",
        code: plakaWatch,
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
      setIsValid("normal");
    }
  }, [plakaWatch, initialPlaka, watch]);

  useEffect(() => {
    if (photoUploaded > 0) {
      GetPhotosByRefGroupService(selectedId, "Arac").then((res) => setImageUrls(res.data));
    }
  }, [photoUploaded]);

  /*   useEffect(() => {
    if (dosyaUploaded > 0) {
      GetDocumentsByRefGroupService(selectedId, "Arac").then((res) => setFilesUrl(res.data));
    }
  }, [dosyaUploaded]); */

  const onSubmit = handleSubmit((values) => {
    const data = {
      aracId: selectedId,
      plaka: values.plaka,
      anahtarKodu: values.anahtarKodu,
      aciklama: values.aciklama,
      yil: values.yil ? dayjs(values.yil).year() : 0,
      aracTipId: values.aracTipID || 0,
      guncelKm: values.guncelKm ? values.guncelKm : 0,
      kullanimAmaciKodId: values.kullanimAmaciID || 0,
      markaId: values.markaId || 0,
      modelId: values.modelId || 0,
      aracGrubuId: values.aracGrubuID || 0,
      aracRenkId: values.renkID || 0,
      AracCinsiKodId: values.aracCinsiID || 0,
      /* lokasyonId: values.lokasyonId || 0, */
      departmanId: values.departmanID || 0,
      surucuId: values.surucuId || 0,
      bagliAracId: values.bagliAracId || 0,
      vitesTipiKodId: values.vitesTipiID || 0,
      yedekAnahtarKodId: values.yedekAnahtarID || 0,
      hgsNo: values.hgsNo,
      muayeneTarih: values?.muayeneTarih ? dayjs(values?.muayeneTarih).format("YYYY-MM-DD") : null,
      egzosTarih: values?.egzosTarih ? dayjs(values?.egzosTarih).format("YYYY-MM-DD") : null,
      vergiTarih: values?.vergiTarih ? dayjs(values?.vergiTarih).format("YYYY-MM-DD") : null,
      sozlesmeTarih: values?.sozlesmeTarih ? dayjs(values?.sozlesmeTarih).format("YYYY-MM-DD") : null,
      takografTarih: values?.takografTarih ? dayjs(values?.takografTarih).format("YYYY-MM-DD") : null,
      yakitTipId: values.yakitTipId || 0,
      gpsId: values.gpsId,
      utts: values.utts,
      aracMulkiyetKodId: values.mulkiyetID || 0,
      maliyetMerkeziKodId: values.maliyetMerkeziID || 0,
      projeKodId: values.projeID || 0,
      durumKodId: values.durumID || 0,
      DepoBataryaKapasitesi: Number(values.DepoBataryaKapasitesi), // name i alborzdan al
      tamDepoSarjIleMenzil: Number(values.tamDepoSarjIleMenzil), // namei alborzdan al
      uyar: values.uyari,
      havuzGrup: values.havuzGrup,
      onGorulenMin: values.onGorulenMin,
      onGorulen: values.onGorulen,
      gerceklesen: values.gerceklesen,
      ozelAlan1: values.ozelAlan1,
      ozelAlan2: values.ozelAlan2,
      ozelAlan3: values.ozelAlan3,
      ozelAlan4: values.ozelAlan4,
      ozelAlan5: values.ozelAlan5,
      ozelAlan6: values.ozelAlan6,
      ozelAlan7: values.ozelAlan7,
      ozelAlan8: values.ozelAlan8,
      ozelAlanKodId9: values.ozelAlanKodId9 || 0,
      ozelAlanKodId10: values.ozelAlanKodId10 || 0,
      ozelAlan11: values.ozelAlan11,
      ozelAlan12: values.ozelAlan12,
    };
    setLoading(true);
    UpdateVehicleService(data)
      .then((res) => {
        if (!showApiSonucMesaji(res)) return;
        setStatus(true);
        onSuccess?.();
        handleCancel();
      })
      .catch((error) => showApiHataMesaji(error))
      .finally(() => setLoading(false));
  });

  const personalProps = {
    form: "Arac",
    fields,
    setFields,
    mandatoryFields,
  };

  const items = [
    {
      key: "1",
      label: <SekmeEtiketi label={t("genelBilgiler")} />,
      children: <GeneralInfo mandatoryFields={mandatoryFields} />,
    },
    {
      key: "5",
      label: <SekmeEtiketi label={t("aciklama")} />,
      children: (
        <KartBolumu>
          <AlanTemasi>
            <Textarea name="aciklama" />
          </AlanTemasi>
        </KartBolumu>
      ),
    },
    {
      key: "2",
      label: <SekmeEtiketi label={t("ozelAlanlar")} />,
      children: (
        <KartBolumu>
          <PersonalFields personalProps={personalProps} />
        </KartBolumu>
      ),
    },
    {
      key: "3",
      label: <SekmeEtiketi label={t("resimler")} count={photoCount} />,
      children: (
        <KartBolumu>
          <ResimUpload selectedRowID={selectedId} setPhotoUploaded={setPhotoUploaded} setPhotoCount={setPhotoCount} />
        </KartBolumu>
      ),
    },
    {
      key: "4",
      label: <SekmeEtiketi label={t("ekliBelgeler")} count={fileCount} />,
      children: (
        <KartBolumu>
          <DosyaUpload selectedRowID={selectedId} setDosyaUploaded={setDosyaUploaded} setFileCount={setFileCount} refGroup="Arac" />
        </KartBolumu>
      ),
    },
  ];

  const surucuValue = watch("surucu");
  const surucuIdValue = watch("surucuId");
  const guncelKm = watch("guncelKm");

  const handlePlusClick = () => {
    setIsModalOpen(true);
  };
  const handleLokasyonPlusClick = () => {
    setIsLokasyonModalOpen(true);
  };

  const handleSurucuTeslimUpdated = (surucuTeslimAlan, surucuTeslimAlanId) => {
    // Update the form values using setValue
    setValue("surucu", surucuTeslimAlan);
    setValue("surucuId", surucuTeslimAlanId);

    // Update local state if necessary
    setSurucu(surucuTeslimAlan);
    setSurucuId(surucuTeslimAlanId);
  };
  const handleLokasyonUpdated = (yeniLokasyon, yeniLokasyonID) => {
    // Update the form values using setValue
    setValue("lokasyon", yeniLokasyon);
    setValue("lokasyonId", yeniLokasyonID);
  };

  const footer = [
    <Button key="back" className="btn cancel-btn" onClick={() => setKmHistryModal(false)}>
      {t("kapat")}
    </Button>,
  ];

  const handleCancel = () => {
    onClose();
    setIsQrModalOpen(false);
    setProfile([]);
    setUrls([]);
    setActiveKey("1");
    methods.reset(defaultValues);
  };

  useEffect(() => {
    if (dataSource.arsiv == true) {
      setDurumNeden(
        <Alert
          message={
            t("buArac") +
            "," +
            " [ " +
            dataSource.arsivNedeni +
            " ] " +
            t("nedeniyleArsivlenmistir") +
            ". " +
            t("tarih") +
            ":" +
            " [ " +
            (dayjs(dataSource.arsivTarihi).isValid() ? dayjs(dataSource.arsivTarihi).format("DD.MM.YYYY") : dataSource.arsivTarihi) +
            " ] "
          }
          type="error"
          showIcon
        />
      ); // 1) record.arsiv true => gri arşiv
    } else if (dataSource.aktif == false) {
      setDurumNeden(
        <Alert
          message={
            t("buArac") +
            "," +
            " [ " +
            dataSource.pasifNedeni +
            " ] " +
            t("nedeniylePasifDurumdadir") +
            ". " +
            t("tarih") +
            ":" +
            " [ " +
            (dayjs(dataSource.pasifTarihi).isValid() ? dayjs(dataSource.pasifTarihi).format("DD.MM.YYYY") : dataSource.pasifTarihi) +
            " ] "
          }
          type="warning"
          showIcon
        />
      ); // 3) record.arsiv false, record.aktif false => sarı passif
    }
  }, [dataSource]);

  // Function to handle refresh after status changes
  const refreshVehicleStatus = () => {
    if (selectedId) {
      setLoading(true);
      GetVehicleByIdService(selectedId)
        .then((res) => {
          setDataSource(res.data);
          setData({
            ...data,
            aktif: res?.data.aktif,
            lokasyon: res.data.lokasyon,
            guncelKm: res?.data.guncelKm,
          });
          onSuccess?.();
        })
        .finally(() => {
          setLoading(false);
          setPopoverVisible(false);
        });
    }
  };

  const handlePopoverVisibleChange = (visible) => {
    setPopoverVisible(visible);
  };

  // Content for status popover
  const statusPopoverContent = (
    <div className="status-action-menu">
      {!dataSource.arsiv && <Arsivle selectedRows={selectedRows1} refreshTableData={refreshVehicleStatus} hidePopover={() => setPopoverVisible(false)} />}
      {dataSource.arsiv && <ArsivdenCikar selectedRows={selectedRows1} refreshTableData={refreshVehicleStatus} hidePopover={() => setPopoverVisible(false)} />}
      {!dataSource.aktif && !dataSource.arsiv && <AktifYap selectedRows={selectedRows1} refreshTableData={refreshVehicleStatus} hidePopover={() => setPopoverVisible(false)} />}
      {dataSource.aktif && !dataSource.arsiv && <PasifeAl selectedRows={selectedRows1} refreshTableData={refreshVehicleStatus} hidePopover={() => setPopoverVisible(false)} />}
    </div>
  );

  const handleDurumTarihceModal = () => {
    setDurumTarihceModal(true);
  };

  // Plaka benzersizlik kontrolü: kayıtlıysa kırmızı, boştaysa yeşil kenarlık; değişmediyse kartın kendi kenarlığı
  let plakaStyle;
  if (isValid === "error") {
    plakaStyle = { borderColor: "#dc3545" };
  } else if (isValid === "success") {
    plakaStyle = { borderColor: "#23b545" };
  }

  return (
    <Modal
      title={null}
      closable={false}
      open={isOpen}
      onCancel={handleCancel}
      footer={null}
      width="90%"
      style={{ top: 20, maxWidth: 1400 }}
      styles={KART_PENCERESI_STILLERI}
      maskClosable={false}
      destroyOnClose
    >
      <FormProvider {...methods}>
        <KartSayfasi>
          <KartBasligi>
            <KartBaslikMetni>{t("aracDetayBilgileri")}</KartBaslikMetni>
            <BaslikButonlari>
              <BaslikButonu $ton="mor" icon={<LuQrCode />} onClick={() => setIsQrModalOpen(true)}>
                {t("qrKod")}
              </BaslikButonu>
              <BaslikButonu $ton="lacivert" icon={<LuRefreshCw />} onClick={onSubmit} disabled={isValid === "error"} loading={loading}>
                {t("guncelle")}
              </BaslikButonu>
              <BaslikButonu $ton="koyu" icon={<LuX />} onClick={handleCancel}>
                {t("kapat")}
              </BaslikButonu>
            </BaslikButonlari>
          </KartBasligi>

          {durumNeden}

          <UstKart>
            <UstKartIzgarasi>
              <FotografSutunu>
                <FotografKutusu>
                  <ProfilePhoto setImages={setProfile} urls={urls} imageUrls={imageUrls} loadingImages={loadingImages} />
                </FotografKutusu>
                <AracDurumSeridi
                  arac={dataSource}
                  lokasyon={watch("lokasyon")}
                  guncelKm={data.guncelKm}
                  onDurumClick={handleDurumTarihceModal}
                  onLokasyonClick={handleLokasyonPlusClick}
                  onKmClick={() => setKmHistryModal(true)}
                />
              </FotografSutunu>

              <AlanGrubu sutun={3}>
                <FormAlani label={t("plaka")} required={isRequired("plaka")}>
                  <TextInput name="plaka" required={isRequired("plaka")} style={plakaStyle} />
                </FormAlani>
                <FormAlani label={t("aracTip")} required={isRequired("aracTip")}>
                  <KodIDSelectbox name1="aracTip" kodID={100} isRequired={isRequired("aracTip")} />
                </FormAlani>
                <FormAlani
                  label={t("guncelKm")}
                  required={isRequired("guncelKm")}
                  extra={guncelKmTarih ? <AlanEki>[{dayjs(guncelKmTarih).format("DD.MM.YYYY")}]</AlanEki> : null}
                >
                  <YanButonluInput
                    name="guncelKm"
                    required={isRequired("guncelKm")}
                    buttonIcon={<LuEllipsis />}
                    buttonLabel={t("kilometreGuncellemeGecmisi")}
                    onButtonClick={() => setKmHistryModal(true)}
                  />
                </FormAlani>
                <FormAlani label={t("lokasyon")} required={isRequired("lokasyon")}>
                  <SurucuInput name="lokasyon" readonly={true} required={isRequired("lokasyon")} onPlusClick={handleLokasyonPlusClick} />
                </FormAlani>
                <FormAlani label={t("marka")} required={isRequired("marka")}>
                  <Marka required={isRequired("marka")} />
                </FormAlani>
                <FormAlani label={t("model")} required={isRequired("model")}>
                  <Model required={isRequired("model")} />
                </FormAlani>
                <FormAlani label={t("surucu")} required={isRequired("surucu")}>
                  <SurucuInput name="surucu" readonly={true} required={isRequired("surucu")} onPlusClick={handlePlusClick} />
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
            <Tabs
              activeKey={activeKey}
              onChange={setActiveKey}
              items={items}
              tabBarExtraContent={{
                right: <DetailInfo id={String(selectedId)} plaka={initialPlaka} refreshVehicleData={refreshVehicleData} selectedRowsData={selectedRows1} />,
              }}
            />
          </ConfigProvider>
        </KartSayfasi>

        <AddLokasyon
          isModalOpen={isLokasyonModalOpen}
          setIsModalOpen={setIsLokasyonModalOpen}
          setStatus={setStatus}
          lokasyon={watch("lokasyon")}
          lokasyonId={watch("lokasyonId")}
          guncelKm={guncelKm}
          onYeniLokasyonUpdated={handleLokasyonUpdated}
        />
        <AddSurucu
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          setStatus={setStatus}
          surucu={surucuValue}
          surucuId={surucuIdValue}
          guncelKm={guncelKm}
          onSurucuTeslimUpdated={handleSurucuTeslimUpdated}
        />
      </FormProvider>

      <Modal
        title={`${t("kilometreGuncellemeGecmisi")}: ${dataSource?.plaka}`}
        open={kmHistryModal}
        onCancel={() => setKmHistryModal(false)}
        maskClosable={false}
        footer={footer}
        width={1200}
      >
        <KmLog selectedRowsData={selectedRows1} setDataStatus={setDataStatus} />
      </Modal>

      <Modal title={t("durumTarihcesi")} open={durumTarihceModal} onCancel={() => setDurumTarihceModal(false)} footer={null} width={1200}>
        <DurumTarihcesi selectedId={selectedId} durumTarihceModal={durumTarihceModal} />
      </Modal>

      <QRCodeGenerator visible={isQrModalOpen} onClose={() => setIsQrModalOpen(false)} value={qrCodeValue} fileName={qrFileName} title={t("aracQrKodu")} showValue={false} />
    </Modal>
  );
};

DetailUpdate.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  selectedId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  onSuccess: PropTypes.func,
  onPlakaChange: PropTypes.func,
};

export default DetailUpdate;
