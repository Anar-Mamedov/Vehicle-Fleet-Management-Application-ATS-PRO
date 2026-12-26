import React, { useMemo } from "react";
import PropTypes from "prop-types";
import ArizaBildirimiDetayi from "../../../BakimVeOnarim/ArizaBildirimleri/Update/EditDrawer";
import IsDetayiModal from "../../../KademeYonetimi/KademeIsEmirleri/atananIsler/IsDetayiModal";
import MalzemeTalepDetayDrawer from "../../../KademeYonetimi/MalzemeTalepleriTakipPaneli/components/MalzemeTalepDetayDrawer";
import DetailUpdate from "../../../vehicles-control/vehicle-detail/DetailUpdate";
import ServisDetayi from "../../../vehicles-control/ServisIslemleri/Update/EditDrawer";
import { ONAY_TIPI, getOnayDetayTipi } from "../onayDetaylari";

// Onay satırının ilgili kaydını, türüne ait mevcut detay ekranında açar; ekran kaydı kayitId ile kendi GetById servisinden okur
const OnayKaydiDetayi = ({ kayit, selectedRows, onClose, onRefresh }) => {
  const kayitId = kayit?.kayitId ?? null;
  // Servis ve arıza ekranları selectedRow referansı değişince kaydı yeniden okuduğu için nesne sabit tutulur
  const selectedRow = useMemo(() => ({ key: kayitId, siraNo: kayitId }), [kayitId]);

  switch (getOnayDetayTipi(kayit)) {
    case ONAY_TIPI.LOKASYON_TRANSFERI:
      return <DetailUpdate isOpen selectedId={kayitId} selectedRows1={selectedRows} onClose={onClose} onSuccess={onRefresh} />;
    case ONAY_TIPI.ARIZA_SERVIS_AKTARIMI:
      return <ArizaBildirimiDetayi drawerVisible selectedRow={selectedRow} onDrawerClose={onClose} onRefresh={onRefresh} />;
    case ONAY_TIPI.IS_TAMAMLAMA:
      return <IsDetayiModal open readOnly isId={kayitId} onClose={onClose} onChange={onRefresh} />;
    case ONAY_TIPI.MALZEME_TALEBI:
      return <MalzemeTalepDetayDrawer open satir={selectedRow} onClose={onClose} />;
    case ONAY_TIPI.SERVIS_TAMAMLAMA:
      return <ServisDetayi drawerVisible selectedRow={selectedRow} onDrawerClose={onClose} onRefresh={onRefresh} />;
    default:
      return null;
  }
};

OnayKaydiDetayi.propTypes = {
  kayit: PropTypes.shape({
    kayitId: PropTypes.number,
    onayTipId: PropTypes.number,
  }),
  selectedRows: PropTypes.arrayOf(PropTypes.object),
  onClose: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default OnayKaydiDetayi;
