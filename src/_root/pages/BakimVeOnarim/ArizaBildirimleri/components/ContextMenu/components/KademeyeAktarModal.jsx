import React, { useState } from "react";
import PropTypes from "prop-types";
import { FormProvider, useForm } from "react-hook-form";
import { Button, Modal, message } from "antd";
import { t } from "i18next";
import { ToServiceItemService } from "../../../../../../../api/services/talep/services";
import useTekGonderim from "../../../../../../../hooks/useTekGonderim";
import { showApiHataMesaji, showApiSonucMesaji } from "../../../../../../../utils/apiMesajlari";
import KademeSelectbox from "../../../../../../components/KademeSelectbox";
import FormField from "../../../../../KademeYonetimi/KademeTanimlari/components/FormField";
import ServisTanim from "../../../../../sistem-tanimlari/servis-tanim/ServisTanim";

const getDefaultValues = () => ({ kademe: null, kademeID: null });

// Servise Aktar ile aynı uç nokta; isIsEmri ve kademeId, kaydın servis yerine kademe iş emri olarak açılmasını sağlar
const buildAktarimBody = ({ satirlar, bakimId, kademeId }) =>
  satirlar.map((satir) => ({
    bakimId,
    aracId: satir.aracId,
    sikayetler: satir.aciklama || "",
    talepId: satir.siraNo,
    talepNo: satir.talepNo,
    lokasyonId: satir.lokasyonId,
    surucuId: satir.talepEdenId,
    tarih: satir.tarih,
    talepEdilenNesne: `${satir.plaka} -> servisKayidi`,
    talepDurum: satir.talepDurum || "",
    isDriver: satir.isDriver,
    km: satir.km || 0,
    isIsEmri: true,
    kademeId,
  }));

// Seçili arıza bildirimlerini kademe iş emrine aktarır. Kademe ve servis tanımı zorunludur; seçimler tüm kayıtlara uygulanır.
// Aktarım başarılıysa onAktarildi, tek kayıt aktarıldığında açılan iş emrinin id'siyle (yoksa null) çağrılır.
const KademeyeAktarModal = ({ open, selectedRows, onClose, onAktarildi }) => {
  // Gönderim sürerken ikinci istek gönderilmez (çift tıklamada aynı kayıt tekrarlanmasın)
  const { gonderiliyor, gonder, kilidiAc } = useTekGonderim();
  const [servis, setServis] = useState(null);

  const methods = useForm({ defaultValues: getDefaultValues() });
  const { handleSubmit, reset } = methods;

  const closeModal = () => {
    kilidiAc();
    setServis(null);
    reset(getDefaultValues());
    onClose();
  };

  const aktar = async (values, gecerliMi) => {
    if (!servis) {
      message.warning(t("servisTanimiSeciniz"));
      return;
    }

    try {
      const response = await ToServiceItemService(buildAktarimBody({ satirlar: selectedRows, bakimId: servis.bakimId, kademeId: values.kademeID }));
      if (!showApiSonucMesaji(response)) return;

      if (gecerliMi()) closeModal();
      onAktarildi(selectedRows.length === 1 ? response.data.data || null : null);
    } catch (error) {
      showApiHataMesaji(error);
    }
  };

  const onSubmit = () => gonder((gecerliMi) => handleSubmit((values) => aktar(values, gecerliMi))());

  const footer = [
    <Button key="back" className="btn btn-min cancel-btn" onClick={closeModal}>
      {t("iptal")}
    </Button>,
    <Button key="submit" className="btn btn-min primary-btn" onClick={onSubmit} loading={gonderiliyor}>
      {t("kademeyeAktar")}
    </Button>,
  ];

  return (
    <Modal
      title={t("kademeyeAktar")}
      open={open}
      onCancel={closeModal}
      maskClosable={false}
      footer={footer}
      width={1200}
      centered
      destroyOnClose
      // Servis tanımı tablosu ekran yüksekliğine göre büyür; gövde kendi içinde kayar ki düğmeler ekranda kalsın
      styles={{ body: { maxHeight: "calc(100vh - 180px)", overflowY: "auto" } }}
    >
      <FormProvider {...methods}>
        <div className="grid" style={{ rowGap: "16px", columnGap: "16px", marginBottom: "16px" }}>
          <FormField span={6} label={t("kademe")} required>
            <KademeSelectbox name1="kademe" isRequired placeholder={t("kademeSeciniz")} />
          </FormField>
          <FormField span={6} label={t("servisTanimi")} required>
            <span style={{ lineHeight: "32px" }}>{servis ? [servis.bakimKodu, servis.tanim].filter(Boolean).join(" · ") : t("servisTanimiSeciniz")}</span>
          </FormField>
        </div>
      </FormProvider>
      <ServisTanim isModalMode onSelect={setServis} />
    </Modal>
  );
};

KademeyeAktarModal.propTypes = {
  open: PropTypes.bool,
  selectedRows: PropTypes.arrayOf(PropTypes.object).isRequired,
  onClose: PropTypes.func.isRequired,
  onAktarildi: PropTypes.func.isRequired,
};

export default KademeyeAktarModal;
