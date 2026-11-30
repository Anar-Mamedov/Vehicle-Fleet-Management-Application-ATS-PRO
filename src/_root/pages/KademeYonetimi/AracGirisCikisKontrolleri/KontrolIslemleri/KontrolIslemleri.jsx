import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FormProvider } from "react-hook-form";
import { Button, Dropdown, Pagination, Spin } from "antd";
import { ArrowRightOutlined, DeleteOutlined, EllipsisOutlined, EyeOutlined, PlusOutlined, StopOutlined } from "@ant-design/icons";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../hooks/FormattedNumber";
import PageSizeSelect from "../../../../components/table/PageSizeSelect";
import { GetDraftRecordsService } from "../../../../../api/services/aracKontrol/checkRecordServices";
import GorunumSecici, { GORUNUM, getStoredGorunum } from "../../components/GorunumSecici";
import { TakipKartIzgarasi } from "../../components/TakipKarti";
import { cerceveButonStyle, menuButonStyle } from "../../components/islemButonStyles";
import { YENI_KONTROL_SABLON_STATE } from "../FormSablonlari/constants";
import { isIptalEdilebilir } from "../kontrolKaydi";
import { confirmKontrolIptal, confirmKontrolSil } from "../kayitIslemleri";
import useKontrolListesi from "../hooks/useKontrolListesi";
import useFormSablonlari from "../hooks/useFormSablonlari";
import KontrolFiltreleri from "../components/KontrolFiltreleri";
import KontrolTablosu from "../components/KontrolTablosu";
import KontrolDetayDrawer from "../components/KontrolDetayDrawer";
import { getKontrolSutunlari } from "../components/kontrolSutunlari";
import SablonSecModal from "./components/SablonSecModal";
import KontrolFormModal from "./components/KontrolFormModal";
import KontrolKarti from "./components/KontrolKarti";

const PAGE_SIZE_STORAGE_KEY = "kontrolIslemleriPageSize";
const GORUNUM_STORAGE_KEY = "kontrolIslemleriGorunum";
const COLUMN_STORAGE_PREFIX = "KontrolIslemleri";

// Tasarımdaki gibi liste bu ayın kontrolleriyle açılır
const DEFAULT_FILTER_VALUES = {
  sureFiltre: "buAy",
  tarihAraligi: null,
  lokasyonIds: [],
  durumFiltre: null,
  gecisKarariFiltre: null,
};

// Üstte KPI kutusu olmadığı için kart ve tablo gövdesi yüksekliği araç çubuğuna göre hesaplanır
const TABLO_YUKSEKLIGI = { kart: "calc(100vh - 200px)", govde: "calc(100vh - 340px)" };

const KAPALI_FORM = { open: false, sablonId: null, kayitId: null };
const KAPALI_DETAY = { open: false, kayitId: null };

