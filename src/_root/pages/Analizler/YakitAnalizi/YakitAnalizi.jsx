import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, Col, ConfigProvider, Row, Space, Spin, Typography } from "antd";
import { LuFuel } from "react-icons/lu";
import dayjs from "dayjs";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { t } from "i18next";
import { formatDateByLocale } from "../../../components/FormattedDate";
import AylikYakitTuketimleri from "./components/AylikYakitTuketimleri";
import BilesenleriYonet, { BOLUM_FORM_ALANI } from "./components/BilesenleriYonet";
import KpiKartlari from "./components/KpiKartlari";
import LokasyonMiktarDagilimi from "./components/LokasyonMiktarDagilimi";
import YakitAnaliziFiltreleri from "./components/YakitAnaliziFiltreleri";
import YillikYakitTuketimleri from "./components/YillikYakitTuketimleri";
import { AracBazliYakitKarsilastirmasi, LokasyonYakitPerformansi, SurucuBazliYakitVerimliligi, YakitTuketimDegisimAnalizi } from "./components/YakitTablolari";
import {
  AYLIK_TYPE,
  BOLUMLER,
  BOLUM_GORUNURLUK_STORAGE_KEY,
  FORM_ALANLARI,
  GOSTERGE,
  KPI_TYPES,
  LOKASYON_DAGILIM_TYPE,
  TIP_BASLIK_ANAHTARLARI,
  YILLIK_TYPE,
  YILLIK_VARSAYILAN_YIL_SAYISI,
  colors,
  emptyFilters,
  emptySecimAdlari,
} from "./utils/constants";
import { buildRequestBody, fetchInfoByType, getDefaultDateRange } from "./utils/requests";

const { Text } = Typography;

// Tasarımdaki gri başlık satırı ve koyu başlık yazısı tüm tablolara tek yerden verilir
const TABLO_TEMASI = {
  components: {
    Table: { headerBg: colors.tableHeader, headerColor: colors.title, headerSplitColor: "transparent", cellFontSizeSM: 12, cellPaddingInlineSM: 8, cellPaddingBlockSM: 8 },
  },
};

const getVarsayilanGorunurluk = () => Object.fromEntries(BOLUMLER.map((bolum) => [bolum.key, true]));

// Saklanan seçimden yalnızca bilinen bölümlerin true/false değerleri alınır; yeni eklenen bölümler açık başlar
const getSaklananGorunurluk = () => {
  const varsayilan = getVarsayilanGorunurluk();

  try {
    const saklanan = JSON.parse(localStorage.getItem(BOLUM_GORUNURLUK_STORAGE_KEY));
    if (!saklanan || typeof saklanan !== "object") {
      return varsayilan;
    }

    return Object.fromEntries(BOLUMLER.map((bolum) => [bolum.key, typeof saklanan[bolum.key] === "boolean" ? saklanan[bolum.key] : true]));
  } catch {
    return varsayilan;
  }
};

const getVarsayilanFormDegerleri = () => {
  const buYil = dayjs().year();

  return {
    [FORM_ALANLARI.tarihAraligi]: getDefaultDateRange(),
    // Yıllık grafik geriye dönük son yılları (bu yıl dahil), aylık grafik içinde bulunulan yılı gösterir
    [FORM_ALANLARI.yillikBaslangicYil]: buYil - (YILLIK_VARSAYILAN_YIL_SAYISI - 1),
    [FORM_ALANLARI.yillikBitisYil]: buYil,
    [FORM_ALANLARI.yillikGosterge]: GOSTERGE.MIKTAR,
    [FORM_ALANLARI.aylikYil]: buYil,
    [FORM_ALANLARI.aylikGosterge]: GOSTERGE.MIKTAR,
    [BOLUM_FORM_ALANI]: getSaklananGorunurluk(),
  };
};

const emptyOzetData = () => Object.fromEntries([...KPI_TYPES, LOKASYON_DAGILIM_TYPE].map((type) => [type, null]));

// Seçimler sayı yerine adlarıyla yazılır. Her seçimin adı bulunamadıysa (seçenek etiketi gelmediyse) eksik liste
// yerine seçim sayısı gösterilir.
const secimOzeti = (etiket, ids, adlar) => `${etiket}: ${adlar.length === ids.length ? adlar.join(", ") : ids.length}`;

