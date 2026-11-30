import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { Button, Empty, Modal, Spin, Tag, message } from "antd";
import { CheckOutlined, EditOutlined, StopOutlined } from "@ant-design/icons";
import { t } from "i18next";
import Textarea from "../../../../../components/form/inputs/Textarea";
import { hintStyle, labelStyle } from "../../../KademeTanimlari/components/uiStyles";
import { formatDateByLocale } from "../../../../../components/FormattedDate";
import { GetFormTemplateItemByIdService } from "../../../../../../api/services/aracKontrol/formTemplateServices";
import { GetRecordItemByIdService, UpdateRecordItemService } from "../../../../../../api/services/aracKontrol/checkRecordServices";
import { showApiBasariMesaji, showApiHataMesaji } from "../../../../../../utils/apiMesajlari";
import { isBasariliYanit } from "../../apiYardimcilari";
import { SONUC_DURUM, isUygunsuzlukDuzeltilebilir } from "../../kontrolKaydi";
import { buildUygunsuzlukGuncellemeBody } from "../../KontrolIslemleri/formHelpers";

// Uygunsuzluk aksiyonları için ayrı endpoint veya sonuç durumu yoktur; mevcut Update servisi ve sonuç değerleri kullanılır:
// düzeltme kaydı sonucun açıklamasını günceller (Uygun değil kalır), giderildi Uygun (1), geçersiz Uygulanmaz (3) yapar.
const AKSIYON = {
  DUZELTME: "duzeltme",
  GIDERILDI: "giderildi",
  GECERSIZ: "gecersiz",
};

const AKSIYON_TANIMLARI = {
  [AKSIYON.DUZELTME]: { baslikKey: "duzeltmeKaydiEkle", durum: SONUC_DURUM.UYGUN_DEGIL, icon: <EditOutlined /> },
  [AKSIYON.GIDERILDI]: { baslikKey: "giderildiOlarakIsaretle", durum: SONUC_DURUM.UYGUN, icon: <CheckOutlined /> },
  [AKSIYON.GECERSIZ]: { baslikKey: "gecersizOlarakIsaretle", durum: SONUC_DURUM.UYGULANMAZ, icon: <StopOutlined /> },
};

const kartStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  padding: "14px 0",
  borderBottom: "1px solid #f0f0f0",
};

const getDetay = async (service, id) => {
  const response = await service(id);
  if (!response?.data?.siraNo) throw response;
  return response.data;
};