// Kontrol işlemleri: başlatılmış ama tamamlanmamış (taslak, durum 4) kontroller ve yeni kontrol başlatma
const KontrolIslemleri = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [gorunum, setGorunum] = useState(() => getStoredGorunum(GORUNUM_STORAGE_KEY));
  const [sutunModalAcik, setSutunModalAcik] = useState(false);
  const [sablonSecAcik, setSablonSecAcik] = useState(false);
  const [kontrolForm, setKontrolForm] = useState(KAPALI_FORM);
  const [detay, setDetay] = useState(KAPALI_DETAY);

  const { sablonlar, loading: sablonlarYukleniyor, kontrolYonleri } = useFormSablonlari();
  const liste = useKontrolListesi({ listService: GetDraftRecordsService, defaultFilterValues: DEFAULT_FILTER_VALUES, pageSizeStorageKey: PAGE_SIZE_STORAGE_KEY });

  // Form Şablonları ekranındaki "Kontrol Başlat" bu ekranı şablon ID'siyle açar; state bir kez kullanılıp temizlenir
  const baslatilacakSablonId = location.state?.[YENI_KONTROL_SABLON_STATE];
  useEffect(() => {
    if (!baslatilacakSablonId) return;
    setKontrolForm({ open: true, sablonId: baslatilacakSablonId, kayitId: null });
    navigate(location.pathname, { replace: true, state: null });
  }, [baslatilacakSablonId, navigate, location.pathname]);

  const handleGorunumChange = (value) => {
    localStorage.setItem(GORUNUM_STORAGE_KEY, value);
    setGorunum(value);
  };

  const openDevamEt = (kayit) => setKontrolForm({ open: true, sablonId: null, kayitId: kayit.siraNo });

  const handleSablonSec = (sablonId) => {
    setSablonSecAcik(false);
    setKontrolForm({ open: true, sablonId, kayitId: null });
  };

  // Yeni taslak ilk sayfada görünür; güncellenen taslakta kullanıcı bulunduğu sayfada kalır, tamamlanan taslak listeden çıkar
  const handleKontrolKaydedildi = ({ yeniKayit, kayitCikti }) => {
    if (yeniKayit) {
      liste.refreshTableData();
      return;
    }
    liste.refreshCurrentPageData({ kayitCikti });
  };

  const handleKayitCikti = () => liste.refreshCurrentPageData({ kayitCikti: true });

  const renderIslemler = (kayit) => {
    const menu = {
      items: [
        { key: "detay", icon: <EyeOutlined />, label: t("detay") },
        { key: "iptal", icon: <StopOutlined />, label: t("kontroluIptalEt"), disabled: !isIptalEdilebilir(kayit) },
        { key: "sil", icon: <DeleteOutlined />, label: t("sil"), danger: true },
      ],
      onClick: ({ key }) => {
        if (key === "detay") setDetay({ open: true, kayitId: kayit.siraNo });
        if (key === "iptal") confirmKontrolIptal(kayit, handleKayitCikti);
        if (key === "sil") confirmKontrolSil(kayit, handleKayitCikti);
      },
    };

    return (
      <div className="flex" style={{ gap: "8px", alignItems: "center", justifyContent: "flex-end" }}>
        <Button style={cerceveButonStyle} onClick={() => openDevamEt(kayit)}>
          {t("devamEt")} <ArrowRightOutlined />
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
    width: 160,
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

  const sagTaraf = (
    <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
      <GorunumSecici value={gorunum} onChange={handleGorunumChange} />
      <Button className="btn primary-btn" onClick={() => setSablonSecAcik(true)}>
        <PlusOutlined /> {t("yeniKontrolBaslat")}
      </Button>
    </div>
  );

  return (
    <>
      <FormProvider {...liste.methods}>
        <KontrolFiltreleri
          searchTerm={liste.searchTerm}
          onSearchTermChange={liste.setSearchTerm}
          onSearch={liste.handleSearch}
          onSutunAyarlari={() => setSutunModalAcik(true)}
          sagTaraf={sagTaraf}
        />
      </FormProvider>

      {gorunum === GORUNUM.KART ? (
        // Kartlar kendi alanında kayar; sayfalama alt bantta tablo görünümüyle aynı yerde kalır
        <div
          style={{
            backgroundColor: "white",
            padding: "10px",
            height: TABLO_YUKSEKLIGI.kart,
            borderRadius: "8px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ flex: 1, minHeight: 0, overflow: "auto" }}>
            <Spin spinning={liste.loading}>
              <TakipKartIzgarasi bos={!liste.loading && liste.data.length === 0}>
                {liste.data.map((kayit) => (
                  <KontrolKarti key={kayit.key} kayit={kayit} kontrolYonu={kontrolYonleri[kayit.formId]} islemler={renderIslemler(kayit)} onPlakaTikla={openDevamEt} />
                ))}
              </TakipKartIzgarasi>
            </Spin>
          </div>
          <div style={{ paddingTop: "10px", borderTop: "1px solid #f0f0f0" }}>{tableFooter()}</div>
        </div>
      ) : (
        <KontrolTablosu
          initialColumns={getKontrolSutunlari({ gecmis: false, kontrolYonleri, onPlakaTikla: openDevamEt })}
          islemColumn={islemColumn}
          data={liste.data}
          loading={liste.loading}
          footer={tableFooter}
          storageKeyPrefix={COLUMN_STORAGE_PREFIX}
          sutunModalAcik={sutunModalAcik}
          onSutunModalKapat={() => setSutunModalAcik(false)}
          yukseklik={TABLO_YUKSEKLIGI}
        />
      )}

      <SablonSecModal open={sablonSecAcik} sablonlar={sablonlar} loading={sablonlarYukleniyor} onClose={() => setSablonSecAcik(false)} onSec={handleSablonSec} />

      <KontrolFormModal
        open={kontrolForm.open}
        sablonId={kontrolForm.sablonId}
        kayitId={kontrolForm.kayitId}
        onClose={() => setKontrolForm(KAPALI_FORM)}
        onSaved={handleKontrolKaydedildi}
      />

      <KontrolDetayDrawer open={detay.open} kayitId={detay.kayitId} onClose={() => setDetay(KAPALI_DETAY)} />
    </>
  );
};

export default KontrolIslemleri;
