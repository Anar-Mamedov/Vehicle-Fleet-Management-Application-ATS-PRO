import { beforeEach, describe, expect, it, vi } from "vitest";
import { message } from "antd";
import { getApiMesaji, showApiBasariMesaji, showApiHataMesaji } from "../apiMesajlari";

vi.mock("antd", () => ({
  message: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("i18next", () => ({
  t: (key) => key,
}));

const BASARI_MESAJI = "Process completed successfully !";
const HATA_MESAJI = "Unauthorized action detected !";

describe("apiMesajlari", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reads the backend message from a response body or an axios error", () => {
    expect(getApiMesaji({ data: { message: BASARI_MESAJI } })).toBe(BASARI_MESAJI);
    expect(getApiMesaji({ response: { data: { message: HATA_MESAJI } } })).toBe(HATA_MESAJI);
    expect(getApiMesaji({ data: {} })).toBe("");
    expect(getApiMesaji(null)).toBe("");
  });

  it("shows the backend success message and nothing when it is missing", () => {
    showApiBasariMesaji({ data: { status: true, statusCode: 202, message: BASARI_MESAJI } });
    showApiBasariMesaji({ data: { status: true, statusCode: 200 } });

    expect(message.success).toHaveBeenCalledTimes(1);
    expect(message.success).toHaveBeenCalledWith(BASARI_MESAJI);
  });

  it("shows the backend error message and falls back only when no message arrived", () => {
    showApiHataMesaji({ data: { status: false, statusCode: 401, message: HATA_MESAJI } });
    showApiHataMesaji({ response: { data: { message: HATA_MESAJI } } });
    showApiHataMesaji(new Error("Network Error"));

    expect(message.error).toHaveBeenNthCalledWith(1, HATA_MESAJI);
    expect(message.error).toHaveBeenNthCalledWith(2, HATA_MESAJI);
    expect(message.error).toHaveBeenNthCalledWith(3, "islemBasarisiz");
  });
});
