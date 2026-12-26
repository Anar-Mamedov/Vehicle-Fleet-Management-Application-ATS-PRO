import { useEffect, useState } from "react";
import { GetClientModulesService } from "../api/services/clientInfo/services";

// Müşterinin menüsünde bir modülün görünüp görünmediğini okur; sol menü de aynı yanıtın (GetClientModules) menuAdi alanını kullanır.
// Yanıt gelene kadar ve okunamazsa false döner, böylece yetkisi olmayan seçenek hiç gösterilmez.
const useModulGorunur = (menuAdi) => {
  const [gorunur, setGorunur] = useState(false);

  useEffect(() => {
    let ignore = false;

    GetClientModulesService()
      .then((response) => {
        if (ignore) return;
        const moduller = Array.isArray(response?.data) ? response.data : [];
        setGorunur(moduller.some((modul) => modul.menuAdi === menuAdi));
      })
      .catch(() => {
        if (!ignore) setGorunur(false);
      });

    return () => {
      ignore = true;
    };
  }, [menuAdi]);

  return gorunur;
};

export default useModulGorunur;
