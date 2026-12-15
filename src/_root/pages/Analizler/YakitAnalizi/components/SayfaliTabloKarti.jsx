import React, { useCallback, useEffect, useRef, useState } from "react";
import { Input, Pagination, Spin, Table } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import PropTypes from "prop-types";
import { t } from "i18next";
import YakitAnalizKarti, { EXPANDED_TABLE_SCROLL_Y } from "./YakitAnalizKarti";
import PageSizeSelect, { getStoredPageSize } from "../../../../components/table/PageSizeSelect";
import { CARD_PREVIEW_ROW_COUNT, CARD_REQUEST_PAGE_SIZE, EXPANDED_PAGE_SIZE_STORAGE_KEY } from "../utils/constants";
import { fetchAllTableRows, fetchTablePage, getPageCursor } from "../utils/requests";
import { downloadRowsAsXlsx } from "../../OperasyonAnalizi/utils/exporters";
import { showApiHataMesaji } from "../../../../../utils/apiMesajlari";

const tableShape = {
  type: PropTypes.number.isRequired,
  requestBody: PropTypes.object.isRequired,
  columns: PropTypes.arrayOf(PropTypes.object).isRequired,
  // Kolon genişliklerinin toplamı; dar alanda tablo yatay kayar
  scrollX: PropTypes.number.isRequired,
};

// Büyüt penceresi: sunucu sayfalaması (setPointId/diff), arama ve sayfa boyutu.
// Kartın ilk isteği tüm kayıtları getirdiyse (recordCount <= 10) pencere yeni istek atmadan o satırları kullanır.
function GenisSayfaliTablo({ type, requestBody, columns, scrollX, initialRows, initialTotal, aramaPlaceholder, onParameterChange }) {
  const tumKayitlarHazir = initialTotal <= initialRows.length;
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

  return (
    <>
      <Spin spinning={loading}>
        <Table columns={columns} dataSource={rows} rowKey="siraNo" size="small" pagination={false} locale={{ emptyText: t("veriYok") }} scroll={{ y: EXPANDED_TABLE_SCROLL_Y, x: scrollX }} />
      </Spin>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 15, marginTop: 12, flexWrap: "wrap" }}>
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
          style={{ width: 260 }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
          <Pagination simple={{ readOnly: true }} current={currentPage} total={total} pageSize={pageSize} onChange={handlePageChange} showSizeChanger={false} />
          <PageSizeSelect value={pageSize} onChange={handlePageSizeChange} />
        </div>
      </div>
    </>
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
export default function SayfaliTabloKarti({ type, requestBody, title, columns, scrollX, aramaPlaceholder, exportRows, modalSubtitle, onLoadResult }) {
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

  // Kartta kolonlar içeriğe göre genişler, tablo kartı doldurur; sığmazsa yatay kayar.
  // Sabit genişlik ve "..." kısaltması yalnız Büyüt penceresinde (sabit başlıklı tablo) gerekir.
  const kartKolonlari = columns.map((kolon) => ({ ...kolon, width: undefined, ellipsis: false }));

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
          scrollX={scrollX}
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
