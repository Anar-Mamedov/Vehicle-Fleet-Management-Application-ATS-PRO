import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Button, Drawer, Empty, Spin, Tag } from "antd";
import { SafetyOutlined } from "@ant-design/icons";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../hooks/FormattedNumber";
import { cardStyle, hintStyle, sectionTitleStyle } from "../../KademeTanimlari/components/uiStyles";
import { GetFormTemplateItemByIdService } from "../../../../../api/services/aracKontrol/formTemplateServices";
import { GetRecordItemByIdService } from "../../../../../api/services/aracKontrol/checkRecordServices";
import { showApiHataMesaji } from "../../../../../utils/apiMesajlari";
import { getSablonDegerEtiketi, getSiraliMaddeler } from "../FormSablonlari/constants";
import { SONUC_DURUM, getCevapAlani, getDorsePlakaMetni, getGecisKarariTanimi, getKayitDurumTanimi, getSonucDurumTanimi, isUygunsuzlukDuzeltilebilir } from "../kontrolKaydi";
import RenkliEtiket from "./RenkliEtiket";
import KontrolTarihi from "./KontrolTarihi";

const degerStyle = { fontSize: "14px", fontWeight: 600, color: "#141414", lineHeight: "20px", wordBreak: "break-word" };

const Alan = ({ label, children, span = 6 }) => (
  <div className={`col-span-${span} flex flex-col`} style={{ gap: "2px", minWidth: 0 }}>
    <span style={hintStyle}>{label}</span>
    <span style={degerStyle}>{children || "—"}</span>
  </div>
);

Alan.propTypes = {
  label: PropTypes.string,
  children: PropTypes.node,
  span: PropTypes.number,
};

const cevapSatiriStyle = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto",
  gap: "4px 12px",
  padding: "10px 0",
  borderBottom: "1px solid #f0f0f0",
  alignItems: "center",
};

