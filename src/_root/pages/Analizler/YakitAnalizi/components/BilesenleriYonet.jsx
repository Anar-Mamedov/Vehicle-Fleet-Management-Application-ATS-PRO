import React from "react";
import { Button, Popover } from "antd";
import { LuLayoutGrid } from "react-icons/lu";
import { t } from "i18next";
import CheckboxInput from "../../../../components/form/checkbox/CheckboxInput";
import { BOLUMLER, colors } from "../utils/constants";

export const BOLUM_FORM_ALANI = "yakitAnaliziBolumler";

// Ekrandaki bölümleri açıp kapatır; seçimler sayfanın formunda tutulur, sayfa bunları tarayıcıda saklar
export default function BilesenleriYonet() {
  const icerik = (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 240 }}>
      {BOLUMLER.map((bolum) => (
        <label key={bolum.key} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", color: colors.title }}>
          <CheckboxInput name={`${BOLUM_FORM_ALANI}.${bolum.key}`} />
          <span>{t(bolum.labelKey)}</span>
        </label>
      ))}
    </div>
  );

  return (
    <Popover content={icerik} title={t("bilesenleriYonet")} trigger="click" placement="bottomRight">
      <Button icon={<LuLayoutGrid />} style={{ display: "flex", alignItems: "center", fontWeight: 600 }}>
        {t("bilesenleriYonet")}
      </Button>
    </Popover>
  );
}
