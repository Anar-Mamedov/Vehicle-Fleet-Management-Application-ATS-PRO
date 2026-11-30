import { Modal } from "antd";
import { t } from "i18next";
import { CancelRecordItemByIdService, DeleteRecordItemByIdService } from "../../../../api/services/aracKontrol/checkRecordServices";
import { showApiBasariMesaji, showApiHataMesaji } from "../../../../utils/apiMesajlari";
import { isBasariliYanit } from "./apiYardimcilari";

const islemiCalistir = async (service, onBasarili) => {
  try {
    const response = await service();
    if (!isBasariliYanit(response)) {
      showApiHataMesaji(response);
      return;
    }
    showApiBasariMesaji(response);
    onBasarili();
  } catch (error) {
    showApiHataMesaji(error);
  }
};

// İptal yalnızca geçiş kararı false olan kayıtta yapılır; kayıt durum 3 olur, sonuçları silinmez
export const confirmKontrolIptal = (kayit, onBasarili) => {
  Modal.confirm({
    title: t("kontrolIptalOnay", { plaka: kayit.plaka || "" }),
    content: t("kontrolIptalAciklama"),
    okText: t("evet"),
    cancelText: t("hayir"),
    okButtonProps: { danger: true },
    onOk: () => islemiCalistir(() => CancelRecordItemByIdService(kayit.siraNo), onBasarili),
  });
};

// Silme kaydı ve bağlı tüm sonuçlarını kalıcı olarak siler
export const confirmKontrolSil = (kayit, onBasarili) => {
  Modal.confirm({
    title: t("kontrolSilOnay", { plaka: kayit.plaka || "" }),
    content: t("kontrolSilAciklama"),
    okText: t("evet"),
    cancelText: t("hayir"),
    okButtonProps: { danger: true },
    onOk: () => islemiCalistir(() => DeleteRecordItemByIdService([kayit.siraNo]), onBasarili),
  });
};
