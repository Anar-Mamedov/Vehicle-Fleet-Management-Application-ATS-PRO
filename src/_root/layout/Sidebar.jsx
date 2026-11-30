import React from "react";
import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Modal, Typography, Input } from "antd";
import {
  PieChartOutlined,
  CarOutlined,
  EnvironmentOutlined,
  SettingOutlined,
  ScheduleOutlined,
  SafetyOutlined,
  CreditCardOutlined,
  WarningOutlined,
  KeyOutlined,
  SyncOutlined,
  AuditOutlined,
  DashboardOutlined,
  SlidersOutlined,
  ToolOutlined,
  ClockCircleOutlined,
  AlertOutlined,
  ContainerOutlined,
  PartitionOutlined,
  TagOutlined,
  LoginOutlined,
  LogoutOutlined,
  SwapOutlined,
  HistoryOutlined,
  HomeOutlined,
  LineChartOutlined,
  AreaChartOutlined,
  BarChartOutlined,
  TrophyOutlined,
  BankOutlined,
  UserOutlined,
  TeamOutlined,
  BranchesOutlined,
  CheckSquareOutlined,
  BookOutlined,
  AppstoreOutlined,
  UsergroupAddOutlined,
  FileTextOutlined,
  ApartmentOutlined,
  FieldTimeOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import { MdOutlineSystemUpdateAlt } from "react-icons/md";
import { LuWarehouse } from "react-icons/lu";
import { FaGears } from "react-icons/fa6";
import { GiAutoRepair } from "react-icons/gi";
import { HiOutlineDocumentReport, HiOutlineClipboardList } from "react-icons/hi";
import i18n, { t } from "i18next";
import Draggable from "react-draggable";
import Ayarlar from "../pages/Ayarlar/Ayarlar";
import versionData from "../../version.json";
import { GetClientModulesService } from "../../api/services/clientInfo/services";

import PropTypes from "prop-types";
const { Text } = Typography;

export const MENU_MODULE_BY_KEY = {
  1: "yonetimPaneli",
  2: "filoYonetimi",
  3: "arac",
  4: "yakitGirisleri",
  6: "gorevTakibi",
  7: "sigortalar",
  8: "harcamalar",
  9: "kazalar",
  10: "cezalar",
  12: "hizliKmGuncelleme",
  14: "yakitTanimlari",
  19: "bakimServis",
  20: "periyodikBakimlar",
  21: "servisIslemleri",
  31: "stokMalzeme",
  32: "malzemeTanimlari",
  34: "cikisFisleri",
  35: "transferFisleri",
  38: "raporlar",
  39: "sistemTanimlari",
  40: "firmalar",
  41: "suruculer",
  42: "personeller",
  43: "servisTanimlari",
  44: "guzergahlar",
  45: "lastikTanimlari",
  46: "cezaTanimlari",
  47: "markaModeller",
  48: "sehirler",
  49: "isKartlari",
  50: ["genel", "yonetim"],
  52: "kullaniciTanimlari",
  53: "kodYonetimi",
  121: "ekspertizler",
  3653: "aksTanimlari",
  401: "lokasyonlar",
  541: "onayAyarlari",
  542: "onayIslemleri",
  837: "depoTanimlari",
  "2bskfa": "hgsGecisIslemleri",
  "2v34789": "analizler",
  "3j2h4b5kj2h34": "girisFisleri",
  "3j4h5v34": "performansAnalizi",
  "3jh4b5j3h5": "maliyetAnalizi",
  "3jkh45": "yakitLimitleri",
  "4jk3l56": "lastikEnvanteri",
  "48ashjd6": "kiralikAraclar",
  "2435897xcv": "yakitIslemleri",
  "2980345df": "yakitAnalizi",
  "365df3": "lastikIslemleri",
  "373b24kj5hb": "malzemeHareketleri",
  "798asd5fasd": "hgsGecisUcretleri",
  document_management: "dokumanYonetimi",
  "ds897g6": "lastikYonetimi",
  "extremes-analysis": "enlerAnalizi",
  haritalar: "harita",
  ikameAracYonetimi1: "ikameAraclar",
  kj234h5b: "hasarTakibi",
  kjh564bg34511: "arizaBildirimleri",
  l23jkhb4: "talepYonetimi",
  // Backend "operasyonAnalizi" modülünü tanımlayana kadar üst menünün ("analizler") yetkisiyle görünür.
  "operation-analysis": ["operasyonAnalizi", "analizler"],
  "kademe-yonetimi": "kademeYonetimi",
  "kademe-tanimlari": "kademeTanimlari",
  "kademe-is-emirleri": "isEmirleri",
  // Backend takip paneli modüllerini tanımlayana kadar üst menünün ("kademeYonetimi") yetkisiyle görünür.
  "kademe-is-takip-paneli": ["kademeIsTakipPaneli", "kademeYonetimi"],
  "malzeme-talepleri-takip-paneli": ["malzemeTalepleriTakipPaneli", "kademeYonetimi"],
  // Backend araç giriş/çıkış kontrol modüllerini tanımlayana kadar üst menünün ("kademeYonetimi") yetkisiyle görünür.
  "arac-giris-cikis-kontrolleri": ["aracGirisCikisKontrolleri", "kademeYonetimi"],
  "kontrol-islemleri": ["kontrolIslemleri", "kademeYonetimi"],
  "kontrol-gecmisi": ["kontrolGecmisi", "kademeYonetimi"],
  "form-sablonlari": ["formSablonlari", "kademeYonetimi"],
  role_definitions: ["rolTanimlari", "yonetim"],
  settings_modal_trigger: "ayarlar",
};

const hasModuleAccess = (moduleNames, availableModuleNames) => {
  if (Array.isArray(moduleNames)) {
    return moduleNames.some((moduleName) => availableModuleNames.has(moduleName));
  }

  return Boolean(moduleNames) && availableModuleNames.has(moduleNames);
};

export const filterMenuItemsByModules = (menuItems, availableModuleNames) => {
  return menuItems
    .map((item) => {
      if (item.type === "group") {
        return item;
      }

      const hasChildren = Array.isArray(item.children) && item.children.length > 0;

      if (hasChildren) {
        const moduleName = MENU_MODULE_BY_KEY[item.key];

        if (moduleName && !hasModuleAccess(moduleName, availableModuleNames)) {
          return null;
        }

        const visibleChildren = filterMenuItemsByModules(item.children, availableModuleNames);

        return visibleChildren.length > 0 ? { ...item, children: visibleChildren } : null;
      }

      const moduleName = MENU_MODULE_BY_KEY[item.key];
      return hasModuleAccess(moduleName, availableModuleNames) ? item : null;
    })
    .filter(Boolean);
};

export const removeEmptyMenuGroups = (menuItems) => {
  return menuItems.filter((item, index) => {
    if (item.type !== "group") {
      return true;
    }

    for (let nextIndex = index + 1; nextIndex < menuItems.length; nextIndex += 1) {
      if (menuItems[nextIndex].type === "group") {
        return false;
      }

      return true;
    }

    return false;
  });
};

// Label içeriğinden düz metin çıkarır
const getItemLabelText = (label) => {
  if (typeof label === "string") {
    return label;
  }
  if (React.isValidElement(label)) {
    const children = label.props?.children;
    if (typeof children === "string") return children;
    if (Array.isArray(children)) {
      return children.filter((c) => typeof c === "string").join(" ");
    }
  }
  return "";
};

// Eşleşen metni <mark> ile vurgular, kalan kısmı düz metin bırakır
const highlightText = (text, term) => {
  const lower = text.toLowerCase();
  const lowerTerm = term.toLowerCase();
  const parts = [];
  let start = 0;
  let idx = lower.indexOf(lowerTerm, start);
  let key = 0;
  while (idx !== -1) {
    if (idx > start) parts.push(text.slice(start, idx));
    parts.push(
      <mark key={`hl-${key++}`} className="sidebar-search-hl">
        {text.slice(idx, idx + term.length)}
      </mark>
    );
    start = idx + term.length;
    idx = lower.indexOf(lowerTerm, start);
  }
  if (start < text.length) parts.push(text.slice(start));
  return parts;
};

// Etiketin (string ya da <Link>) iç metnini koruyarak vurgulu sürümünü üretir
const highlightLabel = (label, term) => {
  if (!term) return label;
  if (typeof label === "string") return highlightText(label, term);
  if (React.isValidElement(label)) {
    const children = label.props?.children;
    if (typeof children === "string") {
      return React.cloneElement(label, { ...label.props }, highlightText(children, term));
    }
  }
  return label;
};

// Çocuğu olan (alt menü) tüm öğelerin key'lerini özyinelemeli toplar
const collectParentKeys = (nodes) => {
  const keys = [];
  const walk = (arr) => {
    arr.forEach((n) => {
      if (Array.isArray(n.children) && n.children.length > 0) {
        keys.push(n.key);
        walk(n.children);
      }
    });
  };
  walk(nodes);
  return keys;
};

// Menü öğelerini arama terimine göre filtreler ve eşleşen metni vurgular
const filterMenuItems = (menuItems, term) => {
  if (!term) return menuItems;
  const lower = term.toLowerCase();

  const recurse = (item) => {
    // Bölüm başlıkları ve ayraçlar arama sırasında gizlenir
    if (item.type === "group" || item.type === "divider") {
      return null;
    }

    const labelText = getItemLabelText(item.label).toLowerCase();
    const selfMatched = labelText.includes(lower);
    let matched = selfMatched;

    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
    const newItem = { ...item };
    if (hasChildren) {
      const filteredChildren = item.children.map(recurse).filter(Boolean);
      if (filteredChildren.length > 0) {
        newItem.children = filteredChildren;
        matched = true;
      } else {
        delete newItem.children;
      }
    }

    if (selfMatched) {
      newItem.label = highlightLabel(item.label, term);
    }

    return matched ? newItem : null;
  };

  return menuItems.map(recurse).filter(Boolean);
};

// Menü gruplarına (children içeren) görünür alt menü sayısını ekler
const addCountBadges = (menuItems) => {
  if (!Array.isArray(menuItems)) return menuItems;

  return menuItems.map((item) => {
    const hasChildren = Array.isArray(item.children) && item.children.length > 0;
    if (!hasChildren) return { ...item };

    const childrenWithBadges = addCountBadges(item.children);
    const count = childrenWithBadges.length;

    const badgeStyle = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minWidth: 18,
      height: 18,
      padding: "0 4px",
      fontSize: 12,
      lineHeight: 1,
      color: "#fff",
      backgroundColor: "#1677ff",
      borderRadius: 9,
      marginLeft: 8,
    };

    const labelText = getItemLabelText(item.label) || item.label;

    return {
      ...item,
      children: childrenWithBadges,
      label: (
        <span style={{ display: "flex", alignItems: "center", width: "100%" }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{labelText}</span>
          <span style={badgeStyle}>{count}</span>
        </span>
      ),
    };
  });
};

const Sidebar = ({ collapsed }) => {
  const location = useLocation();
  const draggleRef = useRef(null);
  const searchInputRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(true);
  const [bounds, setBounds] = useState({
    left: 0,
    top: 0,
    bottom: 0,
    right: 0,
  });
  const [searchValue, setSearchValue] = useState("");
  const [clientModules, setClientModules] = useState(null);

  useEffect(() => {
    let ignore = false;

    GetClientModulesService()
      .then((response) => {
        if (!ignore) {
          setClientModules(Array.isArray(response.data) ? response.data : []);
        }
      })
      .catch(() => {
        if (!ignore) {
          setClientModules([]);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const showModal = React.useCallback(() => {
    setOpen(true);
  }, []);

  const items = React.useMemo(
    () => [
      {
        key: "1",
        icon: <PieChartOutlined />,
        label: <Link to={"/"}>{t("dashboard")}</Link>,
      },
      {
        key: "sec-operations",
        type: "group",
        label: t("menuSectionOperations"),
      },
      {
        key: "2",
        icon: <CarOutlined />,
        label: t("filoYonetimi"),
        children: [
          {
            key: "3",
            icon: <CarOutlined />,
            label: <Link to={"/araclar"}>{t("araclar")}</Link>,
          },
          /* {
            key: "4",
            label: <Link to={"/yakit-islemleri"}>{t("yakitIslemleri")}</Link>,
          }, */
          {
            key: "6",
            icon: <ScheduleOutlined />,
            label: <Link to={"/sefer-islemleri"}>{t("operasyonTakibi")}</Link>,
          },
          {
            key: "7",
            icon: <SafetyOutlined />,
            label: <Link to={"/sigorta-islemleri"}>{t("sigortalar")}</Link>,
          },
          {
            key: "8",
            icon: <CreditCardOutlined />,
            label: <Link to={"/harcama-islemleri"}>{t("harcamalar")}</Link>,
          },
          {
            key: "9",
            icon: <WarningOutlined />,
            label: <Link to={"/kaza-islemleri"}>{t("kazalar")}</Link>,
          },
          {
            key: "10",
            icon: <AlertOutlined />,
            label: <Link to={"/ceza-islemleri"}>{t("cezalar")}</Link>,
          },
          /* {
            key: "kj234h5b",
            label: <Link to={"/hasar-takibi"}>{t("hasarTakibi")}</Link>,
          }, */
          /* {
            key: "3jkh45",
            label: <Link to={"/yakit-limitleri"}>{t("yakitLimitleri")}</Link>,
          }, */
          {
            key: "48ashjd6",
            icon: <KeyOutlined />,
            label: <Link to={"/kiralik-araclar"}>{t("kiralikAraclar")}</Link>,
          },
          {
            key: "ikameAracYonetimi1",
            icon: <SyncOutlined />,
            label: <Link to={"/ikame-arac-yonetimi"}>{t("ikameAraclar")}</Link>,
          },
          {
            key: "121",
            icon: <AuditOutlined />,
            label: <Link to={"/ekspertizler"}>{t("ekspertizler")}</Link>,
          },
          {
            key: "12",
            icon: <DashboardOutlined />,
            label: <Link to={"/hizli-km-guncelleme"}>{t("hizliKmGuncelleme")}</Link>,
          },
        ],
      },
      {
        key: "2435897xcv",
        icon: <CarOutlined />,
        label: t("yakitIslemleri"),
        children: [
          {
            key: "4",
            icon: <ContainerOutlined />,
            label: <Link to={"/yakit-islemleri"}>{t("yakitGirisleri")}</Link>,
          },
          {
            key: "3jkh45",
            icon: <SlidersOutlined />,
            label: <Link to={"/yakit-limitleri"}>{t("yakitLimitleri")}</Link>,
          },
          {
            key: "14",
            icon: <TagOutlined />,
            label: <Link to={"/yakit-tanimlari"}>{t("yakitTanimlari")}</Link>,
          },
        ],
      },
      {
        key: "19",
        icon: <GiAutoRepair />,
        label: t("bakim&ServisYonetimi"),
        children: [
          {
            key: "21",
            icon: <ToolOutlined />,
            label: <Link to={"/servis-islemleri"}>{t("servisIslemleri")}</Link>,
          },
          {
            key: "20",
            icon: <ClockCircleOutlined />,
            label: <Link to={"/Periodic-Maintenance"}>{t("periyodikBakimlar")}</Link>,
          },
          {
            key: "kj234h5b",
            icon: <WarningOutlined />,
            label: <Link to={"/hasar-takibi"}>{t("hasarTakibi")}</Link>,
          },
          {
            key: "kjh564bg34511",
            icon: <AlertOutlined />,
            label: <Link to={"/ariza-bildirimleri"}>{t("arizaBildirimleri")}</Link>,
          },
          /*  {
          key: "22",
          label: <Link to={"/sefer-islemleri"}>{t("randevuTakibi")}</Link>,
        }, */
          /* {
          key: "24",
          label: <Link to={"/malzeme-tanimlari"}>{t("atolyeTanimlari")}</Link>,
        }, */
        ],
      },
      {
        key: "kademe-yonetimi",
        icon: <ApartmentOutlined />,
        label: t("kademeYonetimi"),
        children: [
          {
            key: "kademe-tanimlari",
            icon: <TagOutlined />,
            label: <Link to={"/kademe-tanimlari"}>{t("kademeTanimlari")}</Link>,
          },
          {
            key: "kademe-is-emirleri",
            icon: <FileTextOutlined />,
            label: <Link to={"/kademe-is-emirleri"}>{t("kademeIsEmirleri")}</Link>,
          },
          {
            key: "kademe-is-takip-paneli",
            icon: <FieldTimeOutlined />,
            label: <Link to={"/kademe-is-takip-paneli"}>{t("kademeIsTakipPaneli")}</Link>,
          },
          {
            key: "malzeme-talepleri-takip-paneli",
            icon: <InboxOutlined />,
            label: <Link to={"/malzeme-talepleri-takip-paneli"}>{t("malzemeTalepleriTakipPaneli")}</Link>,
          },
          {
            key: "arac-giris-cikis-kontrolleri",
            icon: <SafetyOutlined />,
            label: t("aracGirisCikisKontrolleri"),
            children: [
              {
                key: "kontrol-islemleri",
                icon: <AppstoreOutlined />,
                label: <Link to={"/kontrol-islemleri"}>{t("kontrolIslemleri")}</Link>,
              },
              {
                key: "kontrol-gecmisi",
                icon: <HistoryOutlined />,
                label: <Link to={"/kontrol-gecmisi"}>{t("kontrolGecmisi")}</Link>,
              },
              {
                key: "form-sablonlari",
                icon: <BookOutlined />,
                label: <Link to={"/form-sablonlari"}>{t("formSablonlari")}</Link>,
              },
            ],
          },
        ],
      },
      {
        key: "ds897g6",
        icon: <FaGears />,
        label: t("lastikYonetimi"),
        children: [
          {
            key: "365df3",
            icon: <ToolOutlined />,
            label: <Link to={"/lastik-islemleri"}>{t("lastikIslemleri")}</Link>,
          },
          {
            key: "4jk3l56",
            icon: <AppstoreOutlined />,
            label: <Link to={"/lastik-envanteri"}>{t("lastikEnvanteri")}</Link>,
          },
          {
            key: "45",
            icon: <TagOutlined />,
            label: <Link to={"/lastik-tanimlari"}>{t("lastikTanimlari")}</Link>,
          },
          {
            key: "3653",
            icon: <PartitionOutlined />,
            label: <Link to={"/axle"}>{t("aksTanimlari")}</Link>,
          },
        ],
      },
      {
        key: "sec-inventory",
        type: "group",
        label: t("menuSectionInventory"),
      },
      {
        key: "31",
        icon: <LuWarehouse />,
        label: t("stok&malzemeYonetimi"),
        children: [
          {
            key: "32",
            icon: <TagOutlined />,
            label: <Link to={"/malzeme-tanimlari"}>{t("malzemeTanimlari")}</Link>,
          },
          {
            key: "3j2h4b5kj2h34",
            icon: <LoginOutlined />,
            label: <Link to={"/giris-fisleri"}>{t("girisFisleri")}</Link>,
          },
          /*  {
          key: "33",
          label: <Link to={"/giris-fisleri1"}>{t("Giris Fisleri Eski")}</Link>,
        }, */
          {
            key: "34",
            icon: <LogoutOutlined />,
            label: <Link to={"/cikis-fisleri"}>{t("cikisFisleri")}</Link>,
          },
          /* {
          key: "341",
          label: <Link to={"/cikis-fisleri1"}>{t("Cikis Fisleri Eski")}</Link>,
        }, */
          {
            key: "35",
            icon: <SwapOutlined />,
            label: <Link to={"/transferler"}>{t("transferFisleri")}</Link>,
          },
          /*  {
          key: "351",
          label: <Link to={"/transferler1"}>{t("Transferler Eski")}</Link>,
        }, */
          /* {
          key: "36",
          label: <Link to={"/hazirlaniyor"}>{t("talepler")}</Link>,
        }, */
          {
            key: "373b24kj5hb",
            icon: <HistoryOutlined />,
            label: <Link to={"/malzeme-hareketleri"}>{t("malzemeHareketleri")}</Link>,
          },
          /*  {
          key: "37",
          label: <Link to={"/hareketler"}>{t("Malzeme Hareketleri Eski")}</Link>,
        }, */
          {
            key: "837",
            icon: <HomeOutlined />,
            label: <Link to={"/malzeme-depo-tanimlari"}>{t("malzemeDepoTanimlari")}</Link>,
          },
        ],
      },
      {
        key: "2bskfa",
        icon: <HiOutlineDocumentReport />,
        label: <Link to={"/hgs-islem-takibi"}>{t("hgs&gecisIslemleri")}</Link>,
      },
      {
        key: "l23jkhb4",
        icon: <HiOutlineClipboardList />,
        label: <Link to={"/talep-yonetimi"}>{t("talepYonetimi")}</Link>,
      },
      {
        key: "haritalar",
        icon: <EnvironmentOutlined />,
        label: <Link to={"/haritalar"}>{t("harita")}</Link>,
      },
      /* {
      key: "13",
      icon: <BsFuelPump />,
      label: t("yakitYonetimi"),
      children: [
        {
          key: "14",
          label: <Link to={"/yakit-tanimlari"}>{t("tanimlar")}</Link>,
        },
        {
          key: "15",
          label: <Link to={"/yakit-giris-fisleri"}>{t("girişFişleri")}</Link>,
        },
        {
          key: "16",
          label: <Link to={"/yakit-cikis-fisleri"}>{t("çıkışFişleri")}</Link>,
        },
        {
          key: "17",
          label: <Link to={"/yakit-transferler"}>{t("transferler")}</Link>,
        },
        {
          key: "18",
          label: <Link to={"/yakit-hareketleri"}>{t("hareketler")}</Link>,
        },
        {
          key: "138",
          label: <Link to={"/"}>{t("yakitTanklari")}</Link>,
        },
      ],
    }, */

      {
        key: "sec-analysis",
        type: "group",
        label: t("menuSectionAnalysis"),
      },
      {
        key: "2v34789",
        icon: <FaGears />,
        label: t("analizler"),
        children: [
          {
            key: "2980345df",
            icon: <AreaChartOutlined />,
            label: <Link to={"/fuel-analysis"}>{t("yakitTuketimAnalizleri")}</Link>,
          },
          {
            key: "3j4h5v34",
            icon: <TrophyOutlined />,
            label: <Link to={"/performance-analysis"}>{t("performansAnalizleri")}</Link>,
          },
          {
            key: "3jh4b5j3h5",
            icon: <LineChartOutlined />,
            label: <Link to={"/cost-analysis"}>{t("maliyetAnalizleri")}</Link>,
          },
          {
            key: "extremes-analysis",
            icon: <TrophyOutlined />,
            label: <Link to={"/extremes-analysis"}>En’ler Analizi</Link>,
          },
          {
            key: "operation-analysis",
            icon: <BarChartOutlined />,
            label: <Link to={"/operation-analysis"}>{t("operasyonAnalizi")}</Link>,
          },
        ],
      },
      {
        key: "38",
        icon: <HiOutlineDocumentReport />,
        label: <Link to={"/raporlar"}>{t("raporlar")}</Link>,
      },
      {
        key: "sec-system",
        type: "group",
        label: t("menuSectionSystem"),
      },
      {
        key: "39",
        icon: <MdOutlineSystemUpdateAlt />,
        label: t("sistemTanimlari"),
        children: [
          {
            key: "401",
            icon: <EnvironmentOutlined />,
            label: <Link to={"/lokasyon-tanimlari"}>{t("lokasyonlar")}</Link>,
          },
          {
            key: "40",
            icon: <BankOutlined />,
            label: <Link to={"/firma-tanimlari"}>{t("firmalar")}</Link>,
          },
          {
            key: "41",
            icon: <UserOutlined />,
            label: <Link to={"/surucu-tanimlari"}>{t("suruculer")}</Link>,
          },
          {
            key: "42",
            icon: <TeamOutlined />,
            label: <Link to={"/personel-tanimlari"}>{t("personeller")}</Link>,
          },
          {
            key: "43",
            icon: <ToolOutlined />,
            label: <Link to={"/servis-tanimlari"}>{t("servisTanimlari")}</Link>,
          },

          {
            key: "44",
            icon: <BranchesOutlined />,
            label: <Link to={"/guzergah-tanimlari"}>{t("guzergahlar")}</Link>,
          },

          {
            key: "46",
            icon: <AlertOutlined />,
            label: <Link to={"/ceza-tanimlari"}>{t("cezaTanimlari")}</Link>,
          },
          {
            key: "47",
            icon: <CarOutlined />,
            label: <Link to={"/arac-marka-ve-model"}>{t("markaModel")}</Link>,
          },
          {
            key: "48",
            icon: <HomeOutlined />,
            label: <Link to={"/sehir-tanimlari"}>{t("sehirler")}</Link>,
          },
          {
            key: "49",
            icon: <CheckSquareOutlined />,
            label: <Link to={"/is-kartlari"}>{t("isKartlari")}</Link>,
          },
          {
            key: "798asd5fasd",
            icon: <CreditCardOutlined />,
            label: <Link to={"/hgs-gecis-ucretleri"}>{t("hgsGecisUcretleri")}</Link>,
          },
        ],
      },
      {
        key: "50",
        icon: <FaGears />,
        label: t("yonetim"),
        children: [
          {
            key: "document_management",
            icon: <FileTextOutlined />,
            label: <Link to={`/dokuman-yonetimi`}>{t("dokumanYonetimi")}</Link>,
          },
          {
            key: "52",
            icon: <UsergroupAddOutlined />,
            label: <Link to={`/user_definitions`}>{t("kullaniciTanimlari")}</Link>,
          },
          {
            key: "role_definitions",
            icon: <SafetyOutlined />,
            label: <Link to={`/rol-tanimlari`}>{t("rolTanimlari")}</Link>,
          },
          {
            key: "53",
            icon: <BookOutlined />,
            label: <Link to={`/kod-yonetimi`}>{t("kodYonetimi")}</Link>,
          },
          {
            key: "54",
            icon: <CheckSquareOutlined />,
            label: t("onaylar"),
            children: [
              {
                key: "542",
                icon: <CheckSquareOutlined />,
                label: <Link to={`/onaylama-islemleri`}>{t("onayIslemleri")}</Link>,
              },
              {
                key: "541",
                icon: <SettingOutlined />,
                label: <Link to={`/onayAyarlari`}>{t("onayAyarlari")}</Link>,
              },
            ],
          },
          {
            key: "settings_modal_trigger",
            icon: <SettingOutlined />,
            label: (
              <button
                type="button"
                onClick={showModal}
                style={{
                  background: "transparent",
                  border: 0,
                  padding: 0,
                  color: "inherit",
                  cursor: "pointer",
                  width: "100%",
                  textAlign: "left",
                  height: "100%",
                  display: "flex",
                  alignItems: "center"
                }}
              >
                {t("ayarlar") || "Ayarlar"}
              </button>
            ),
          },
          /*{
          key: "53874",
          label: t("aktarimlar"),
          children: [
            
            {
              key: "55",
              label: <Link to={"/arac-aktarim"}>{t("aracAktarim")}</Link>,
            },
            {
              key: "5asdasdasd5",
              label: <Link to={"/ceza-aktarim"}>{t("cezaAktarim")}</Link>,
            },
            {
              key: "5asdasdasd6",
              label: <Link to={"/kaza-aktarim"}>{t("kazaAktarim")}</Link>,
            },
            {
              key: "5asdasdasd7",
              label: <Link to={"/surucu-aktarim"}>{t("surucuAktarim")}</Link>,
            },
            {
              key: "5asdasdasd8",
              label: <Link to={"/km-aktarim"}>{t("kmAktarim")}</Link>,
            },
            
            {
              key: "5asdasdasd9",
              label: <Link to={"/hgs-aktarim"}>{t("hgsAktarim")}</Link>,
            },
          ],
        },*/
        ],
      },
    ],
    [i18n.language, showModal]
  );

  const authorizedItems = React.useMemo(() => {
    if (!Array.isArray(clientModules)) {
      return [];
    }

    const availableModuleNames = new Set(clientModules.map((module) => module.menuAdi).filter(Boolean));
    return removeEmptyMenuGroups(filterMenuItemsByModules(items, availableModuleNames));
  }, [clientModules, items]);

  const visibleItems = React.useMemo(() => filterMenuItems(authorizedItems, searchValue.trim()), [authorizedItems, searchValue]);
  const countedItems = React.useMemo(() => addCountBadges(visibleItems), [visibleItems]);

  const findActiveKeys = React.useCallback(() => {
    const findInItems = (path) => {
      for (const item of authorizedItems) {
        // Check if this item matches the path
        if (item.label?.props?.to === path) {
          return { menuKey: item.key, parentKeys: [] };
        }
        // Check children if they exist
        if (item.children) {
          for (const child of item.children) {
            if (child.label?.props?.to === path) {
              return { menuKey: child.key, parentKeys: [item.key] };
            }
            // Check nested children (3rd level)
            if (child.children) {
              for (const grandChild of child.children) {
                if (grandChild.label?.props?.to === path) {
                  return { menuKey: grandChild.key, parentKeys: [item.key, child.key] };
                }
              }
            }
          }
        }
      }
      // If we're at root path, return dashboard
      if (path === "/") {
        return { menuKey: "1", parentKeys: [] };
      }
      return { menuKey: null, parentKeys: [] };
    };

    return findInItems(location.pathname);
  }, [authorizedItems, location.pathname]);

  const { menuKey, parentKeys } = findActiveKeys();
  const [selectedKey, setSelectedKey] = useState(menuKey || "1");
  const [openKeys, setOpenKeys] = useState(parentKeys || []);

  useEffect(() => {
    const { menuKey, parentKeys } = findActiveKeys();
    // Aktif öğe her zaman geçerli route'u takip eder
    if (menuKey) {
      setSelectedKey(menuKey);
    }

    // Açık menü yönetimi: arama aktifken bunu arama efekti devralır
    if (searchValue.trim()) return;

    if (menuKey) {
      // Eğer ana sayfadaysa (/) tüm grupları kapat
      if (location.pathname === "/") {
        setOpenKeys([]);
      } else if (parentKeys && parentKeys.length > 0) {
        setOpenKeys(parentKeys);
      }
    } else {
      // Eğer menuKey bulunamazsa (geçersiz route vs.) tüm grupları kapat
      setOpenKeys([]);
    }
  }, [findActiveKeys, location.pathname, searchValue]);

  // Arama yapılırken eşleşen tüm grupları otomatik aç
  useEffect(() => {
    if (searchValue.trim()) {
      setOpenKeys(collectParentKeys(visibleItems));
    }
  }, [searchValue, visibleItems]);

  // Cmd/Ctrl+K ile arama kutusuna odaklan
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const handleOk = (e) => {
    console.log(e);
    setOpen(false);
  };

  const handleCancel = (e) => {
    console.log(e);
    setOpen(false);
  };

  const onStart = (_event, uiData) => {
    const { clientWidth, clientHeight } = window.document.documentElement;
    const targetRect = draggleRef.current?.getBoundingClientRect();
    if (!targetRect) {
      return;
    }
    setBounds({
      left: -targetRect.left + uiData.x,
      right: clientWidth - (targetRect.right - uiData.x),
      top: -targetRect.top + uiData.y,
      bottom: clientHeight - (targetRect.bottom - uiData.y),
    });
  };

  // Menü yapısından parent-child ilişkilerini dinamik olarak çıkartan fonksiyon
  const getMenuRelations = () => {
    const relations = {};
    const mainMenuKeys = [];

    authorizedItems.forEach((item) => {
      mainMenuKeys.push(item.key);
      if (item.children) {
        item.children.forEach((child) => {
          relations[child.key] = item.key; // child -> parent
          if (child.children) {
            child.children.forEach((grandChild) => {
              relations[grandChild.key] = child.key; // grandchild -> child
            });
          }
        });
      }
    });

    return { relations, mainMenuKeys };
  };

  const onOpenChange = (keys) => {
    // Eğer hiç açık menü yoksa
    if (keys.length === 0) {
      setOpenKeys([]);
      return;
    }

    const { relations, mainMenuKeys } = getMenuRelations();

    // İç içe menüler için kontrol - parent-child ilişkisi var mı?
    const hasNestedRelation = keys.some((key) => {
      const parentKey = relations[key];
      return parentKey && keys.includes(parentKey);
    });

    if (hasNestedRelation) {
      setOpenKeys(keys);
      return;
    }

    // Diğer durumlar için standart davranış
    const latestOpenKey = keys[keys.length - 1];

    // Ana menüler arasında geçiş yapılıyorsa sadece yeni olanı aç
    const isMainMenuSwitch = mainMenuKeys.includes(latestOpenKey) && openKeys.some((openKey) => mainMenuKeys.includes(openKey) && openKey !== latestOpenKey);

    if (isMainMenuSwitch) {
      setOpenKeys([latestOpenKey]);
    } else {
      setOpenKeys(keys);
    }
  };

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
        {/* Logo kısmı - sabit */}
        <div className="flex justify-center w-full py-20 text-center" style={{ flexShrink: 0, borderBottom: "1px solid rgba(148, 163, 184, 0.08)" }}>
          <Link to="/" style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "center", gap: "5px" }}>
            <img src="/images/logo_white.png" alt="ats logo" className="sidebar-logo" />
            <div style={{ marginBottom: "4px" }}>
              <Text style={{ color: "#ffffff", marginBottom: "20px", fontSize: collapsed ? "10px" : "14px" }}>v. {versionData.version}</Text>
            </div>
          </Link>
        </div>

        {/* Menü kısmı - scroll olabilir */}
        <div style={{ flex: 1, overflow: "auto" }} className="sidebar-menu-container">
          <div className="sidebar-search-wrap">
            <Input
              ref={searchInputRef}
              className="sidebar-search"
              size="small"
              allowClear
              placeholder={t("menuSearch")}
              value={searchValue || null}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setSearchValue("");
                  searchInputRef.current?.blur();
                }
              }}
            />
          </div>
          {searchValue.trim() && visibleItems.length === 0 ? (
            <div className="sidebar-no-results">{t("menuNoResults")}</div>
          ) : (
            <Menu mode="inline" theme="dark" inlineCollapsed={collapsed} openKeys={openKeys} selectedKeys={[selectedKey]} onOpenChange={onOpenChange} items={visibleItems} />
          )}
        </div>
      </div>
      <Modal
        title={
          <div
            style={{
              width: "100%",
              cursor: "move",
            }}
            role="button"
            tabIndex={0}
            onMouseOver={() => {
              if (disabled) {
                setDisabled(false);
              }
            }}
            onMouseOut={() => {
              setDisabled(true);
            }}
            onFocus={() => {
              setDisabled(false);
            }}
            onBlur={() => {
              setDisabled(true);
            }}
            onKeyDown={() => {
              setDisabled(false);
            }}
          >
            <div style={{ fontSize: "20px" }}>{t("ayarlar")}</div>
          </div>
        }
        centered
        open={open}
        width={800}
        onOk={handleOk}
        onCancel={handleCancel}
        footer={null}
        modalRender={(modal) => (
          <Draggable disabled={disabled} bounds={bounds} nodeRef={draggleRef} onStart={(event, uiData) => onStart(event, uiData)}>
            <div ref={draggleRef}>{modal}</div>
          </Draggable>
        )}
      >
        <Ayarlar />
      </Modal>
    </>
  );
};

export default Sidebar;

Sidebar.propTypes = {
  collapsed: PropTypes.bool,
};
