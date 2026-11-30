import React, { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import { Spin } from "antd";
import { CheckCircleOutlined, FileDoneOutlined, LineChartOutlined, SafetyOutlined } from "@ant-design/icons";
import { t } from "i18next";
import { formatNumberWithLocale } from "../../../../../../hooks/FormattedNumber";
import { GetCheckRecordStatisticsByTypeService } from "../../../../../../api/services/aracKontrol/checkRecordServices";
import { KONTROL_KPI } from "../../kontrolKaydi";

const CARD_BORDER_COLOR = "#f0f0f0";
const ICON_STYLE = { fontSize: 20, color: "#6b7a8a" };

const KARTLAR = [
  { type: KONTROL_KPI.TOPLAM, titleKey: "toplamKontrol", icon: <FileDoneOutlined style={ICON_STYLE} /> },
  { type: KONTROL_KPI.UYGUN, titleKey: "uygunKontrol", icon: <CheckCircleOutlined style={ICON_STYLE} /> },
  { type: KONTROL_KPI.UYGUNSUZLUK, titleKey: "uygunsuzlukTespitEdilen", icon: <SafetyOutlined style={ICON_STYLE} /> },
  { type: KONTROL_KPI.UYGUNLUK_ORANI, titleKey: "uygunlukOrani", icon: <LineChartOutlined style={ICON_STYLE} />, oran: true },
];

// Başarılı yanıt doğrudan sayıdır; hata gövdesi değer olarak gösterilmez
const extractStatisticValue = (data) => (typeof data === "number" && Number.isFinite(data) ? data : null);

// Backend'in gönderdiği ondalık hane sayısı korunur; oran "%63" biçiminde, 0 da gösterilir
const formatStatisticValue = (value, oran) => {
  if (value === null) return "-";

  const decimalPart = String(value).split(".")[1];
  const decimalDigits = decimalPart ? decimalPart.length : 0;
  const formatted = formatNumberWithLocale(value, decimalDigits, decimalDigits);

  return oran ? `%${formatted}` : formatted;
};

// Kontrol geçmişi KPI kutuları: her kutu ayrı type ile, listeyle aynı arama metni ve filtre gövdesiyle istenir (sayfalama gönderilmez).
// Arama/filtre değişince request yenilenir ve dört kutu yeniden okunur.
const KontrolStatisticsCards = ({ request }) => {
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState({});

  const requestData = useMemo(
    () => ({
      searchTerm: request?.searchTerm || "",
      filters: request?.filters || null,
      requestId: request?.requestId ?? 0,
    }),
    [request]
  );

  useEffect(() => {
    let ignore = false;

    const fetchStatistics = async () => {
      setLoading(true);
      try {
        // Bir kutunun hatası diğer kutuların değerini etkilemesin diye istekler ayrı ayrı değerlendirilir
        const results = await Promise.allSettled(KARTLAR.map((kart) => GetCheckRecordStatisticsByTypeService(kart.type, requestData.searchTerm, requestData.filters)));
        if (ignore) return;

        setValues(
          KARTLAR.reduce((acc, kart, index) => {
            const result = results[index];
            return { ...acc, [kart.type]: result.status === "fulfilled" ? extractStatisticValue(result.value?.data) : null };
          }, {})
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchStatistics();

    return () => {
      ignore = true;
    };
  }, [requestData]);

  return (
    <Spin spinning={loading} size="small">
      <div style={{ display: "flex", gap: "15px", marginBottom: "15px", flexWrap: "wrap" }}>
        {KARTLAR.map((kart) => (
          <div
            key={kart.type}
            style={{
              backgroundColor: "white",
              padding: "10px 16px",
              borderRadius: "8px",
              flex: "1 1 200px",
              border: `1px solid ${CARD_BORDER_COLOR}`,
              height: "88px",
              boxSizing: "border-box",
              overflow: "hidden",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
              <span style={{ fontSize: "14px", fontWeight: 500, color: "#5d6786", lineHeight: "20px" }}>{t(kart.titleKey)}</span>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "10px",
                  border: `1px solid ${CARD_BORDER_COLOR}`,
                  backgroundColor: "#fafafa",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {kart.icon}
              </div>
            </div>
            <div style={{ fontSize: "24px", fontWeight: 700, color: "#141414", lineHeight: "28px" }}>{formatStatisticValue(values[kart.type] ?? null, kart.oran)}</div>
          </div>
        ))}
      </div>
    </Spin>
  );
};

KontrolStatisticsCards.propTypes = {
  request: PropTypes.shape({
    searchTerm: PropTypes.string,
    filters: PropTypes.object,
    requestId: PropTypes.number,
  }),
};

export default KontrolStatisticsCards;
