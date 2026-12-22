import React, { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { t } from "i18next";
import { Button, Empty, Input, Modal, Table, Tag } from "antd";
import { LuSearch } from "react-icons/lu";
import styled from "styled-components";
import { GetVehiclePlateHistoryService } from "../../../../../../../api/services/vehicles/vehicles/services";
import { getApiMesaji, showApiHataMesaji } from "../../../../../../../utils/apiMesajlari";
import FormattedDate, { formatDateByLocale } from "../../../../../../components/FormattedDate";
import KartBolumu from "../../../../vehicles/components/AracKarti/KartBolumu";
import { KART_PENCERESI_STILLERI, RENKLER } from "../../../../vehicles/components/AracKarti/aracKartiTemasi";
import PlakaDegistirModal from "./PlakaDegistirModal";
import { buildPlakaGecmisi, filterPlakaGecmisi } from "./plakaGecmisi";

const AltBaslik = styled.div`
  font-size: 13px;
  font-weight: 400;
  color: ${RENKLER.slate500};
`;

const AramaAlani = styled(Input)`
  && {
    margin-bottom: 16px;
  }
`;

// Uygulamanın pencere başlığı beyaz zeminlidir; gri pencerede şerit gibi durmasın diye saydam yapılır
const PENCERE_STILLERI = { ...KART_PENCERESI_STILLERI, header: { backgroundColor: "transparent" } };

// Aracın plaka geçmişi; plaka değişikliği satırdaki "Değiştir" ile (geçmiş boşsa tablodaki düğmeyle) açılır.
const PlakaDegisimleri = ({ visible, onClose, id, plaka, onPlakaChange }) => {
  const [gecmis, setGecmis] = useState([]);
  const [loading, setLoading] = useState(false);
  const [yuklemeHatasi, setYuklemeHatasi] = useState(null);
  const [arama, setArama] = useState("");
  const [degistirAcik, setDegistirAcik] = useState(false);

  const fetchGecmis = useCallback(async () => {
    const showYuklemeHatasi = (kaynak) => {
      setYuklemeHatasi(kaynak);
      showApiHataMesaji(kaynak);
    };

    setLoading(true);
    setYuklemeHatasi(null);
    try {
      const response = await GetVehiclePlateHistoryService(id);
      if (Array.isArray(response.data)) {
        setGecmis(buildPlakaGecmisi(response.data));
      } else {
        showYuklemeHatasi(response);
      }
    } catch (error) {
      showYuklemeHatasi(error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (visible) fetchGecmis();
  }, [visible, fetchGecmis]);

  const filtrelenmisGecmis = useMemo(() => filterPlakaGecmisi(gecmis, arama), [gecmis, arama]);

  const openDegistir = () => setDegistirAcik(true);

  const handleChanged = (yeniPlaka) => {
    fetchGecmis();
    onPlakaChange?.(yeniPlaka);
  };

  const columns = [
    { title: t("eskiPlaka"), dataIndex: "eskiPlaka", key: "eskiPlaka", width: 105, ellipsis: true },
    { title: t("yeniPlaka"), dataIndex: "yeniPlaka", key: "yeniPlaka", width: 105, ellipsis: true },
    { title: t("baslangic"), dataIndex: "degisimTarih", key: "degisimTarih", width: 95, render: (tarih) => <FormattedDate date={tarih} /> },
    {
      title: t("bitis"),
      dataIndex: "bitisTarih",
      key: "bitisTarih",
      width: 95,
      render: (tarih, kayit) => (kayit.aktif ? t("aktif") : formatDateByLocale(tarih)),
    },
    { title: t("neden"), dataIndex: "neden", key: "neden", width: 200, ellipsis: true },
    { title: t("aciklama"), dataIndex: "aciklama", key: "aciklama", width: 165, ellipsis: true },
    { title: t("degistiren"), dataIndex: "degistiren", key: "degistiren", width: 125, ellipsis: true },
    {
      title: t("durum"),
      dataIndex: "aktif",
      key: "durum",
      width: 105,
      render: (aktif) => <Tag color={aktif ? "success" : "default"}>{aktif ? t("aktifKayit") : t("gecmisKayit")}</Tag>,
    },
    {
      title: t("islem"),
      key: "islem",
      width: 95,
      fixed: "right",
      render: () => (
        <Button type="primary" size="small" onClick={openDegistir}>
          {t("degistir")}
        </Button>
      ),
    },
  ];

  const renderBosTablo = () => {
    if (loading) return " ";
    if (gecmis.length > 0) return t("kayitBulunamadi");
    // Geçmiş yüklenemediyse (ör. yetki yok) "değişiklik yapılmamış" denmez, backend'in mesajı gösterilir
    if (yuklemeHatasi) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={getApiMesaji(yuklemeHatasi) || false} />;

    return (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t("plakaDegisimiYok")}>
        <Button type="primary" onClick={openDegistir}>
          {t("plakaDegistir")}
        </Button>
      </Empty>
    );
  };

  return (
    <>
      <Modal
        title={
          <>
            {t("plakaDegisimListesi")}
            {plaka && ` [${plaka}]`}
            <AltBaslik>{t("plakaDegisimListesiAciklama")}</AltBaslik>
          </>
        }
        open={visible}
        onCancel={onClose}
        maskClosable={false}
        width={1200}
        styles={PENCERE_STILLERI}
        footer={
          <Button className="btn btn-min cancel-btn" onClick={onClose}>
            {t("kapat")}
          </Button>
        }
      >
        <KartBolumu>
          <AramaAlani
            allowClear
            prefix={<LuSearch color={RENKLER.slate400} />}
            placeholder={t("plakaDegisimAramaPlaceholder")}
            value={arama}
            onChange={(event) => setArama(event.target.value)}
          />
          <Table
            rowKey="siraNo"
            columns={columns}
            dataSource={filtrelenmisGecmis}
            loading={loading}
            pagination={false}
            size="small"
            scroll={{ x: 1090 }}
            locale={{ emptyText: renderBosTablo() }}
          />
        </KartBolumu>
      </Modal>

      {degistirAcik && <PlakaDegistirModal aracId={id} mevcutPlaka={plaka} onClose={() => setDegistirAcik(false)} onChanged={handleChanged} />}
    </>
  );
};

PlakaDegisimleri.propTypes = {
  visible: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
  plaka: PropTypes.string,
  onPlakaChange: PropTypes.func,
};

export default PlakaDegisimleri;
