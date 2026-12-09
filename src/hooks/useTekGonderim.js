import { useCallback, useRef, useState } from "react";

// Kaydet/gönder düğmelerinde aynı işlemin birden çok kez gönderilmesini engeller.
// Kilit senkron bir ref ile kurulur; state güncellenmeden gelen hızlı tıklamalar da ikinci işlemi başlatamaz.
// `gonderiliyor` düğmeyi yükleniyor göstermek içindir. Kilit işlem bitince bırakılır (başarılı, başarısız ya da hatalı).
//
// Modal kapatılırken `kilidiAc` çağrılır. Her gönderim kendi kimliğini taşır: kapatılmadan önce başlamış gönderim
// sonradan başlayan gönderimin kilidini açmaz. İşleme verilen `gecerliMi()` gönderim hâlâ geçerliyse true döner;
// modal arada kapatıldıysa false döner ve işlem yeniden açılan modala dokunmadan çıkabilir.
//
// Kullanım:
//   const { gonderiliyor, gonder, kilidiAc } = useTekGonderim();
//   const onSubmit = () => gonder((gecerliMi) => handleSubmit((values) => kaydet(values, gecerliMi))());
const useTekGonderim = () => {
  const aktifGonderimRef = useRef(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);

  const kilidiAc = useCallback(() => {
    aktifGonderimRef.current = null;
    setGonderiliyor(false);
  }, []);

  const gonder = useCallback(
    async (islem) => {
      if (aktifGonderimRef.current) return;

      const gonderim = Symbol("gonderim");
      aktifGonderimRef.current = gonderim;
      setGonderiliyor(true);
      try {
        await islem(() => aktifGonderimRef.current === gonderim);
      } finally {
        if (aktifGonderimRef.current === gonderim) kilidiAc();
      }
    },
    [kilidiAc]
  );

  return { gonderiliyor, gonder, kilidiAc };
};

export default useTekGonderim;
