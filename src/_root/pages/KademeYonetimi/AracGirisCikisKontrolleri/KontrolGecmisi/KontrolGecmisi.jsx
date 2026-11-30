import React, { useState } from "react";
import { FormProvider } from "react-hook-form";
import { Button, Dropdown, Pagination } from "antd";
import { DeleteOutlined, EllipsisOutlined, EyeOutlined, SafetyOutlined, StopOutlined } from "@ant-design/icons";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../hooks/FormattedNumber";
import PageSizeSelect from "../../../../components/table/PageSizeSelect";
import { GetFinalizedRecordsService } from "../../../../../api/services/aracKontrol/checkRecordServices";
import { cerceveButonStyle, menuButonStyle } from "../../components/islemButonStyles";
import { isIptalEdilebilir, isUygunsuzlukDuzeltilebilir } from "../kontrolKaydi";
import { confirmKontrolIptal, confirmKontrolSil } from "../kayitIslemleri";
import useKontrolListesi from "../hooks/useKontrolListesi";
import useFormSablonlari from "../hooks/useFormSablonlari";
import KontrolFiltreleri from "../components/KontrolFiltreleri";
import KontrolTablosu from "../components/KontrolTablosu";
import KontrolDetayDrawer from "../components/KontrolDetayDrawer";
import { getKontrolSutunlari } from "../components/kontrolSutunlari";
import KontrolStatisticsCards from "./components/KontrolStatisticsCards";
import UygunsuzluklarModal from "./components/UygunsuzluklarModal";

const PAGE_SIZE_STORAGE_KEY = "kontrolGecmisiPageSize";
const COLUMN_STORAGE_PREFIX = "KontrolGecmisi";

// Tasarımdaki gibi liste bu ayın kontrolleriyle açılır; sonuç ve geçiş kararı filtresinde seçim yoksa tümü (0) gider
const DEFAULT_FILTER_VALUES = {
  sureFiltre: "buAy",
  tarihAraligi: null,
  lokasyonIds: [],
  durumFiltre: null,
  gecisKarariFiltre: null,
};

// KPI kutuları + araç çubuğu altındaki kart ve tablo gövdesi yüksekliği (Kademe iş emirleri ekranıyla aynı düzen)
const TABLO_YUKSEKLIGI = { kart: "calc(100vh - 303px)", govde: "calc(100vh - 443px)" };

const KAPALI_DETAY = { open: false, kayitId: null };
const KAPALI_UYGUNSUZLUK = { open: false, kayitId: null };

