import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Button, Modal, Spin } from "antd";
import { SaveOutlined } from "@ant-design/icons";
import { t } from "i18next";
import TextInput from "../../../../../components/form/inputs/TextInput";
import Textarea from "../../../../../components/form/inputs/Textarea";
import ModalInput from "../../../../../components/form/inputs/ModalInput";
import SelectInput from "../../../../../components/form/selects/SelectInput";
import SwitchInput from "../../../../../components/form/checkbox/SwitchInput";
import LokasyonTablo from "../../../../../components/form/LokasyonTable";
import FormField from "../../../KademeTanimlari/components/FormField";
import { hintStyle } from "../../../KademeTanimlari/components/uiStyles";
import { AddFormTemplateItemService, GetFormTemplateItemByIdService, UpdateFormTemplateItemService } from "../../../../../../api/services/aracKontrol/formTemplateServices";
import { showApiBasariMesaji, showApiHataMesaji } from "../../../../../../utils/apiMesajlari";
import { isBasariliYanit } from "../../apiYardimcilari";
import { SABLON_MODAL_MODU, getKontrolYonuOptions, getVarlikTipiOptions } from "../constants";
import { buildSablonBody, getDefaultSablonValues, getKopyaSablonFormValues, getSablonFormValues } from "../formHelpers";
import KontrolMaddeleri from "./KontrolMaddeleri";

const BASLIK_ANAHTARLARI = {
  [SABLON_MODAL_MODU.EKLE]: "yeniSablon",
  [SABLON_MODAL_MODU.DUZENLE]: "sablonDuzenle",
  [SABLON_MODAL_MODU.KOPYALA]: "sablonuKopyala",
};

// Şablon ekleme, düzenleme ve kopyalama. Düzenleme ve kopyalamada form önce detaydan okunur;
// kopya yeni bir şablon olarak eklenir.
const SablonModal = ({ open, mod, sablonId, onClose, onSaved }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [silinenMaddeIds, setSilinenMaddeIds] = useState([]);
  const [lokasyonModalOpen, setLokasyonModalOpen] = useState(false);

  const methods = useForm({ defaultValues: getDefaultSablonValues() });
  const { control, handleSubmit, reset, setValue } = methods;
  const formId = Number(useWatch({ control, name: "siraNo" })) || 0;
  const sablonAdi = useWatch({ control, name: "sablonAdi" });

  useEffect(() => {
    if (!open) return undefined;

    setSilinenMaddeIds([]);
    if (mod === SABLON_MODAL_MODU.EKLE || !sablonId) {
      reset(getDefaultSablonValues());
      return undefined;
    }

    let ignore = false;
    setLoading(true);
    GetFormTemplateItemByIdService(sablonId)
      .then((res) => {
        if (ignore) return;
        if (!res?.data?.siraNo) {
          showApiHataMesaji(res);
          return;
        }
        reset(mod === SABLON_MODAL_MODU.KOPYALA ? getKopyaSablonFormValues(res.data) : getSablonFormValues(res.data));
      })
      .catch((error) => {
        if (!ignore) showApiHataMesaji(error);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [open, mod, sablonId, reset]);

  const closeModal = () => {
    reset(getDefaultSablonValues());
    setSilinenMaddeIds([]);
    onClose();
  };

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      const body = buildSablonBody(values, silinenMaddeIds);
      const response = body.siraNo > 0 ? await UpdateFormTemplateItemService(body) : await AddFormTemplateItemService(body);

      if (!isBasariliYanit(response)) {
        showApiHataMesaji(response);
        return;
      }

      showApiBasariMesaji(response);
      closeModal();
      onSaved();
    } catch (error) {
      showApiHataMesaji(error);
    } finally {
      setSaving(false);
    }
  });

  const title = (
    <div className="flex flex-col">
      <span>{t(BASLIK_ANAHTARLARI[mod] || "yeniSablon")}</span>
      <span style={{ ...hintStyle, fontWeight: 400 }}>{mod === SABLON_MODAL_MODU.DUZENLE && sablonAdi ? sablonAdi : t("sablonModalAciklama")}</span>
    </div>
  );

  const footer = [
    <Button key="back" className="btn btn-min cancel-btn" onClick={closeModal}>
      {t("vazgec")}
    </Button>,
    <Button key="submit" className="btn btn-min primary-btn" icon={<SaveOutlined />} onClick={onSubmit} loading={saving} disabled={loading}>
      {t("sablonuKaydet")}
    </Button>,
  ];

  return (
    <Modal
      title={title}
      open={open}
      onCancel={closeModal}
      maskClosable={false}
      footer={footer}
      width={1100}
      destroyOnClose
      styles={{ body: { maxHeight: "calc(100vh - 260px)", overflowY: "auto", overflowX: "hidden" } }}
    >
      <FormProvider {...methods}>
        <Spin spinning={loading}>
          <form className="flex flex-col" style={{ gap: "20px" }}>
            <div className="grid" style={{ rowGap: "16px", columnGap: "16px" }}>
              <FormField span={6} label={t("sablonAdi")} required>
                <TextInput name="sablonAdi" required />
              </FormField>
              <FormField span={6} label={t("kontrolYonu")} required>
                <SelectInput name="kontrolYonu" options={getKontrolYonuOptions()} required placeholder={t("seciniz")} />
              </FormField>
              <FormField span={6} label={t("varlikTipi")}>
                <SelectInput name="varlikTipi" options={getVarlikTipiOptions()} placeholder={t("seciniz")} />
              </FormField>
              <FormField span={6} label={t("kontrolNoktasi")}>
                <ModalInput
                  name="lokasyon"
                  readonly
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
              <FormField span={6} label={t("durum")}>
                <SwitchInput name="durum" checkedLabel={t("aktif")} uncheckedLabel={t("pasif")} />
              </FormField>
              <FormField span={12} label={t("aciklama")}>
                <Textarea name="aciklama" rows={2} />
              </FormField>
            </div>

            <KontrolMaddeleri formId={formId} onMaddeSilindi={(id) => setSilinenMaddeIds((prev) => (prev.includes(id) ? prev : [...prev, id]))} />
          </form>
        </Spin>
      </FormProvider>
    </Modal>
  );
};

SablonModal.propTypes = {
  open: PropTypes.bool.isRequired,
  mod: PropTypes.oneOf(Object.values(SABLON_MODAL_MODU)),
  sablonId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func.isRequired,
};

export default SablonModal;