// "Aktif filtreler: 01.01.2026 – 31.12.2026 · Lokasyon: Merkez, Depo · Araç: 34 ABC 123" (Büyüt pencerelerinin alt başlığı).
// Lokasyon seçilmediyse "Tüm Lokasyonlar" yazılır; diğer filtreler yalnız seçildiklerinde görünür.
const buildFiltreOzeti = ({ filters, dateRange, secimAdlari }) => {
  const parcalar = [`${formatDateByLocale(dateRange?.[0])} – ${formatDateByLocale(dateRange?.[1])}`];

  parcalar.push(filters.lokasyonIds.length ? secimOzeti(t("lokasyon"), filters.lokasyonIds, secimAdlari.lokasyon) : t("tumLokasyonlar"));
  if (filters.aracGrupIds.length) parcalar.push(secimOzeti(t("aracGrubu"), filters.aracGrupIds, secimAdlari.aracGrup));
  if (filters.aracIds.length) parcalar.push(secimOzeti(t("arac"), filters.aracIds, secimAdlari.arac));
  if (filters.surucuIds.length) parcalar.push(secimOzeti(t("surucu"), filters.surucuIds, secimAdlari.surucu));

  return `${t("aktifFiltreler")}: ${parcalar.join(" · ")}`;
};

function YakitAnaliziIcerik() {
  const [uygulananFiltreler, setUygulananFiltreler] = useState(() => ({ filters: emptyFilters, dateRange: getDefaultDateRange(), secimAdlari: emptySecimAdlari }));
  const [ozetData, setOzetData] = useState(emptyOzetData);
  const [yillikRows, setYillikRows] = useState([]);
  const [aylikRows, setAylikRows] = useState([]);
  const [ozetLoading, setOzetLoading] = useState(false);
  const [yillikLoading, setYillikLoading] = useState(false);
  const [aylikLoading, setAylikLoading] = useState(false);
  const [failedTypes, setFailedTypes] = useState([]);
  const ozetIstekRef = useRef(0);
  const yillikIstekRef = useRef(0);
  const aylikIstekRef = useRef(0);

  const [yillikBaslangicYil, yillikBitisYil, aylikYil, gorunurluk] = useWatch({
    name: [FORM_ALANLARI.yillikBaslangicYil, FORM_ALANLARI.yillikBitisYil, FORM_ALANLARI.aylikYil, BOLUM_FORM_ALANI],
  });

  const requestBody = useMemo(() => buildRequestBody(uygulananFiltreler.filters, uygulananFiltreler.dateRange), [uygulananFiltreler]);
  const filtreOzeti = useMemo(() => buildFiltreOzeti(uygulananFiltreler), [uygulananFiltreler]);

  useEffect(() => {
    localStorage.setItem(BOLUM_GORUNURLUK_STORAGE_KEY, JSON.stringify(gorunurluk));
  }, [gorunurluk]);

  // Her istek yalnızca kendi tiplerinin hata bilgisini günceller
  const updateFailedTypes = useCallback((handledTypes, nextFailedTypes) => {
    setFailedTypes((state) => [...state.filter((type) => !handledTypes.includes(type)), ...nextFailedTypes].sort((first, second) => first - second));
  }, []);

  const handleTableLoadResult = useCallback((type, basarili) => updateFailedTypes([type], basarili ? [] : [type]), [updateFailedTypes]);

  const ozetGorunur = Boolean(gorunurluk?.ozetKartlari);
  const dagilimGorunur = Boolean(gorunurluk?.lokasyonDagilimi);
  const yillikGorunur = Boolean(gorunurluk?.yillik);
  const aylikGorunur = Boolean(gorunurluk?.aylik);

  // type=1..5 ve type=8 genel filtreyle birlikte çekilir; kapalı bölümler için istek atılmaz
  useEffect(() => {
    const types = [...(ozetGorunur ? KPI_TYPES : []), ...(dagilimGorunur ? [LOKASYON_DAGILIM_TYPE] : [])];
    if (types.length === 0) {
      return;
    }

    const istekNo = ozetIstekRef.current + 1;
    ozetIstekRef.current = istekNo;
    setOzetLoading(true);

    Promise.all(types.map((type) => fetchInfoByType(type, requestBody))).then((sonuclar) => {
      if (istekNo !== ozetIstekRef.current) {
        return;
      }
      setOzetData((state) => ({ ...state, ...Object.fromEntries(types.map((type, index) => [type, sonuclar[index]])) }));
      updateFailedTypes(
        types,
        types.filter((_, index) => sonuclar[index] === null)
      );
      setOzetLoading(false);
    });
  }, [requestBody, ozetGorunur, dagilimGorunur, updateFailedTypes]);

  // type=6 verisini kendi yıl aralığından alır; servis gövdedeki genel tarih aralığını yine de doğrular
  useEffect(() => {
    if (!yillikGorunur) {
      return;
    }

    const istekNo = yillikIstekRef.current + 1;
    yillikIstekRef.current = istekNo;
    setYillikLoading(true);

    fetchInfoByType(YILLIK_TYPE, { ...requestBody, baslangicYil: yillikBaslangicYil, bitisYil: yillikBitisYil }).then((data) => {
      if (istekNo !== yillikIstekRef.current) {
        return;
      }
      setYillikRows(data ?? []);
      updateFailedTypes([YILLIK_TYPE], data ? [] : [YILLIK_TYPE]);
      setYillikLoading(false);
    });
  }, [requestBody, yillikBaslangicYil, yillikBitisYil, yillikGorunur, updateFailedTypes]);

  // type=7 verisini kendi yıl seçiminden alır
  useEffect(() => {
    if (!aylikGorunur) {
      return;
    }

    const istekNo = aylikIstekRef.current + 1;
    aylikIstekRef.current = istekNo;
    setAylikLoading(true);

    fetchInfoByType(AYLIK_TYPE, { ...requestBody, yil: aylikYil }).then((data) => {
      if (istekNo !== aylikIstekRef.current) {
        return;
      }
      setAylikRows(data ?? []);
      updateFailedTypes([AYLIK_TYPE], data ? [] : [AYLIK_TYPE]);
      setAylikLoading(false);
    });
  }, [requestBody, aylikYil, aylikGorunur, updateFailedTypes]);

  const handleApply = useCallback((filters, dateRange, secimAdlari) => setUygulananFiltreler({ filters, dateRange, secimAdlari }), []);

  const alinamayanBolumler = [...new Set(failedTypes.map((type) => t(TIP_BASLIK_ANAHTARLARI[type])))];
  const tabloProps = { requestBody, modalSubtitle: filtreOzeti, onLoadResult: handleTableLoadResult };

  return (
    <ConfigProvider theme={TABLO_TEMASI}>
      <div style={{ background: colors.pageBackground, minHeight: "calc(100vh - 100px)", padding: 16, borderRadius: 8 }}>
        <Space direction="vertical" size={12} style={{ width: "100%" }}>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <LuFuel style={{ fontSize: 24, color: colors.primary, flexShrink: 0 }} />
                <span style={{ fontSize: 26, fontWeight: 700, color: colors.title, lineHeight: 1.2 }}>{t("yakitTuketimAnalizleri")}</span>
              </div>
              <Text type="secondary" style={{ fontSize: 13, display: "block", marginTop: 4, marginLeft: 34 }}>
                {t("yakitAnalizleriAciklama")}
              </Text>
            </div>
            <BilesenleriYonet />
          </div>

          <YakitAnaliziFiltreleri loading={ozetLoading} onApply={handleApply} />

          {alinamayanBolumler.length ? <Alert type="warning" showIcon message={`${t("baziAnalizlerAlinamadi")}: ${alinamayanBolumler.join(", ")}`} /> : null}

          {ozetGorunur ? (
            <Spin spinning={ozetLoading}>
              <KpiKartlari dataByType={ozetData} />
            </Spin>
          ) : null}

          {/* Grafikler 1200px üstünde yan yana; çok kolonlu tablo kartları ancak 1600px üstünde yan yana sığar */}
          <Row gutter={[12, 12]}>
            {yillikGorunur ? (
              <Col xs={24} xl={12}>
                <YillikYakitTuketimleri rows={yillikRows} loading={yillikLoading} modalSubtitle={filtreOzeti} />
              </Col>
            ) : null}
            {aylikGorunur ? (
              <Col xs={24} xl={12}>
                <AylikYakitTuketimleri rows={aylikRows} loading={aylikLoading} modalSubtitle={filtreOzeti} />
              </Col>
            ) : null}
            {dagilimGorunur ? (
              <Col xs={24} xxl={8}>
                <LokasyonMiktarDagilimi rows={ozetData[LOKASYON_DAGILIM_TYPE] ?? []} loading={ozetLoading} modalSubtitle={filtreOzeti} />
              </Col>
            ) : null}
            {gorunurluk?.lokasyonPerformansi ? (
              <Col xs={24} xxl={16}>
                <LokasyonYakitPerformansi {...tabloProps} />
              </Col>
            ) : null}
            {gorunurluk?.aracKarsilastirmasi ? (
              <Col span={24}>
                <AracBazliYakitKarsilastirmasi {...tabloProps} />
              </Col>
            ) : null}
            {gorunurluk?.tuketimDegisimi ? (
              <Col xs={24} xxl={12}>
                <YakitTuketimDegisimAnalizi {...tabloProps} />
              </Col>
            ) : null}
            {gorunurluk?.surucuVerimliligi ? (
              <Col xs={24} xxl={12}>
                <SurucuBazliYakitVerimliligi {...tabloProps} />
              </Col>
            ) : null}
          </Row>
        </Space>
      </div>
    </ConfigProvider>
  );
}

export default function YakitAnalizi() {
  // Filtre ve grafik seçimleri global form bileşenleriyle kurulduğu için sayfa FormProvider ile sarılır
  const formMethods = useForm({ defaultValues: getVarsayilanFormDegerleri() });

  return (
    <FormProvider {...formMethods}>
      <YakitAnaliziIcerik />
    </FormProvider>
  );
}
