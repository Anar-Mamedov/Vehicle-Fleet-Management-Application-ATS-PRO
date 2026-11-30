import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Button, Input, Spin } from "antd";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../hooks/FormattedNumber";
import { includesSearchText } from "../../../../../utils/searchUtils";
import SelectInput from "../../../../components/form/selects/SelectInput";
import { GetFormTemplateItemByIdService, GetFormTemplateListService, UpdateFormTemplateItemService } from "../../../../../api/services/aracKontrol/formTemplateServices";
import { TakipKartIzgarasi } from "../../components/TakipKarti";
import { showApiBasariMesaji, showApiHataMesaji } from "../../../../../utils/apiMesajlari";
import { isBasariliYanit } from "../apiYardimcilari";
import { SABLON_DURUM_FILTRESI, SABLON_MODAL_MODU, YENI_KONTROL_SABLON_STATE, getSablonDurumFiltreOptions, getVarlikTipiOptions } from "./constants";
import { buildSablonBody, getSablonFormValues } from "./formHelpers";
import SablonKarti from "./components/SablonKarti";
import SablonModal from "./components/SablonModal";

const KAPALI_MODAL = { open: false, mod: SABLON_MODAL_MODU.EKLE, sablonId: null };

const DEFAULT_FILTER_VALUES = {
  varlikTipiFiltre: null,
  durumFiltre: null,
};

// Form şablonları kart görünümünde listelenir. Liste servisinde arama ve sayfalama olmadığı için (en fazla ~10 form)
// arama, varlık tipi ve durum süzmesi ekranda yapılır.
const FormSablonlari = () => {
  const navigate = useNavigate();
  const [sablonlar, setSablonlar] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [modal, setModal] = useState(KAPALI_MODAL);
  const [durumDegisenSablonId, setDurumDegisenSablonId] = useState(null);

  const methods = useForm({ defaultValues: DEFAULT_FILTER_VALUES });
  const varlikTipiFiltre = useWatch({ control: methods.control, name: "varlikTipiFiltre" });
  const durumFiltre = useWatch({ control: methods.control, name: "durumFiltre" });

  const fetchSablonlar = useCallback(async () => {
    setLoading(true);
    try {
      const response = await GetFormTemplateListService();
      if (!Array.isArray(response?.data)) {
        showApiHataMesaji(response);
        return;
      }
      setSablonlar(response.data);
    } catch (error) {
      showApiHataMesaji(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSablonlar();
  }, [fetchSablonlar]);

  const gorunenSablonlar = useMemo(
    () =>
      sablonlar.filter((sablon) => {
        if (searchTerm && !includesSearchText(sablon.sablonAdi, searchTerm) && !includesSearchText(sablon.aciklama, searchTerm)) return false;
        if (varlikTipiFiltre && sablon.varlikTipi !== varlikTipiFiltre) return false;
        if (durumFiltre === SABLON_DURUM_FILTRESI.AKTIF && !sablon.durum) return false;
        if (durumFiltre === SABLON_DURUM_FILTRESI.PASIF && sablon.durum) return false;
        return true;
      }),
    [sablonlar, searchTerm, varlikTipiFiltre, durumFiltre]
  );

  // Durum değişikliği güncelleme servisiyle yapılır: detay okunur, maddeler olduğu gibi, yalnızca durum değişmiş gönderilir
  const handleDurumDegistir = async (sablon) => {
    setDurumDegisenSablonId(sablon.siraNo);
    try {
      const detay = await GetFormTemplateItemByIdService(sablon.siraNo);
      if (!detay?.data?.siraNo) {
        showApiHataMesaji(detay);
        return;
      }

      const values = getSablonFormValues(detay.data);
      const response = await UpdateFormTemplateItemService(buildSablonBody({ ...values, durum: !values.durum }));
      if (!isBasariliYanit(response)) {
        showApiHataMesaji(response);
        return;
      }

      showApiBasariMesaji(response);
      fetchSablonlar();
    } catch (error) {
      showApiHataMesaji(error);
    } finally {
      setDurumDegisenSablonId(null);
    }
  };

  const handleKontrolBaslat = (sablon) => {
    navigate("/kontrol-islemleri", { state: { [YENI_KONTROL_SABLON_STATE]: sablon.siraNo } });
  };

  return (
    <>
      <FormProvider {...methods}>
        <div
          style={{
            backgroundColor: "white",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "15px",
            gap: "10px",
            padding: "15px",
            borderRadius: "8px",
          }}
        >
          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <Input
              style={{ width: "300px" }}
              type="text"
              placeholder={t("sablonAramaPlaceholder")}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              suffix={<SearchOutlined style={{ color: "#0091ff" }} />}
            />
            <div style={{ width: "170px" }}>
              <SelectInput name="varlikTipiFiltre" options={getVarlikTipiOptions()} placeholder={t("tumKategoriler")} />
            </div>
            <div style={{ width: "150px" }}>
              <SelectInput name="durumFiltre" options={getSablonDurumFiltreOptions()} placeholder={t("tumDurumlar")} />
            </div>
          </div>
          <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
            <span style={{ color: "#8c8c8c" }}>{t("sablonSayisi", { sayi: formatNumberWithLocale(gorunenSablonlar.length) })}</span>
            <Button className="btn primary-btn" onClick={() => setModal({ open: true, mod: SABLON_MODAL_MODU.EKLE, sablonId: null })}>
              <PlusOutlined /> {t("yeniSablonOlustur")}
            </Button>
          </div>
        </div>
      </FormProvider>

      <div style={{ backgroundColor: "white", padding: "10px", height: "calc(100vh - 200px)", borderRadius: "8px", overflow: "auto" }}>
        <Spin spinning={loading}>
          <TakipKartIzgarasi bos={!loading && gorunenSablonlar.length === 0}>
            {gorunenSablonlar.map((sablon) => (
              <SablonKarti
                key={sablon.siraNo}
                sablon={sablon}
                durumDegisiyor={durumDegisenSablonId === sablon.siraNo}
                onDuzenle={(kayit) => setModal({ open: true, mod: SABLON_MODAL_MODU.DUZENLE, sablonId: kayit.siraNo })}
                onKopyala={(kayit) => setModal({ open: true, mod: SABLON_MODAL_MODU.KOPYALA, sablonId: kayit.siraNo })}
                onKontrolBaslat={handleKontrolBaslat}
                onDurumDegistir={handleDurumDegistir}
              />
            ))}
          </TakipKartIzgarasi>
        </Spin>
      </div>

      <SablonModal open={modal.open} mod={modal.mod} sablonId={modal.sablonId} onClose={() => setModal(KAPALI_MODAL)} onSaved={fetchSablonlar} />
    </>
  );
};

export default FormSablonlari;