// Geçiş kararı "İzin verilmedi" olan kaydın açık uygunsuzlukları ve düzeltme/giderildi/geçersiz işlemleri.
// Her işlemden önce kaydın detayı yeniden okunur; geçiş kararı true olmuş kayıt güncellenmez.
const UygunsuzluklarModal = ({ open, kayitId, onClose, onDegisti }) => {
  const [loading, setLoading] = useState(false);
  const [kayit, setKayit] = useState(null);
  const [sablon, setSablon] = useState(null);
  const [aksiyon, setAksiyon] = useState(null);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [notHatasi, setNotHatasi] = useState(false);

  const methods = useForm({ defaultValues: { not: null } });
  const not = useWatch({ control: methods.control, name: "not" });

  const yukle = useCallback(async () => {
    setLoading(true);
    try {
      const guncelKayit = await getDetay(GetRecordItemByIdService, kayitId);
      const kayitSablonu = await getDetay(GetFormTemplateItemByIdService, guncelKayit.formId).catch(() => null);
      setKayit(guncelKayit);
      setSablon(kayitSablonu);
    } catch (error) {
      showApiHataMesaji(error);
    } finally {
      setLoading(false);
    }
  }, [kayitId]);

  useEffect(() => {
    if (open && kayitId) yukle();
  }, [open, kayitId, yukle]);

  const closeModal = () => {
    setKayit(null);
    setSablon(null);
    setAksiyon(null);
    onClose();
  };

  const openAksiyon = (sonuc, tur) => {
    methods.reset({ not: null });
    setNotHatasi(false);
    setAksiyon({ sonuc, tur });
  };

  const handleAksiyonKaydet = async () => {
    const aciklama = String(not ?? "").trim();
    if (!aciklama) {
      setNotHatasi(true);
      return;
    }

    setKaydediliyor(true);
    try {
      const guncelKayit = await getDetay(GetRecordItemByIdService, kayitId);
      if (!isUygunsuzlukDuzeltilebilir(guncelKayit)) {
        message.warning(t("uygunsuzlukIslemiYapilamaz"));
        setAksiyon(null);
        await yukle();
        return;
      }

      const sonuc = (guncelKayit.checkResults || []).find((item) => item.siraNo === aksiyon.sonuc.siraNo);
      if (!sonuc) {
        message.error(t("islemBasarisiz"));
        return;
      }

      const response = await UpdateRecordItemService(buildUygunsuzlukGuncellemeBody({ kayit: guncelKayit, sonuc, durum: AKSIYON_TANIMLARI[aksiyon.tur].durum, aciklama }));
      if (!isBasariliYanit(response)) {
        showApiHataMesaji(response);
        return;
      }

      showApiBasariMesaji(response);
      setAksiyon(null);
      await yukle();
      onDegisti();
    } catch (error) {
      showApiHataMesaji(error);
    } finally {
      setKaydediliyor(false);
    }
  };

  const maddeler = Array.isArray(sablon?.checkListItems) ? sablon.checkListItems : [];
  const acikUygunsuzluklar = (Array.isArray(kayit?.checkResults) ? kayit.checkResults : []).filter((sonuc) => Number(sonuc.durum) === SONUC_DURUM.UYGUN_DEGIL);
  const duzeltilebilir = isUygunsuzlukDuzeltilebilir(kayit);
  const kontrolTarihi = kayit?.tarih ? `${formatDateByLocale(kayit.tarih)} ${formatDateByLocale(kayit.tarih, "HH:mm", "")}` : "";

  const title = (
    <div className="flex flex-col">
      <span>{t("uygunsuzluklar")}</span>
      <span style={{ ...hintStyle, fontWeight: 400 }}>{[kayit?.plaka, kayit?.formAdi].filter(Boolean).join(" · ")}</span>
    </div>
  );

  return (
    <>
      <Modal
        title={title}
        open={open}
        onCancel={closeModal}
        width={760}
        destroyOnClose
        footer={
          <Button className="btn btn-min cancel-btn" onClick={closeModal}>
            {t("kapat")}
          </Button>
        }
      >
        <Spin spinning={loading}>
          {acikUygunsuzluklar.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("acikUygunsuzlukYok")} />
          ) : (
            acikUygunsuzluklar.map((sonuc) => {
              const madde = maddeler.find((item) => item.siraNo === sonuc.kontrolMaddeId);
              const etiketler = [kayit?.personelIsim, kontrolTarihi, madde?.kritik ? t("kritik") : null, madde?.gecisiEngeller ? t("gecisiEngeller") : null].filter(Boolean);

              return (
                <div key={sonuc.siraNo} style={kartStyle}>
                  <div className="flex" style={{ justifyContent: "space-between", gap: "8px", alignItems: "center" }}>
                    <span style={{ fontWeight: 600, color: "#141414" }}>{madde?.maddeAdi || t("silinmisMadde")}</span>
                    <Tag color="orange" style={{ margin: 0 }}>
                      {t("uygunsuzlukAcik")}
                    </Tag>
                  </div>
                  <span style={{ color: "#141414" }}>{sonuc.aciklama || "—"}</span>
                  <span style={hintStyle}>{etiketler.join(" · ")}</span>
                  {duzeltilebilir && (
                    <div className="flex" style={{ flexWrap: "wrap", gap: "8px", marginTop: "4px" }}>
                      {Object.values(AKSIYON).map((tur) => (
                        <Button key={tur} icon={AKSIYON_TANIMLARI[tur].icon} onClick={() => openAksiyon(sonuc, tur)}>
                          {t(AKSIYON_TANIMLARI[tur].baslikKey)}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </Spin>
      </Modal>

      <Modal
        title={
          aksiyon ? (
            <div className="flex flex-col">
              <span>{t(AKSIYON_TANIMLARI[aksiyon.tur].baslikKey)}</span>
              <span style={{ ...hintStyle, fontWeight: 400 }}>{maddeler.find((item) => item.siraNo === aksiyon.sonuc.kontrolMaddeId)?.maddeAdi || ""}</span>
            </div>
          ) : null
        }
        open={aksiyon !== null}
        onCancel={() => setAksiyon(null)}
        destroyOnClose
        footer={[
          <Button key="vazgec" className="btn btn-min cancel-btn" onClick={() => setAksiyon(null)}>
            {t("vazgec")}
          </Button>,
          <Button key="kaydet" className="btn btn-min primary-btn" loading={kaydediliyor} onClick={handleAksiyonKaydet}>
            {t("kaydet")}
          </Button>,
        ]}
      >
        <FormProvider {...methods}>
          <div className="flex flex-col gap-1">
            <label style={labelStyle}>
              {t("cozumNotuGerekce")}
              <span style={{ color: "#ff4d4f" }}> *</span>
            </label>
            <Textarea name="not" rows={4} />
            {notHatasi && !String(not ?? "").trim() && <span style={{ color: "red" }}>{t("alanBosBirakilamaz")}</span>}
          </div>
        </FormProvider>
      </Modal>
    </>
  );
};

UygunsuzluklarModal.propTypes = {
  open: PropTypes.bool.isRequired,
  kayitId: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onDegisti: PropTypes.func.isRequired,
};

export default UygunsuzluklarModal;
