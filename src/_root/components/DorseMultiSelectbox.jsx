import React, { useState } from "react";
import PropTypes from "prop-types";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { Select, Spin, Tooltip } from "antd";
import styled from "styled-components";
import { t } from "i18next";
import { GetDependentVehiclePlatesService } from "../../api/services/vehicles/vehicles/services";
import { toArray } from "../../utils/formValueUtils";

const StyledSelect = styled(Select)`
  width: 100%;
`;

// Araca bağlı dorseler için çoklu seçim; listede yalnızca dorseler gelir.
// name1 seçilen plakaların, `${name1}ID` aynı sıradaki araç id'lerinin (aracId) dizisini tutar; seçim yoksa ikisi de boş dizidir.
// Kayıtlı seçimler, liste henüz yüklenmeden de plakalarıyla gösterilir.
export default function DorseMultiSelectbox({ name1, onChange, placeholder }) {
  const { control, setValue } = useFormContext();
  const plakalar = toArray(useWatch({ control, name: name1 }));
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await GetDependentVehiclePlatesService();
      setOptions(toArray(response?.data));
    } catch {
      setOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, secilenler) => {
    const ids = secilenler.map((secilen) => secilen.value);
    setValue(
      name1,
      secilenler.map((secilen) => secilen.label)
    );
    field.onChange(ids);
    onChange?.(ids);
  };

  return (
    <Controller
      name={`${name1}ID`}
      control={control}
      render={({ field }) => (
        <StyledSelect
          ref={field.ref}
          onBlur={field.onBlur}
          value={toArray(field.value).map((id, index) => ({ value: id, label: plakalar[index] ?? String(id) }))}
          labelInValue
          mode="multiple"
          showSearch
          allowClear
          maxTagCount="responsive"
          maxTagPlaceholder={(gizlenenler) => <Tooltip title={gizlenenler.map((secilen) => secilen.label).join(", ")}>+{gizlenenler.length}</Tooltip>}
          placeholder={placeholder || t("dorseSec")}
          optionFilterProp="label"
          onDropdownVisibleChange={(open) => {
            if (open) fetchData();
          }}
          dropdownRender={(menu) => <Spin spinning={loading}>{menu}</Spin>}
          options={options.map((item) => ({ value: item.aracId, label: item.plaka }))}
          onChange={(secilenler) => handleChange(field, secilenler)}
        />
      )}
    />
  );
}

DorseMultiSelectbox.propTypes = {
  name1: PropTypes.string.isRequired,
  onChange: PropTypes.func,
  placeholder: PropTypes.string,
};
