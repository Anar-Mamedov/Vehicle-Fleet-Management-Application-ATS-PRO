import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import dayjs from "dayjs";
import { t } from "i18next";
import { FormProvider, useForm } from "react-hook-form";
import { Button, Typography } from "antd";
import { VerifyMfaCodeService } from "../api/service";
import OtpInput from "../_root/components/form/inputs/OtpInput";
import { showAuthHataMesaji } from "./authMesaji";
import { linkButtonStyle, MUTED_TEXT_COLOR, primaryButtonStyle, rowStyle } from "./authStyles";

const { Text } = Typography;

const SAYAC_YENILEME_ARALIGI_MS = 1000;

const getKalanSaniye = (bitisZamani) => Math.max(0, Math.ceil(dayjs(bitisZamani).diff(dayjs(), "second", true)));

const formatKalanSure = (saniye) => `${Math.floor(saniye / 60)}:${String(saniye % 60).padStart(2, "0")}`;

const MfaCodeForm = ({ firmaSifre, kullaniciId, bitisZamani, onDogrulandi, onSuresiDoldu, onGeriDon }) => {
  const methods = useForm({ defaultValues: { mfaCode: null } });
  const { handleSubmit, formState } = methods;
  const { isSubmitting } = formState;
  const dogrulandi = useRef(false);
  const [kalanSaniye, setKalanSaniye] = useState(() => getKalanSaniye(bitisZamani));

  // Kalan süre her tetiklemede bitiş zamanından hesaplanır; sekme arka plandayken sayaç kaymaz
  useEffect(() => {
    const timer = setInterval(() => setKalanSaniye(getKalanSaniye(bitisZamani)), SAYAC_YENILEME_ARALIGI_MS);
    return () => clearInterval(timer);
  }, [bitisZamani]);

  // Süre, gönderilmiş bir kodun yanıtı beklenirken dolarsa önce yanıt beklenir
  useEffect(() => {
    if (kalanSaniye === 0 && !isSubmitting && !dogrulandi.current) onSuresiDoldu();
  }, [kalanSaniye, isSubmitting, onSuresiDoldu]);

  const onSubmit = handleSubmit(async ({ mfaCode }) => {
    try {
      const response = await VerifyMfaCodeService({ firmaSifre, siraNo: kullaniciId, mfaCode });
      const kullanici = response?.data;

      if (kullanici?.status !== false && kullanici?.siraNo > 0) {
        dogrulandi.current = true;
        onDogrulandi(kullanici);
        return;
      }

      showAuthHataMesaji(response);
    } catch (error) {
      showAuthHataMesaji(error);
    }
  });

  return (
    <FormProvider {...methods}>
      <form onSubmit={onSubmit} noValidate style={{ width: "100%" }}>
        <OtpInput name="mfaCode" required autoFocus disabled={isSubmitting} ariaLabel={t("dogrulamaKodu")} />

        <div style={{ ...rowStyle, margin: "20px 0 24px 0" }}>
          <Text style={{ fontSize: "13px", color: MUTED_TEXT_COLOR }}>
            {t("kalanSure")}: <span style={{ fontVariantNumeric: "tabular-nums" }}>{formatKalanSure(kalanSaniye)}</span>
          </Text>
          <Button type="link" style={linkButtonStyle} disabled={isSubmitting} onClick={onGeriDon}>
            {t("girisEkraninaDon")}
          </Button>
        </div>

        <Button loading={isSubmitting} type="primary" htmlType="submit" style={primaryButtonStyle}>
          {t("dogrula")}
        </Button>
      </form>
    </FormProvider>
  );
};

MfaCodeForm.propTypes = {
  firmaSifre: PropTypes.string,
  kullaniciId: PropTypes.number.isRequired,
  bitisZamani: PropTypes.number.isRequired,
  onDogrulandi: PropTypes.func.isRequired,
  onSuresiDoldu: PropTypes.func.isRequired,
  onGeriDon: PropTypes.func.isRequired,
};

export default MfaCodeForm;
