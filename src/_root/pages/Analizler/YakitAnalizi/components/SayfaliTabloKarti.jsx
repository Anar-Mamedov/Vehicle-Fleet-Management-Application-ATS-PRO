import React, { useCallback, useEffect, useRef, useState } from "react";
import { Input, Pagination, Spin, Table, Typography } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import PropTypes from "prop-types";
import { t } from "i18next";
import YakitAnalizKarti, { getExpandedTableScrollY } from "./YakitAnalizKarti";
import PageSizeSelect, { getStoredPageSize } from "../../../../components/table/PageSizeSelect";
import { CARD_PREVIEW_ROW_COUNT, CARD_REQUEST_PAGE_SIZE, EXPANDED_PAGE_SIZE_STORAGE_KEY } from "../utils/constants";
import { formatNumber } from "../utils/formatters";
import { fetchAllTableRows, fetchTablePage, getPageCursor } from "../utils/requests";
import { downloadRowsAsXlsx } from "../../OperasyonAnalizi/utils/exporters";
import { showApiHataMesaji } from "../../../../../utils/apiMesajlari";

const { Text } = Typography;

const tableShape = {
  type: PropTypes.number.isRequired,
  requestBody: PropTypes.object.isRequired,
  // Her kolon (grup başlıklarında alt kolonlar) genişlik taşır: Büyüt penceresinde fazla alan kolonlara oranla dağılır,
  // dar alanda tablo yatay kayar
  columns: PropTypes.arrayOf(PropTypes.object).isRequired,
};

const kolonGenisligi = (kolon) => (kolon.children ? kolon.children.reduce((toplam, altKolon) => toplam + kolonGenisligi(altKolon), 0) : kolon.width);

// Kartta kolonlar içeriğe göre genişler, tablo kartı doldurur; sığmazsa yatay kayar.
// Sabit genişlik ve "..." kısaltması Büyüt penceresinde (sabit başlıklı tablo) gerekir. Kartta yalnız uzun metin
// kolonları (kartMaxGenislik) sınırlanır; tam metin üzerine gelince görünür.
const kartKolonu = (kolon) => {
  const { kartMaxGenislik, ...antdKolonu } = kolon;
  const kartaUygun = { ...antdKolonu, width: undefined, ellipsis: false };

  if (kolon.children) {
    kartaUygun.children = kolon.children.map(kartKolonu);
  }

  if (kartMaxGenislik) {
    kartaUygun.render = (value, record, index) => {
      const icerik = kolon.render ? kolon.render(value, record, index) : value;
      // Üzerine gelince görünen tam metin: render düz metin döndürüyorsa o, yoksa hücrenin ham değeri
      const tamMetin = [icerik, value].find((aday) => typeof aday === "string");
      return (
        <span
          style={{ display: "inline-block", maxWidth: kartMaxGenislik, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", verticalAlign: "bottom" }}
          title={tamMetin}
        >
          {icerik}
        </span>
      );
    };
  }

  return kartaUygun;
};

// Büyüt penceresi: üstte arama, altta toplam kayıt ile sunucu sayfalaması (setPointId/diff) ve sayfa boyutu.
// Kartın ilk isteği tüm kayıtları getirdiyse (recordCount <= 10) pencere yeni istek atmadan o satırları kullanır.
function GenisSayfaliTablo({ type, requestBody, columns, initialRows, initialTotal, aramaPlaceholder, onParameterChange }) {
  const tumKayitlarHazir = initialTotal <= initialRows.length;
  const scrollX = columns.reduce((toplam, kolon) => toplam + kolonGenisligi(kolon), 0);
  const scrollY = getExpandedTableScrollY(columns.some((kolon) => kolon.children) ? 2 : 1);
  const [rows, setRows] = useState(tumKayitlarHazir ? initialRows : []);
  const [total, setTotal] = useState(tumKayitlarHazir ? initialTotal : 0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(() => getStoredPageSize(EXPANDED_PAGE_SIZE_STORAGE_KEY));
  const [aramaMetni, setAramaMetni] = useState("");
  const [parameter, setParameter] = useState("");
  const [loading, setLoading] = useState(false);
  const istekRef = useRef(0);

  const loadPage = useCallback(
    async ({ targetPage, cursor, size, param }) => {
      const istekNo = istekRef.current + 1;
      istekRef.current = istekNo;
      setLoading(true);

      try {
        const page = await fetchTablePage({ type, body: requestBody, parameter: param, pageSize: size, ...cursor });
        if (istekNo !== istekRef.current) {
          return;
        }
        if (page) {
          setRows(page.rows);
          setTotal(page.total);
          setCurrentPage(targetPage);
        }
      } catch (error) {
        // Pencere açıkken sayfa alınamazsa liste olduğu gibi kalır, backend mesajı gösterilir
        if (istekNo === istekRef.current) {
          showApiHataMesaji(error);
        }
      } finally {
        if (istekNo === istekRef.current) {
          setLoading(false);
        }
      }
    },
    [type, requestBody]
  );

  const loadFirstPage = useCallback((size, param) => loadPage({ targetPage: 1, cursor: { diff: 0, setPointId: 0 }, size, param }), [loadPage]);

  useEffect(() => {
    if (!tumKayitlarHazir) {
      loadFirstPage(getStoredPageSize(EXPANDED_PAGE_SIZE_STORAGE_KEY), "");
    }
  }, [tumKayitlarHazir, loadFirstPage]);

  const handlePageChange = (targetPage) => loadPage({ targetPage, cursor: getPageCursor(rows, currentPage, targetPage), size: pageSize, param: parameter });

  // Sayfa boyutu ve arama yeni bir sonuç kümesi oluşturduğu için ilk sayfadan başlanır
  const handlePageSizeChange = (nextPageSize) => {
    localStorage.setItem(EXPANDED_PAGE_SIZE_STORAGE_KEY, nextPageSize);
    setPageSize(nextPageSize);
    loadFirstPage(nextPageSize, parameter);
  };

  const handleSearch = (value) => {
    const nextParameter = value.trim();
    setParameter(nextParameter);
    onParameterChange(nextParameter);
    loadFirstPage(pageSize, nextParameter);
  };

  // Pencere gövdesi sabit yükseklikte; az kayıtta da toplam/sayfalama satırı pencerenin altında kalır
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Input
        allowClear
        prefix={<SearchOutlined />}
        placeholder={aramaPlaceholder}
        value={aramaMetni}
        onChange={(event) => {
          setAramaMetni(event.target.value);
          // Temizleme (x) düğmesi aramayı hemen kaldırır
          if (event.type === "click" && !event.target.value && parameter) {
            handleSearch("");
          }
        }}
        onPressEnter={() => handleSearch(aramaMetni)}
        style={{ width: 280, marginBottom: 12 }}
      />
      <Spin spinning={loading}>
        <Table columns={columns} dataSource={rows} rowKey="siraNo" size="small" pagination={false} locale={{ emptyText: t("veriYok") }} scroll={{ y: scrollY, x: scrollX }} />
      </Spin>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 15, marginTop: "auto", paddingTop: 12, flexWrap: "wrap" }}>
        <Text type="secondary">{`${t("toplam")}: ${formatNumber(total)} | ${t("goruntulenen")}: ${formatNumber(rows.length)}`}</Text>
        <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
          <Pagination simple={{ readOnly: true }} current={currentPage} total={total} pageSize={pageSize} onChange={handlePageChange} showSizeChanger={false} />
          <PageSizeSelect value={pageSize} onChange={handlePageSizeChange} />
        </div>
      </div>
    </div>
  );
}

