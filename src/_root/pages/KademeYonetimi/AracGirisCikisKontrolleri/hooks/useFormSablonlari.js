import { useEffect, useMemo, useState } from "react";
import { GetFormTemplateListService } from "../../../../../api/services/aracKontrol/formTemplateServices";
import { showApiHataMesaji } from "../../../../../utils/apiMesajlari";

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
          showApiHataMesaji(res);
          return;
        }
        setSablonlar(res.data);
      })
      .catch((error) => {
        if (!ignore) showApiHataMesaji(error);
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