// Kontrol geçmişi: taslak dışındaki uygun, uygunsuz ve iptal edilmiş kontroller, KPI kutuları ve uygunsuzluk işlemleri
const KontrolGecmisi = () => {
  const [sutunModalAcik, setSutunModalAcik] = useState(false);
  const [detay, setDetay] = useState(KAPALI_DETAY);
  const [uygunsuzluk, setUygunsuzluk] = useState(KAPALI_UYGUNSUZLUK);
  // Uygunsuzluk işleminden sonra açık detay da yeniden okunur
  const [detayYenilemeAnahtari, setDetayYenilemeAnahtari] = useState(0);

  const { kontrolYonleri } = useFormSablonlari();
  const liste = useKontrolListesi({ listService: GetFinalizedRecordsService, defaultFilterValues: DEFAULT_FILTER_VALUES, pageSizeStorageKey: PAGE_SIZE_STORAGE_KEY });

  const openDetay = (kayit) => setDetay({ open: true, kayitId: kayit.siraNo });
  const openUygunsuzluklar = (kayit) => setUygunsuzluk({ open: true, kayitId: kayit.siraNo });

  // İptal edilen kayıt geçmişte kalır (durum 3); silinen kayıt listeden çıkar
  const handleIptalEdildi = () => liste.refreshCurrentPageData();
  const handleSilindi = () => liste.refreshCurrentPageData({ kayitCikti: true });

  const handleUygunsuzlukDegisti = () => {
    liste.refreshCurrentPageData();
    setDetayYenilemeAnahtari((prev) => prev + 1);
  };

  const renderIslemler = (kayit) => {
    const menu = {
      items: [
        { key: "uygunsuzluklar", icon: <SafetyOutlined />, label: t("uygunsuzluklariGoruntule"), disabled: !isUygunsuzlukDuzeltilebilir(kayit) },
        { key: "iptal", icon: <StopOutlined />, label: t("kontrolKaydiniIptalEt"), disabled: !isIptalEdilebilir(kayit) },
        { key: "sil", icon: <DeleteOutlined />, label: t("sil"), danger: true },
      ],
      onClick: ({ key }) => {
        if (key === "uygunsuzluklar") openUygunsuzluklar(kayit);
        if (key === "iptal") confirmKontrolIptal(kayit, handleIptalEdildi);
        if (key === "sil") confirmKontrolSil(kayit, handleSilindi);
      },
    };

    return (
      <div className="flex" style={{ gap: "8px", alignItems: "center", justifyContent: "flex-end" }}>
        <Button style={cerceveButonStyle} icon={<EyeOutlined />} onClick={() => openDetay(kayit)}>
          {t("detay")}
        </Button>
        <Dropdown menu={menu} trigger={["click"]} placement="bottomRight">
          <Button style={menuButonStyle} icon={<EllipsisOutlined />} aria-label={t("islemler")} />
        </Dropdown>
      </div>
    );
  };

  const islemColumn = {
    title: t("islem"),
    key: "islem",
    width: 150,
    fixed: "right",
    align: "right",
    render: (_, kayit) => renderIslemler(kayit),
  };

  const tableFooter = () => (
    <div style={{ display: "flex", justifyContent: "space-between", padding: "0 10px", alignItems: "center" }}>
      <div>{`${t("toplam")}: ${formatNumberWithLocale(liste.totalCount)} | ${t("goruntulenen")}: ${formatNumberWithLocale(liste.data.length)}`}</div>
      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        <Pagination
          simple={{ readOnly: true }}
          current={liste.currentPage}
          total={liste.totalCount}
          pageSize={liste.pageSize}
          onChange={liste.handleTableChange}
          showSizeChanger={false}
          size="small"
        />
        <PageSizeSelect value={liste.pageSize} onChange={liste.handlePageSizeChange} />
      </div>
    </div>
  );

  return (
    <>
      <KontrolStatisticsCards request={liste.statisticsRequest} />

      <FormProvider {...liste.methods}>
        <KontrolFiltreleri searchTerm={liste.searchTerm} onSearchTermChange={liste.setSearchTerm} onSearch={liste.handleSearch} onSutunAyarlari={() => setSutunModalAcik(true)} gecmis />
      </FormProvider>

      <KontrolTablosu
        initialColumns={getKontrolSutunlari({ gecmis: true, kontrolYonleri, onPlakaTikla: openDetay })}
        islemColumn={islemColumn}
        data={liste.data}
        loading={liste.loading}
        footer={tableFooter}
        storageKeyPrefix={COLUMN_STORAGE_PREFIX}
        sutunModalAcik={sutunModalAcik}
        onSutunModalKapat={() => setSutunModalAcik(false)}
        yukseklik={TABLO_YUKSEKLIGI}
      />

      <KontrolDetayDrawer
        open={detay.open}
        kayitId={detay.kayitId}
        yenilemeAnahtari={detayYenilemeAnahtari}
        onClose={() => setDetay(KAPALI_DETAY)}
        onUygunsuzluklar={openUygunsuzluklar}
      />

      <UygunsuzluklarModal open={uygunsuzluk.open} kayitId={uygunsuzluk.kayitId} onClose={() => setUygunsuzluk(KAPALI_UYGUNSUZLUK)} onDegisti={handleUygunsuzlukDegisti} />
    </>
  );
};

export default KontrolGecmisi;