GenisSayfaliTablo.propTypes = {
  ...tableShape,
  initialRows: PropTypes.arrayOf(PropTypes.object).isRequired,
  initialTotal: PropTypes.number.isRequired,
  aramaPlaceholder: PropTypes.string.isRequired,
  onParameterChange: PropTypes.func.isRequired,
};

// Tip 9-12 tablo kartları: ilk istek setPointId=0&diff=0&pageSize=10; kartta tasarımdaki gibi ilk 5 kayıt görünür.
// Filtre (requestBody) değişince kart ilk sayfadan yeniden yüklenir.
export default function SayfaliTabloKarti({ type, requestBody, title, columns, aramaPlaceholder, exportRows, modalSubtitle, onLoadResult }) {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  // Büyüt penceresinde yapılan arama; pencerenin Excel düğmesi bu aramayla indirir
  const [pencereParametresi, setPencereParametresi] = useState("");
  const istekRef = useRef(0);

  useEffect(() => {
    const istekNo = istekRef.current + 1;
    istekRef.current = istekNo;

    const fetchCardRows = async () => {
      setLoading(true);
      // Hata durumunda kart boş kalır; alınamayan tablo sayfadaki uyarıda listelenir
      const page = await fetchTablePage({ type, body: requestBody, pageSize: CARD_REQUEST_PAGE_SIZE }).catch(() => null);

      // Filtre art arda değiştiyse yalnızca son isteğin yanıtı ekrana yazılır
      if (istekNo !== istekRef.current) {
        return;
      }
      setRows(page?.rows ?? []);
      setTotal(page?.total ?? 0);
      setLoading(false);
      onLoadResult(type, Boolean(page));
    };

    fetchCardRows();
  }, [type, requestBody, onLoadResult]);

  const kartKolonlari = columns.map(kartKolonu);

  const downloadAll = async (parameter) => {
    setDownloading(true);
    try {
      const allRows = await fetchAllTableRows({ type, body: requestBody, parameter });
      downloadRowsAsXlsx(exportRows(allRows), title);
    } catch (error) {
      showApiHataMesaji(error);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <YakitAnalizKarti
      title={title}
      modalSubtitle={modalSubtitle}
      onDownload={() => downloadAll("")}
      onExpandedDownload={() => downloadAll(pencereParametresi)}
      downloading={downloading}
      onExpandOpen={() => setPencereParametresi("")}
      expandedFixedHeight
      expandedContent={
        <GenisSayfaliTablo
          type={type}
          requestBody={requestBody}
          columns={columns}
          initialRows={rows}
          initialTotal={total}
          aramaPlaceholder={aramaPlaceholder}
          onParameterChange={setPencereParametresi}
        />
      }
    >
      <Spin spinning={loading}>
        <Table
          columns={kartKolonlari}
          dataSource={rows.slice(0, CARD_PREVIEW_ROW_COUNT)}
          rowKey="siraNo"
          size="small"
          pagination={false}
          locale={{ emptyText: t("veriYok") }}
          scroll={{ x: "max-content" }}
        />
      </Spin>
    </YakitAnalizKarti>
  );
}

SayfaliTabloKarti.propTypes = {
  ...tableShape,
  title: PropTypes.string.isRequired,
  aramaPlaceholder: PropTypes.string.isRequired,
  exportRows: PropTypes.func.isRequired,
  modalSubtitle: PropTypes.string.isRequired,
  // Yükleme sonucunu sayfaya bildirir; alınamayan tipler sayfadaki uyarıda listelenir
  onLoadResult: PropTypes.func.isRequired,
};
