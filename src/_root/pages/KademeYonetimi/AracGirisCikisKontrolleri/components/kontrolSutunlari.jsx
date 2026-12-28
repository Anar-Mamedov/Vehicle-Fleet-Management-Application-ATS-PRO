import React from "react";
import { Tag, Typography } from "antd";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../hooks/FormattedNumber";
import { compareDatesForSorter } from "../../../../../utils/dateUtils";
import { getSablonDegerEtiketi } from "../FormSablonlari/constants";
import { getDorsePlakaMetni, getGecisKarariTanimi, getKayitDurumTanimi } from "../kontrolKaydi";
import RenkliEtiket from "./RenkliEtiket";
import KontrolTarihi from "./KontrolTarihi";

const { Text } = Typography;

const altSatirStyle = { fontSize: "12px", color: "#8c8c8c" };

const compareText = (a, b) => {
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  return String(a).localeCompare(String(b));
};

// Kontrol işlemleri ve kontrol geçmişi listelerinin sütunları. Yön, kaydın şablonundan (formId) okunur;
// liste yanıtında yer almaz. Plakaya tıklanınca taslakta kontrol formu, geçmişte detay açılır.
export const getKontrolSutunlari = ({ gecmis, kontrolYonleri, onPlakaTikla }) => [
  {
    title: t("plakaArac"),
    dataIndex: "plaka",
    key: "plaka",
    width: 170,
    visible: true,
    ellipsis: true,
    sorter: (a, b) => compareText(a.plaka, b.plaka),
    render: (plaka, record) => (
      <div className="flex flex-col">
        <a role="link" tabIndex={0} onClick={() => onPlakaTikla(record)} onKeyDown={(e) => e.key === "Enter" && onPlakaTikla(record)}>
          <Text strong style={{ color: "inherit" }}>
            {plaka || "—"}
          </Text>
        </a>
        {getDorsePlakaMetni(record) && <span style={altSatirStyle}>{t("dorseBilgisi", { plaka: getDorsePlakaMetni(record) })}</span>}
      </div>
    ),
  },
  {
    title: t("kontrolNoktasi"),
    dataIndex: "lokasyonIsim",
    key: "lokasyonIsim",
    width: 190,
    visible: true,
    ellipsis: true,
    sorter: (a, b) => compareText(a.lokasyonIsim, b.lokasyonIsim),
    render: (text) => text || "—",
  },
  {
    title: t("yon"),
    dataIndex: "formId",
    key: "yon",
    width: 90,
    visible: true,
    render: (formId) => (kontrolYonleri[formId] ? <Tag style={{ margin: 0 }}>{getSablonDegerEtiketi(kontrolYonleri[formId])}</Tag> : "—"),
  },
  {
    title: t("sablon"),
    dataIndex: "formAdi",
    key: "formAdi",
    width: 180,
    visible: true,
    ellipsis: true,
    sorter: (a, b) => compareText(a.formAdi, b.formAdi),
    render: (text) => text || "—",
  },
  ...(gecmis
    ? [
        {
          title: t("kontrolSonucu"),
          dataIndex: "durum",
          key: "durum",
          width: 160,
          visible: true,
          sorter: (a, b) => Number(a.durum) - Number(b.durum),
          render: (durum) => <RenkliEtiket tanim={getKayitDurumTanimi(durum)} />,
        },
        {
          title: t("gecisKarari"),
          dataIndex: "gecisKarari",
          key: "gecisKarari",
          width: 140,
          visible: true,
          sorter: (a, b) => Number(Boolean(a.gecisKarari)) - Number(Boolean(b.gecisKarari)),
          render: (gecisKarari) => <RenkliEtiket tanim={getGecisKarariTanimi(gecisKarari)} />,
        },
      ]
    : [
        {
          title: t("durum"),
          dataIndex: "durum",
          key: "durum",
          width: 110,
          visible: true,
          render: (durum) => <RenkliEtiket tanim={getKayitDurumTanimi(durum)} />,
        },
      ]),
  {
    title: gecmis ? t("kontrolTarihi") : t("baslangic"),
    dataIndex: "tarih",
    key: "tarih",
    width: 140,
    visible: true,
    sorter: (a, b) => compareDatesForSorter(a.tarih, b.tarih),
    render: (tarih) => <KontrolTarihi tarih={tarih} />,
  },
  {
    title: t("kontrolEden"),
    dataIndex: "islemYapanIsim",
    key: "islemYapanIsim",
    width: 160,
    visible: true,
    ellipsis: true,
    sorter: (a, b) => compareText(a.islemYapanIsim, b.islemYapanIsim),
    render: (text) => text || "—",
  },
  {
    title: t("surucu"),
    dataIndex: "surucuIsim",
    key: "surucuIsim",
    width: 160,
    visible: true,
    ellipsis: true,
    sorter: (a, b) => compareText(a.surucuIsim, b.surucuIsim),
    render: (text) => text || "—",
  },
  {
    title: t("km"),
    dataIndex: "km",
    key: "km",
    width: 110,
    visible: true,
    sorter: (a, b) => (Number(a.km) || 0) - (Number(b.km) || 0),
    render: (km) => (km ? formatNumberWithLocale(km) : "—"),
  },
  {
    title: t("aciklama"),
    dataIndex: "aciklama",
    key: "aciklama",
    width: 220,
    visible: false,
    ellipsis: true,
    render: (text) => text || "—",
  },
];
