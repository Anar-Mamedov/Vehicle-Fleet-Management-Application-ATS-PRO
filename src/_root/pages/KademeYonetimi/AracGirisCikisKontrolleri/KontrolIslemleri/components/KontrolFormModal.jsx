import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Button, Empty, Modal, Progress, Spin } from "antd";
import { CheckSquareOutlined, SaveOutlined } from "@ant-design/icons";
import { t } from "i18next";
import DorseMultiSelectbox from "../../../../../components/DorseMultiSelectbox";
import PlakaSelectbox from "../../../../../components/PlakaSelectbox";
import SurucuSelectbox from "../../../../../components/SurucuSelectbox";
import NumberInput from "../../../../../components/form/inputs/NumberInput";
import ModalInput from "../../../../../components/form/inputs/ModalInput";
import ReadonlyInput from "../../../../../components/form/inputs/ReadonlyInput";
import Textarea from "../../../../../components/form/inputs/Textarea";
import LokasyonTablo from "../../../../../components/form/LokasyonTable";
import FormField from "../../../KademeTanimlari/components/FormField";
import { cardStyle, hintStyle, sectionTitleStyle } from "../../../KademeTanimlari/components/uiStyles";
import { formatNumberWithLocale } from "../../../../../../hooks/FormattedNumber";
import { GetFormTemplateItemByIdService } from "../../../../../../api/services/aracKontrol/formTemplateServices";
import { AddRecordItemService, GetRecordItemByIdService, UpdateRecordItemService } from "../../../../../../api/services/aracKontrol/checkRecordServices";
import { showApiHataMesaji, showApiSonucMesaji } from "../../../../../../utils/apiMesajlari";
import { KAYIT_DURUM } from "../../kontrolKaydi";
import { buildKontrolBody, getAracSecimDegerleri, getCevaplananMaddeSayisi, getKayitKontrolValues, getKontrolEksikleri, getSablonMaddeleri, getYeniKontrolValues } from "../formHelpers";
import KontrolMaddesiSatiri from "./KontrolMaddesiSatiri";

const BOS_DEGERLER = { sonuclar: [] };

const getDetay = async (service, id) => {
  const response = await service(id);
  if (!response?.data?.siraNo) throw response;
  return response.data;
};

