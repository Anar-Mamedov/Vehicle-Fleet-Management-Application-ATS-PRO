import React, { useState } from "react";
import PropTypes from "prop-types";
import { t } from "i18next";
import {
  LuBanknote,
  LuBoxes,
  LuChevronDown,
  LuClipboardCheck,
  LuDisc,
  LuFileText,
  LuIdCard,
  LuMapPinned,
  LuPackage,
  LuRectangleEllipsis,
  LuShieldCheck,
  LuShoppingCart,
  LuUserCog,
  LuWrench,
} from "react-icons/lu";
import { Dropdown } from "antd";
import { DetayButonu } from "../../vehicles/components/AracKarti/AracKartiStilleri";
import Ruhsat from "./modals/ruhsat/Ruhsat";
import Ekspertiz from "./modals/ekspertiz/Ekspertiz";
import Teknik from "./modals/teknik/Teknik";
import Satinalma from "./modals/satinalma/Satinalma";
import Satis from "./modals/satis/Satis";
import Garanti from "./modals/garanti/Garanti";
import TasitKarti from "./modals/tasit-karti/TasitKarti";
import Kapasite from "./modals/kapasite/Kapasite";
import Aksesuar from "./modals/aksesuar/Aksesuar";
import Surucu from "./modals/surucu/Surucu";
import Lokasyonlar from "./modals/lokasyon/Surucu";
import PlakaDegisimleri from "./modals/plaka/PlakaDegisimleri";
// import Lastik from "./modals/lastik/Lastik";
import AksYapilandirma from "../../../LastikYonetimi/LastikIslemleri/Update/EditDrawer.jsx";

const menuIkonStyle = { fontSize: 16, color: "#94a3b8" };

const DetailInfo = ({ id, plaka, refreshVehicleData, selectedRowsData }) => {
  const [selectedItem, setSelectedItem] = useState(null);

  const items = [
    {
      label: t("ruhsatBilgileri"),
      key: "1",
      icon: <LuFileText style={menuIkonStyle} />,
    },
    {
      label: t("teknikBilgiler"),
      key: "2",
      icon: <LuWrench style={menuIkonStyle} />,
    },
    {
      label: t("ekspertizBilgiler"),
      key: "4",
      icon: <LuClipboardCheck style={menuIkonStyle} />,
    },
    {
      label: t("lastikBilgiler"),
      key: "11",
      icon: <LuDisc style={menuIkonStyle} />,
    },
    {
      label: t("aracSuruculeri"),
      key: "3",
      icon: <LuUserCog style={menuIkonStyle} />,
    },
    {
      label: t("lokasyonDegisiklikleri"),
      key: "13",
      icon: <LuMapPinned style={menuIkonStyle} />,
    },
    {
      label: t("plakaDegisimleri"),
      key: "14",
      icon: <LuRectangleEllipsis style={menuIkonStyle} />,
    },

    {
      label: t("garantiBilgiler"),
      key: "8",
      icon: <LuShieldCheck style={menuIkonStyle} />,
    },

    {
      label: t("tasitKartiYetkiBelgeleri"),
      key: "9",
      icon: <LuIdCard style={menuIkonStyle} />,
    },
    {
      label: t("aksesuarlar"),
      key: "6",
      icon: <LuPackage style={menuIkonStyle} />,
    },

    {
      label: t("kapasiteBilgiler"),
      key: "10",
      icon: <LuBoxes style={menuIkonStyle} />,
    },

    // {
    //   label: t("ustYapiBilgiler"),
    //   key: "5",
    //   icon: <ApartmentOutlined className="text-info" />,
    // },

    {
      label: t("satinalmaKiralamaBilgiler"),
      key: "7",
      icon: <LuShoppingCart style={menuIkonStyle} />,
    },

    {
      label: t("aracSatisBilgiler"),
      key: "12",
      icon: <LuBanknote style={menuIkonStyle} />,
    },
  ];

  const menuProps = {
    items,
    onClick: (e) => setSelectedItem(e.key),
  };

  const renderModal = () => {
    switch (selectedItem) {
      case "1":
        return <Ruhsat visible={selectedItem === "1"} onClose={() => setSelectedItem(null)} id={id} />;
      case "2":
        return <Teknik visible={selectedItem === "2"} onClose={() => setSelectedItem(null)} id={id} />;
      case "3":
        return <Surucu visible={selectedItem === "3"} onClose={() => setSelectedItem(null)} id={id} refreshVehicleData={refreshVehicleData} />;
      case "4":
        return <Ekspertiz visible={selectedItem === "4"} onClose={() => setSelectedItem(null)} id={id} />;
      // case "5":
      //     return (
      //       <UstYapi
      //         visible={selectedItem === "5"}
      //         onClose={() => setSelectedItem(null)}
      //         id={id}
      //       />
      //     );
      case "6":
        return <Aksesuar visible={selectedItem === "6"} onClose={() => setSelectedItem(null)} id={id} />;
      case "7":
        return <Satinalma visible={selectedItem === "7"} onClose={() => setSelectedItem(null)} id={id} />;
      case "8":
        return <Garanti visible={selectedItem === "8"} onClose={() => setSelectedItem(null)} id={id} />;
      case "9":
        return <TasitKarti visible={selectedItem === "9"} onClose={() => setSelectedItem(null)} id={id} />;
      case "10":
        return <Kapasite visible={selectedItem === "10"} onClose={() => setSelectedItem(null)} id={id} />;
      case "11":
        return (
          <AksYapilandirma
            drawerVisible={selectedItem === "11"}
            onDrawerClose={() => setSelectedItem(null)}
            selectedRow={{ aracId: selectedRowsData[0].key, aksId: selectedRowsData[0].aksId, plaka: selectedRowsData[0].plaka, marka: selectedRowsData[0].marka }}
            onRefresh={refreshVehicleData}
          />
        );
      case "12":
        return <Satis visible={selectedItem === "12"} onClose={() => setSelectedItem(null)} id={id} />;
      case "13":
        return <Lokasyonlar visible={selectedItem === "13"} onClose={() => setSelectedItem(null)} id={id} refreshVehicleData={refreshVehicleData} />;
      case "14":
        return <PlakaDegisimleri visible={selectedItem === "14"} onClose={() => setSelectedItem(null)} id={id} plaka={plaka} onPlakaChange={() => refreshVehicleData()} />;
      // default:
      //     return null;
    }
  };

  return (
    <>
      <Dropdown menu={menuProps} placement="bottomRight">
        <DetayButonu icon={<LuChevronDown />} iconPosition="end">
          {t("detayBilgiler")}
        </DetayButonu>
      </Dropdown>
      {selectedItem && renderModal()}
    </>
  );
};

DetailInfo.propTypes = {
  id: PropTypes.string,
  plaka: PropTypes.string,
  refreshVehicleData: PropTypes.func,
  selectedRowsData: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      aksId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      plaka: PropTypes.string,
      marka: PropTypes.string,
    })
  ),
};

export default DetailInfo;
