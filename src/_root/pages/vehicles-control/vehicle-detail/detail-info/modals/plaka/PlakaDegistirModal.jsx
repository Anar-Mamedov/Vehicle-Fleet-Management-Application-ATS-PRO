import React from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { t } from "i18next";
import { Button, Modal } from "antd";
import { FormProvider, useForm } from "react-hook-form";
import { LuPencil, LuSave, LuX } from "react-icons/lu";
import styled from "styled-components";
import { CodeItemValidateService } from "../../../../../../../api/services/code/services";
import { ChangeVehiclePlateService } from "../../../../../../../api/services/vehicles/vehicles/services";
import useTekGonderim from "../../../../../../../hooks/useTekGonderim";
import { showApiHataMesaji, showApiSonucMesaji } from "../../../../../../../utils/apiMesajlari";
import { KOD_BENZERSIZLIK_GRUBU } from "../../../../../../../utils/kodBenzersizlikGruplari";
import DateInput from "../../../../../../components/form/date/DateInput";
import Textarea from "../../../../../../components/form/inputs/Textarea";
import TextInput from "../../../../../../components/form/inputs/TextInput";
import KodIDSelectbox from "../../../../../../components/KodIDSelectbox";
import AlanGrubu from "../../../../vehicles/components/AracKarti/AlanGrubu";
import FormAlani from "../../../../vehicles/components/AracKarti/FormAlani";
import KartBolumu from "../../../../vehicles/components/AracKarti/KartBolumu";
import { KART_PENCERESI_STILLERI, RENKLER } from "../../../../vehicles/components/AracKarti/aracKartiTemasi";
import { BaslikButonlari, BaslikButonu, BolumBaslikSol, BolumIkonu, KartBasligi, KartBaslikMetni, KartSayfasi } from "../../../../vehicles/components/AracKarti/AracKartiStilleri";
import { buildPlakaDegisimBody, PLAKA_DEGISIM_NEDENI_KOD_ID } from "./plakaGecmisi";

const AltBaslik = styled.p`
  margin: 0;
  font-size: 13px;
  color: ${RENKLER.slate500};
`;

const AlanSatirlari = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const IkincilButon = styled(Button)`
  &&& {
    height: 40px;
    border-radius: 8px;
  }

  &&&.ant-btn-icon-only {
    width: 40px;
  }
`;

// Aracın aktif plakasını değiştirir. Yeni plaka, değişiklik gönderilmeden önce kayıtlı plakalara karşı denetlenir.
// Pencere her açılışta yeniden oluşturulur (ebeveyn koşullu render eder); form bu yüzden ayrıca sıfırlanmaz.
const PlakaDegistirModal = ({ aracId, mevcutPlaka, onClose, onChanged }) => {
  const { gonderiliyor, gonder, kilidiAc } = useTekGonderim();
  const methods = useForm({
    defaultValues: {
      eskiPlaka: mevcutPlaka,
      yeniPlaka: null,
      degisimTarih: dayjs(),
      neden: null,
      nedenID: null,
      aciklama: null,
    },
  });
  const { handleSubmit, setError } = methods;

  const closeModal = () => {
    kilidiAc();
    onClose();
  };

  const showYeniPlakaHatasi = (mesaj) => setError("yeniPlaka", { type: "manual", message: mesaj }, { shouldFocus: true });

  const plakayiDegistir = async (values, gecerliMi) => {
    const yeniPlaka = values.yeniPlaka.trim();
    if (!yeniPlaka) {
      showYeniPlakaHatasi(t("alanBosBirakilamaz"));
      return;
    }

    try {
      const kontrol = await CodeItemValidateService({ tableName: KOD_BENZERSIZLIK_GRUBU.ARAC, code: yeniPlaka });
      // Pencere kontrol sürerken kapatıldıysa değişiklik gönderilmez
      if (!gecerliMi()) return;

      // Değişiklik yalnızca plakanın kayıtlı olmadığı kesinleşince (statusCode 200, status false) gönderilir
      const { statusCode, status } = kontrol.data;
      if (statusCode !== 200 || typeof status !== "boolean") {
        showApiHataMesaji(kontrol);
        return;
      }
      if (status) {
        showYeniPlakaHatasi(t("buPlakaKayitli"));
        return;
      }

      const response = await ChangeVehiclePlateService(buildPlakaDegisimBody({ ...values, aracId, eskiPlaka: mevcutPlaka, yeniPlaka }));
      if (!showApiSonucMesaji(response)) return;

      // Plaka değişti: kart ve geçmiş her durumda yenilenir, pencere istek sürerken kapatılmadıysa kapatılır
      if (gecerliMi()) closeModal();
      onChanged(yeniPlaka);
    } catch (error) {
      showApiHataMesaji(error);
    }
  };

  const onSubmit = (event) => {
    event.preventDefault();
    return gonder((gecerliMi) => handleSubmit((values) => plakayiDegistir(values, gecerliMi))(event));
  };

  return (
    <Modal title={null} closable={false} open onCancel={closeModal} footer={null} width={800} styles={KART_PENCERESI_STILLERI} maskClosable={false}>
      <FormProvider {...methods}>
        <form onSubmit={onSubmit}>
          <KartSayfasi>
            <KartBasligi>
              <BolumBaslikSol>
                <BolumIkonu aria-hidden="true">
                  <LuPencil />
                </BolumIkonu>
                <div>
                  <KartBaslikMetni>{t("plakaDegistir")}</KartBaslikMetni>
                  <AltBaslik>{t("plakaDegistirAciklama")}</AltBaslik>
                </div>
              </BolumBaslikSol>
              <BaslikButonlari>
                <IkincilButon onClick={closeModal}>{t("vazgec")}</IkincilButon>
                <BaslikButonu $ton="lacivert" icon={<LuSave />} htmlType="submit" loading={gonderiliyor}>
                  {t("kaydet")}
                </BaslikButonu>
                <IkincilButon icon={<LuX />} onClick={closeModal} aria-label={t("kapat")} title={t("kapat")} />
              </BaslikButonlari>
            </KartBasligi>

            <KartBolumu>
              <AlanSatirlari>
                <AlanGrubu sutun={1}>
                  <FormAlani label={t("mevcutAktifPlaka")}>
                    <TextInput name="eskiPlaka" checked />
                  </FormAlani>
                  <FormAlani label={t("yeniPlaka")} required>
                    <TextInput name="yeniPlaka" required />
                  </FormAlani>
                </AlanGrubu>
                <AlanGrubu sutun={2}>
                  <FormAlani label={t("degisimTarihi")}>
                    <DateInput name="degisimTarih" style={{ width: "100%" }} />
                  </FormAlani>
                  <FormAlani label={t("degisimNedeni")}>
                    <KodIDSelectbox name1="neden" kodID={PLAKA_DEGISIM_NEDENI_KOD_ID} placeholder={t("nedenSeciniz")} />
                  </FormAlani>
                </AlanGrubu>
                <AlanGrubu sutun={1}>
                  <FormAlani label={t("aciklama")}>
                    <Textarea name="aciklama" rows={3} />
                  </FormAlani>
                </AlanGrubu>
              </AlanSatirlari>
            </KartBolumu>
          </KartSayfasi>
        </form>
      </FormProvider>
    </Modal>
  );
};

PlakaDegistirModal.propTypes = {
  aracId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  mevcutPlaka: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  onChanged: PropTypes.func.isRequired,
};

export default PlakaDegistirModal;
