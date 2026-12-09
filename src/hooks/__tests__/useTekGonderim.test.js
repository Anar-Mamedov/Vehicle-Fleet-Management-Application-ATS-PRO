import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import useTekGonderim from "../useTekGonderim";

// İşlemin ne zaman biteceğini test belirler
const bekleyenIslem = () => {
  let bitir;
  let gecerliMi;
  const islem = vi.fn((gecerliMiFn) => {
    gecerliMi = gecerliMiFn;
    return new Promise((resolve) => {
      bitir = resolve;
    });
  });
  return { islem, bitir: () => bitir(), gecerliMi: () => gecerliMi() };
};

describe("useTekGonderim", () => {
  it("işlem sürerken gelen gönderimleri yok sayar, bitince kilidi bırakır", async () => {
    const { result } = renderHook(() => useTekGonderim());
    const ilk = bekleyenIslem();
    const ikinci = vi.fn();

    let ilkGonderim;
    act(() => {
      ilkGonderim = result.current.gonder(ilk.islem);
      result.current.gonder(ikinci);
      result.current.gonder(ikinci);
    });

    expect(ilk.islem).toHaveBeenCalledTimes(1);
    expect(ikinci).not.toHaveBeenCalled();
    expect(result.current.gonderiliyor).toBe(true);

    await act(async () => {
      ilk.bitir();
      await ilkGonderim;
    });

    expect(result.current.gonderiliyor).toBe(false);
    await act(() => result.current.gonder(ikinci));
    expect(ikinci).toHaveBeenCalledTimes(1);
  });

  it("işlem hata verirse kilit bırakılır ve hata çağırana iletilir", async () => {
    const { result } = renderHook(() => useTekGonderim());
    const hata = new Error("istek başarısız");

    await act(async () => {
      await expect(result.current.gonder(() => Promise.reject(hata))).rejects.toBe(hata);
    });

    expect(result.current.gonderiliyor).toBe(false);
    const sonraki = vi.fn();
    await act(() => result.current.gonder(sonraki));
    expect(sonraki).toHaveBeenCalledTimes(1);
  });

  it("kilidiAc sonrası eski gönderim geçersizdir ve yeni gönderimin kilidini açmaz", async () => {
    const { result } = renderHook(() => useTekGonderim());
    const eski = bekleyenIslem();
    const yeni = bekleyenIslem();

    let eskiGonderim;
    act(() => {
      eskiGonderim = result.current.gonder(eski.islem);
    });
    expect(eski.gecerliMi()).toBe(true);

    // Modal kapatıldı ve yeniden açılıp tekrar gönderildi
    act(() => result.current.kilidiAc());
    expect(eski.gecerliMi()).toBe(false);
    expect(result.current.gonderiliyor).toBe(false);

    act(() => {
      result.current.gonder(yeni.islem);
    });
    expect(yeni.islem).toHaveBeenCalledTimes(1);

    await act(async () => {
      eski.bitir();
      await eskiGonderim;
    });

    expect(yeni.gecerliMi()).toBe(true);
    expect(result.current.gonderiliyor).toBe(true);
    const ucuncu = vi.fn();
    act(() => {
      result.current.gonder(ucuncu);
    });
    expect(ucuncu).not.toHaveBeenCalled();
  });
});
