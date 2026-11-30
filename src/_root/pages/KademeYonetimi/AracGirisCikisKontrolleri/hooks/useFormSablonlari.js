import { useEffect, useMemo, useState } from "react";
import { message } from "antd";
import { GetFormTemplateListService } from "../../../../../api/services/aracKontrol/formTemplateServices";
import { getHataMesaji } from "../apiYardimcilari";

// Form şablonları kontrol listelerinde bir kez okunur (en fazla ~10 form): yeni kontrolde şablon seçimi ve
// liste yanıtında olmayan kontrol yönü (formId → kontrolYonu) için kullanılır.
const useFormSablonlari = () => {
  const [sablonlar, setSablonlar] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    GetFormTemplateListService()
      .then((res) => {
        if (ignore) return;
        if (!Array.isArray(res?.data)) {
          message.error(getHataMesaji(res));
          return;
        }
        setSablonlar(res.data);
      })
      .catch((error) => {
        if (!ignore) message.error(getHataMesaji(error));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const kontrolYonleri = useMemo(() => Object.fromEntries(sablonlar.map((sablon) => [sablon.siraNo, sablon.kontrolYonu])), [sablonlar]);

  return { sablonlar, loading, kontrolYonleri };
};

export default useFormSablonlari;
