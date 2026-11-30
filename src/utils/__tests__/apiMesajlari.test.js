import { beforeEach, describe, expect, it, vi } from "vitest";
import { message } from "antd";
import { getApiMesaji, isApiBasarili, showApiBasariMesaji, showApiHataMesaji, showApiSonucMesaji } from "../apiMesajlari";

vi.mock("antd", () => ({
  message: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("i18next", () => ({
  t: (key) => key,
}));

const BASARI_MESAJI = "Process completed successfully !";
const HATA_MESAJI = "Unauthorized action detected !";

const yanit = (statusCode, mesaj = BASARI_MESAJI) => ({ data: { status: statusCode < 300, statusCode, data: 0, data1: 0, message: mesaj } });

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

  it("treats every 2xx body statusCode as success, including 204", () => {
    [200, 201, 202, 204].forEach((statusCode) => expect(isApiBasarili(yanit(statusCode))).toBe(true));
    [199, 300, 400, 401, 500].forEach((statusCode) => expect(isApiBasarili(yanit(statusCode))).toBe(false));
    expect(isApiBasarili({ data: {} })).toBe(false);
    expect(isApiBasarili(null)).toBe(false);
  });

  it("shows the backend success message and nothing when it is missing", () => {
    showApiBasariMesaji(yanit(202));
    showApiBasariMesaji({ data: { status: true, statusCode: 200 } });

    expect(message.success).toHaveBeenCalledTimes(1);
    expect(message.success).toHaveBeenCalledWith(BASARI_MESAJI);
  });

  it("shows the backend error message and falls back only when no message arrived", () => {
    showApiHataMesaji(yanit(401, HATA_MESAJI));
    showApiHataMesaji({ response: { data: { message: HATA_MESAJI } } });
    showApiHataMesaji(new Error("Network Error"));

    expect(message.error).toHaveBeenNthCalledWith(1, HATA_MESAJI);
    expect(message.error).toHaveBeenNthCalledWith(2, HATA_MESAJI);
    expect(message.error).toHaveBeenNthCalledWith(3, "islemBasarisiz");
  });

  it("picks the success or error icon from statusCode and keeps the backend text", () => {
    expect(showApiSonucMesaji(yanit(204))).toBe(true);
    expect(message.success).toHaveBeenCalledWith(BASARI_MESAJI);
    expect(message.error).not.toHaveBeenCalled();

    expect(showApiSonucMesaji(yanit(401, HATA_MESAJI))).toBe(false);
    expect(message.error).toHaveBeenCalledWith(HATA_MESAJI);
    expect(message.success).toHaveBeenCalledTimes(1);
  });
});
