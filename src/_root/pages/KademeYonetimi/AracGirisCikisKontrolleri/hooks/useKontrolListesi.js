import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { message } from "antd";
import { getStoredPageSize } from "../../../../components/table/PageSizeSelect";
import { getHataMesaji } from "../apiYardimcilari";
import { buildKontrolFiltreleri } from "../kontrolKaydi";

// Kontrol işlemleri (taslaklar) ve kontrol geçmişi listelerinin ortak durumu: arama, filtre, setPointId/diff sayfalaması,
// sayfa boyutu ve KPI istekleri. Arama ve filtreler yalnızca arama düğmesi/Enter ile uygulanır.
const useKontrolListesi = ({ listService, defaultFilterValues, pageSizeStorageKey }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [pageSize, setPageSize] = useState(() => getStoredPageSize(pageSizeStorageKey));
  const [statisticsRequest, setStatisticsRequest] = useState(() => ({ searchTerm: "", filters: buildKontrolFiltreleri(defaultFilterValues), requestId: 0 }));

  const methods = useForm({ defaultValues: defaultFilterValues });
  const { getValues, setValue, watch } = methods;

  // Hazır dönem ile özel tarih aralığından yalnızca biri uygulanır: biri seçilince diğeri temizlenir,
  // aralık temizlenince varsayılan döneme dönülür
  useEffect(() => {
    const subscription = watch((values, { name, type }) => {
      if (type !== "change") return;
      if (name === "sureFiltre" && values.sureFiltre) setValue("tarihAraligi", null);
      if (name === "tarihAraligi") setValue("sureFiltre", values.tarihAraligi ? null : defaultFilterValues.sureFiltre);
    });
    return () => subscription.unsubscribe();
  }, [watch, setValue, defaultFilterValues.sureFiltre]);

  // İstekler her zaman güncel arama/filtre değerleriyle çalışsın diye ref üzerinde tutuluyor
  const searchTermRef = useRef("");
  const filtersRef = useRef(statisticsRequest.filters);
  const dataRef = useRef([]);
  const pageSizeRef = useRef(pageSize);
  const currentPageRequestRef = useRef({ diff: 0, setPointId: 0, targetPage: 1, pageSize });
  // Hızlı arama/filtre değişiminde geç dönen isteğin listeyi ezmemesi için istek sırası tutulur
  const requestIdRef = useRef(0);

  const fetchData = useCallback(
    async (diff, targetPage, setPointIdOverride, pageSizeOverride = pageSizeRef.current) => {
      const requestId = requestIdRef.current + 1;
      requestIdRef.current = requestId;
      setLoading(true);

      try {
        const currentList = dataRef.current;
        let currentSetPointId = setPointIdOverride ?? 0;

        if (setPointIdOverride === undefined && diff > 0) {
          currentSetPointId = currentList[currentList.length - 1]?.siraNo || 0;
        } else if (setPointIdOverride === undefined && diff < 0) {
          currentSetPointId = currentList[0]?.siraNo || 0;
        }

        const response = await listService(diff, currentSetPointId, searchTermRef.current, filtersRef.current, pageSizeOverride);

        if (requestId !== requestIdRef.current) return;

        if (!Array.isArray(response?.data?.list)) {
          message.error(getHataMesaji(response));
          return;
        }

        const newData = response.data.list.map((item) => ({ ...item, key: item.siraNo }));

        currentPageRequestRef.current = {
          diff,
          setPointId: currentSetPointId,
          targetPage,
          pageSize: pageSizeOverride,
        };

        dataRef.current = newData;
        setData(newData);
        setTotalCount(response.data.recordCount || 0);
        setCurrentPage(targetPage);
      } catch (error) {
        if (requestId !== requestIdRef.current) return;
        message.error(getHataMesaji(error));
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    [listService]
  );

  useEffect(() => {
    fetchData(0, 1);
  }, [fetchData]);

  // KPI kutuları listeyle aynı arama ve filtrelerle yeniden hesaplanır
  const refreshStatistics = useCallback(() => {
    setStatisticsRequest((prev) => ({ searchTerm: searchTermRef.current, filters: filtersRef.current, requestId: prev.requestId + 1 }));
  }, []);

  const handleSearch = () => {
    searchTermRef.current = searchTerm;
    filtersRef.current = buildKontrolFiltreleri(getValues());
    fetchData(0, 1, 0);
    refreshStatistics();
  };

  const handleTableChange = (page) => {
    fetchData(page - currentPage, page);
  };

  const handlePageSizeChange = (value) => {
    localStorage.setItem(pageSizeStorageKey, String(value));
    pageSizeRef.current = value;
    setPageSize(value);
    fetchData(0, 1, 0, value);
  };

  // Yeni kayıt ilk sayfadan okunur
  const refreshTableData = useCallback(() => {
    fetchData(0, 1, 0);
    refreshStatistics();
  }, [fetchData, refreshStatistics]);

  // Güncelleme, iptal ve silme sonrası kullanıcı bulunduğu sayfada kalır; sayfayı üreten istek birebir tekrarlanır.
  // Sayfadaki son kayıt silindiyse ya da listeden çıktıysa bir önceki sayfaya geçilir.
  const refreshCurrentPageData = useCallback(
    ({ kayitCikti = false } = {}) => {
      const { diff, setPointId, targetPage, pageSize: requestPageSize } = currentPageRequestRef.current;
      if (kayitCikti && dataRef.current.length === 1 && targetPage > 1) {
        fetchData(-1, targetPage - 1);
      } else {
        fetchData(diff, targetPage, setPointId, requestPageSize);
      }
      refreshStatistics();
    },
    [fetchData, refreshStatistics]
  );

  return {
    methods,
    data,
    loading,
    searchTerm,
    setSearchTerm,
    currentPage,
    totalCount,
    pageSize,
    statisticsRequest,
    handleSearch,
    handleTableChange,
    handlePageSizeChange,
    refreshTableData,
    refreshCurrentPageData,
  };
};

export default useKontrolListesi;