// Kontrol kaydının salt okunur detayı. Sonuçlar yalnızca GetRecordItemById yanıtında gelir; madde adları
// kaydın şablonundan (kontrolMaddeId = şablon maddesinin siraNo'su) okunur.
const KontrolDetayDrawer = ({ open, kayitId, yenilemeAnahtari, onClose, onUygunsuzluklar }) => {
  const [loading, setLoading] = useState(false);
  const [kayit, setKayit] = useState(null);
  const [sablon, setSablon] = useState(null);

  useEffect(() => {
    if (!open || !kayitId) return undefined;

    let ignore = false;
    setLoading(true);

    const yukle = async () => {
      try {
        const kayitYaniti = await GetRecordItemByIdService(kayitId);
        if (!kayitYaniti?.data?.siraNo) throw kayitYaniti;
        const sablonYaniti = await GetFormTemplateItemByIdService(kayitYaniti.data.formId);
        if (ignore) return;
        setKayit(kayitYaniti.data);
        setSablon(sablonYaniti?.data?.siraNo ? sablonYaniti.data : null);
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
  }, [open, kayitId, yenilemeAnahtari]);

  const closeDrawer = () => {
    setKayit(null);
    setSablon(null);
    onClose();
  };

  const sonuclar = Array.isArray(kayit?.checkResults) ? kayit.checkResults : [];
  const maddeler = getSiraliMaddeler(sablon);
  const getMadde = (kontrolMaddeId) => maddeler.find((madde) => madde.siraNo === kontrolMaddeId);
  // Şablon sırasıyla tüm maddeler; şablonda bulunamayan sonuçlar sona eklenir
  const cevapSatirlari = [
    ...maddeler.map((madde) => ({ madde, sonuc: sonuclar.find((sonuc) => sonuc.kontrolMaddeId === madde.siraNo) })),
    ...sonuclar.filter((sonuc) => !getMadde(sonuc.kontrolMaddeId)).map((sonuc) => ({ madde: null, sonuc })),
  ];
  const uygunsuzluklar = sonuclar.filter((sonuc) => Number(sonuc.durum) === SONUC_DURUM.UYGUN_DEGIL);
  const duzeltilebilir = isUygunsuzlukDuzeltilebilir(kayit);

  const title = (
    <div className="flex flex-col">
      <span>{t("kontrolDetayi")}</span>
      <span style={{ ...hintStyle, fontWeight: 400 }}>{kayit?.formAdi || ""}</span>
    </div>
  );

  const footer = (
    <div className="flex" style={{ justifyContent: "flex-end", gap: "8px" }}>
      <Button className="btn btn-min cancel-btn" onClick={closeDrawer}>
        {t("kapat")}
      </Button>
      {duzeltilebilir && onUygunsuzluklar && (
        <Button icon={<SafetyOutlined />} onClick={() => onUygunsuzluklar(kayit)}>
          {t("uygunsuzluklar")}
        </Button>
      )}
    </div>
  );

  return (
    <Drawer title={title} extra={kayit ? <RenkliEtiket tanim={getKayitDurumTanimi(kayit.durum)} /> : null} open={open} onClose={closeDrawer} footer={footer} width={600} destroyOnClose>
      <Spin spinning={loading}>
        <span style={sectionTitleStyle}>{t("aracVeKontrolBilgileri")}</span>
        <div className="grid" style={{ ...cardStyle, padding: "14px 16px", rowGap: "12px", columnGap: "16px", marginBottom: "24px", backgroundColor: "#fafafa" }}>
          <Alan label={t("plaka")}>{kayit?.plaka}</Alan>
          <Alan label={t("dorse")}>{getDorsePlakaMetni(kayit)}</Alan>
          <Alan label={t("surucu")}>{kayit?.surucuIsim}</Alan>
          <Alan label={t("guncelKm")}>{kayit?.km ? formatNumberWithLocale(kayit.km) : null}</Alan>
          <Alan label={t("yon")}>{getSablonDegerEtiketi(sablon?.kontrolYonu)}</Alan>
          <Alan label={t("sablon")}>{kayit?.formAdi}</Alan>
          <Alan label={t("kontrolSonucu")}>{kayit ? <RenkliEtiket tanim={getKayitDurumTanimi(kayit.durum)} /> : null}</Alan>
          <Alan label={t("gecisKarari")}>{kayit ? <RenkliEtiket tanim={getGecisKarariTanimi(kayit.gecisKarari)} /> : null}</Alan>
          <Alan label={t("kontrolTarihi")}>{kayit?.tarih ? <KontrolTarihi tarih={kayit.tarih} /> : null}</Alan>
          <Alan label={t("kontrolNoktasi")}>{kayit?.lokasyonIsim}</Alan>
          <Alan label={t("kontrolEden")} span={12}>
            {kayit?.islemYapanIsim}
          </Alan>
        </div>

        <span style={sectionTitleStyle}>
          {t("kontrolCevaplari")} <span style={{ ...hintStyle, fontWeight: 400 }}>({formatNumberWithLocale(sonuclar.length)})</span>
        </span>
        <div style={{ marginBottom: "24px" }}>
          {cevapSatirlari.length === 0 ? (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("kayitBulunamadi")} />
          ) : (
            cevapSatirlari.map(({ madde, sonuc }, index) => (
              <div key={madde?.siraNo || sonuc?.siraNo || index} style={cevapSatiriStyle}>
                <span style={{ fontSize: "13px", color: "#141414" }}>{madde?.maddeAdi || t("silinmisMadde")}</span>
                <span>{sonuc ? <RenkliEtiket tanim={getSonucDurumTanimi(sonuc.durum)} /> : "—"}</span>
                {sonuc && getCevapAlani(madde) && sonuc.cevap && <span style={{ ...hintStyle, gridColumn: "1 / -1" }}>{`${t("cevap")}: ${sonuc.cevap}`}</span>}
                {sonuc?.aciklama && <span style={{ ...hintStyle, gridColumn: "1 / -1" }}>{sonuc.aciklama}</span>}
              </div>
            ))
          )}
        </div>

        <span style={sectionTitleStyle}>{t("uygunsuzluklar")}</span>
        <div className="flex flex-col" style={{ gap: "10px", marginBottom: "24px" }}>
          {uygunsuzluklar.length === 0 ? (
            <span style={hintStyle}>{t("uygunsuzlukYok")}</span>
          ) : (
            uygunsuzluklar.map((sonuc) => {
              const madde = getMadde(sonuc.kontrolMaddeId);
              return (
                <div key={sonuc.siraNo} className="flex flex-col" style={{ gap: "4px", padding: "10px 12px", border: "1px solid #f0f0f0", borderRadius: "8px" }}>
                  <div className="flex" style={{ justifyContent: "space-between", gap: "8px" }}>
                    <span style={{ fontWeight: 600 }}>{madde?.maddeAdi || t("silinmisMadde")}</span>
                    {madde?.kritik && (
                      <Tag color="red" style={{ margin: 0 }}>
                        {t("kritik")}
                      </Tag>
                    )}
                  </div>
                  <span style={hintStyle}>{sonuc.aciklama || "—"}</span>
                </div>
              );
            })
          )}
        </div>

        <span style={sectionTitleStyle}>{t("kontrolNotu")}</span>
        <span style={{ ...hintStyle, display: "block" }}>{kayit?.aciklama || "—"}</span>
      </Spin>
    </Drawer>
  );
};

KontrolDetayDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  kayitId: PropTypes.number,
  yenilemeAnahtari: PropTypes.number,
  onClose: PropTypes.func.isRequired,
  onUygunsuzluklar: PropTypes.func,
};

export default KontrolDetayDrawer;