// Yeni kontrol (sablonId) ya da taslağa devam (kayitId). Taslak durum 4 ile kaydedilir; tamamlamada durum 1 gider ve
// nihai uygun/uygunsuz durumunu backend hesaplar. Taslak güncellenmeden hemen önce detay yeniden okunur.
const KontrolFormModal = ({ open, sablonId, kayitId, onClose, onSaved }) => {
  const [loading, setLoading] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(null);
  const [sablon, setSablon] = useState(null);
  const [lokasyonModalOpen, setLokasyonModalOpen] = useState(false);

  const methods = useForm({ defaultValues: BOS_DEGERLER });
  const { control, getValues, handleSubmit, reset, setValue, trigger } = methods;
  const values = useWatch({ control });

  useEffect(() => {
    if (!open) return undefined;

    let ignore = false;
    setLoading(true);

    const yukle = async () => {
      try {
        if (kayitId) {
          const kayit = await getDetay(GetRecordItemByIdService, kayitId);
          const kayitSablonu = await getDetay(GetFormTemplateItemByIdService, kayit.formId);
          if (ignore) return;
          setSablon(kayitSablonu);
          reset(getKayitKontrolValues(kayit, kayitSablonu));
        } else {
          const yeniSablon = await getDetay(GetFormTemplateItemByIdService, sablonId);
          if (ignore) return;
          setSablon(yeniSablon);
          reset(getYeniKontrolValues(yeniSablon));
        }
      } catch (error) {
        if (!ignore) showApiHataMesaji(error);
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    yukle();

    return () => {
      ignore = true;
    };
  }, [open, sablonId, kayitId, reset]);

  const closeModal = () => {
    reset(BOS_DEGERLER);
    setSablon(null);
    onClose();
  };

  const kaydet = async (formValues, durum) => {
    setKaydediliyor(durum);
    try {
      // Güncellemeden önce detay alınır: sonuçların siraNo'su ve geçiş kararı kaydın güncel halinden okunur
      const kayit = kayitId ? await getDetay(GetRecordItemByIdService, kayitId) : null;
      const body = buildKontrolBody({ values: formValues, sablon, kayit, durum });
      const response = kayit ? await UpdateRecordItemService(body) : await AddRecordItemService(body);

      if (!showApiSonucMesaji(response)) return;
      closeModal();
      // Tamamlanan kontrol taslak listesinden çıkar
      onSaved({ yeniKayit: !kayit, kayitCikti: durum !== KAYIT_DURUM.TASLAK });
    } catch (error) {
      showApiHataMesaji(error);
    } finally {
      setKaydediliyor(null);
    }
  };

  // Taslakta yalnızca plaka zorunludur; diğer alanlar sonradan tamamlanabilir
  const handleTaslakKaydet = async () => {
    const plakaGecerli = await trigger("plaka");
    if (!plakaGecerli) return;
    kaydet(getValues(), KAYIT_DURUM.TASLAK);
  };

  const handleTamamla = handleSubmit((formValues) => kaydet(formValues, KAYIT_DURUM.UYGUN));

  const maddeler = getSablonMaddeleri(sablon);
  const cevaplanan = getCevaplananMaddeSayisi(values, sablon);
  const eksikSayisi = sablon ? getKontrolEksikleri(values, sablon) : 0;
  const yuzde = maddeler.length > 0 ? Math.round((cevaplanan / maddeler.length) * 100) : 0;

  const title = (
    <div className="flex flex-col">
      <span>{kayitId ? t("kontroleDevamEt") : t("yeniKontrol")}</span>
      <span style={{ ...hintStyle, fontWeight: 400 }}>{sablon?.sablonAdi || ""}</span>
    </div>
  );

  const footer = (
    <div className="flex" style={{ flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
      <div className="flex" style={{ gap: "8px" }}>
        <Button className="btn btn-min cancel-btn" onClick={closeModal}>
          {t("iptal")}
        </Button>
        <Button icon={<SaveOutlined />} onClick={handleTaslakKaydet} loading={kaydediliyor === KAYIT_DURUM.TASLAK} disabled={loading || !sablon || kaydediliyor !== null}>
          {t("taslakKaydet")}
        </Button>
      </div>
      <div className="flex" style={{ gap: "12px", alignItems: "center" }}>
        {eksikSayisi > 0 && <span style={{ ...hintStyle, color: "#d97706" }}>{t("zorunluAlanBekliyor", { sayi: formatNumberWithLocale(eksikSayisi) })}</span>}
        <Button
          className="btn btn-min primary-btn"
          icon={<CheckSquareOutlined />}
          onClick={handleTamamla}
          loading={kaydediliyor === KAYIT_DURUM.UYGUN}
          disabled={loading || !sablon || eksikSayisi > 0 || kaydediliyor !== null}
        >
          {t("kontroluTamamla")}
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      title={title}
      open={open}
      onCancel={closeModal}
      maskClosable={false}
      footer={footer}
      width={1200}
      destroyOnClose
      styles={{ body: { maxHeight: "calc(100vh - 260px)", overflowY: "auto", overflowX: "hidden" } }}
    >
      <FormProvider {...methods}>
        <Spin spinning={loading}>
          <form className="flex flex-col" style={{ gap: "16px" }}>
            <div style={cardStyle}>
              <span style={sectionTitleStyle}>{t("aracVeKontrolBilgileri")}</span>
              <div className="grid" style={{ rowGap: "16px", columnGap: "16px" }}>
                <FormField span={4} label={t("plaka")} required>
                  <PlakaSelectbox
                    name1="plaka"
                    isRequired
                    onChange={(_, option) => {
                      const { surucu, surucuID, dorse, dorseID, km, lokasyon, lokasyonId } = getAracSecimDegerleri(option?.data, sablon);
                      setValue("surucu", surucu);
                      setValue("surucuID", surucuID);
                      setValue("dorse", dorse);
                      setValue("dorseID", dorseID);
                      setValue("km", km);
                      setValue("lokasyon", lokasyon);
                      setValue("lokasyonId", lokasyonId);
                    }}
                  />
                </FormField>
                <FormField span={4} label={t("surucu")} required>
                  <SurucuSelectbox name1="surucu" isRequired />
                </FormField>
                <FormField span={4} label={t("dorseBagliVarlik")}>
                  <DorseMultiSelectbox name1="dorse" />
                </FormField>
                <FormField span={4} label={t("guncelKm")} required>
                  <NumberInput name="km" min={0} required />
                </FormField>
                <FormField span={4} label={t("lokasyonKontrolNoktasi")} required>
                  <ModalInput
                    name="lokasyon"
                    readonly
                    required
                    placeholder={t("lokasyonSec")}
                    onPlusClick={() => setLokasyonModalOpen(true)}
                    onMinusClick={() => {
                      setValue("lokasyon", null);
                      setValue("lokasyonId", null);
                    }}
                  />
                  <LokasyonTablo
                    isModalVisible={lokasyonModalOpen}
                    setIsModalVisible={setLokasyonModalOpen}
                    onSubmit={(selectedData) => {
                      setValue("lokasyon", selectedData.location);
                      setValue("lokasyonId", selectedData.key);
                    }}
                  />
                </FormField>
                <FormField span={4} label={t("kontrolTuru")}>
                  <ReadonlyInput name="kontrolTuru" checked />
                </FormField>
                {/* Kontrol eden, kaydı ekleyen kullanıcıdır (backend token'dan alır); isim kayıt oluştuktan sonra gelir */}
                {values.islemYapanIsim && (
                  <FormField span={4} label={t("kontrolEden")}>
                    <ReadonlyInput name="islemYapanIsim" checked />
                  </FormField>
                )}
                <FormField span={4} label={t("kontrolTarihiVeSaati")}>
                  <ReadonlyInput name="tarihMetni" checked />
                </FormField>
              </div>
            </div>

            <div className="flex flex-col" style={{ gap: "4px" }}>
              <div className="flex" style={{ justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "13px" }}>{t("maddeTamamlandi", { cevaplanan: formatNumberWithLocale(cevaplanan), toplam: formatNumberWithLocale(maddeler.length) })}</span>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "#722ed1" }}>%{formatNumberWithLocale(yuzde)}</span>
              </div>
              <Progress percent={yuzde} showInfo={false} size="small" strokeColor="#722ed1" />
            </div>

            <div style={{ ...cardStyle, padding: 0 }}>
              {maddeler.length === 0 ? (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("kontrolMaddesiYok")} />
              ) : (
                maddeler.map((madde, index) => <KontrolMaddesiSatiri key={madde.siraNo || index} madde={madde} index={index} />)
              )}
            </div>

            <FormField span={12} label={t("kontrolNotu")}>
              <Textarea name="aciklama" rows={3} />
            </FormField>
          </form>
        </Spin>
      </FormProvider>
    </Modal>
  );
};

KontrolFormModal.propTypes = {
  open: PropTypes.bool.isRequired,
  sablonId: PropTypes.number,
  kayitId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};

export default KontrolFormModal;
