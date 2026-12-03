import { describe, expect, it } from "vitest";
import { filterMenuItemsByModules, removeEmptyMenuGroups } from "../Sidebar";

describe("sidebar module permissions", () => {
  it("shows only API-approved children under an approved parent", () => {
    const items = [
      {
        key: "2",
        children: [{ key: "3" }, { key: "6" }],
      },
    ];

    const result = filterMenuItemsByModules(items, new Set(["filoYonetimi", "araclar"]));

    expect(result).toEqual([
      {
        key: "2",
        children: [{ key: "3" }],
      },
    ]);
  });

  it("hides a parent when its module is not returned by the API", () => {
    const items = [
      {
        key: "2",
        children: [{ key: "3" }],
      },
    ];

    const result = filterMenuItemsByModules(items, new Set(["araclar"]));

    expect(result).toEqual([]);
  });

  it("keeps a structural parent when at least one child is approved", () => {
    const items = [
      {
        key: "54",
        children: [{ key: "541" }, { key: "542" }],
      },
    ];

    const result = filterMenuItemsByModules(items, new Set(["onayAyarlari"]));

    expect(result).toEqual([
      {
        key: "54",
        children: [{ key: "541" }],
      },
    ]);
  });

  it("shows the combined management group for either API parent module", () => {
    const items = [
      {
        key: "50",
        children: [{ key: "53" }],
      },
    ];

    const result = filterMenuItemsByModules(items, new Set(["genel", "kodYonetimi"]));

    expect(result).toEqual(items);
  });

  const VEHICLE_CHECKS_KEY = "arac-giris-cikis-kontrolleri";
  const CHECK_OPERATIONS_ITEM = { key: "kontrol-islemleri" };
  const CHECK_HISTORY_ITEM = { key: "kontrol-gecmisi" };
  const FORM_TEMPLATES_ITEM = { key: "form-sablonlari" };
  const vehicleChecksMenu = [
    {
      key: VEHICLE_CHECKS_KEY,
      children: [CHECK_OPERATIONS_ITEM, CHECK_HISTORY_ITEM, FORM_TEMPLATES_ITEM],
    },
  ];

  it("hides vehicle entry-exit checks when only Kademe Yönetimi is returned", () => {
    const result = filterMenuItemsByModules(vehicleChecksMenu, new Set(["kademeYonetimi"]));

    expect(result).toEqual([]);
  });

  it("shows vehicle entry-exit check pages by their own API modules", () => {
    const result = filterMenuItemsByModules(vehicleChecksMenu, new Set(["aracGirisCikisKontrolleri", "kontrolIslemleri", "formSablonlari"]));

    expect(result).toEqual([
      {
        key: VEHICLE_CHECKS_KEY,
        children: [CHECK_OPERATIONS_ITEM, FORM_TEMPLATES_ITEM],
      },
    ]);
  });

  const KADEME_KEY = "kademe-yonetimi";
  const WORK_TRACKING_ITEM = { key: "kademe-is-takip-paneli" };
  const MATERIAL_TRACKING_ITEM = { key: "malzeme-talepleri-takip-paneli" };
  const kademeTrackingMenu = [
    {
      key: KADEME_KEY,
      children: [WORK_TRACKING_ITEM, MATERIAL_TRACKING_ITEM],
    },
  ];

  it("hides kademe tracking panels when only Kademe Yönetimi is returned", () => {
    const result = filterMenuItemsByModules(kademeTrackingMenu, new Set(["kademeYonetimi"]));

    expect(result).toEqual([]);
  });

  it("shows kademe tracking panels by assigned work and material request permissions", () => {
    expect(filterMenuItemsByModules(kademeTrackingMenu, new Set(["kademeYonetimi", "isTakipPaneli"]))).toEqual([
      { key: KADEME_KEY, children: [WORK_TRACKING_ITEM] },
    ]);
    expect(filterMenuItemsByModules(kademeTrackingMenu, new Set(["kademeYonetimi", "malzemeTalepleri"]))).toEqual([
      { key: KADEME_KEY, children: [MATERIAL_TRACKING_ITEM] },
    ]);
  });

  it("removes section headers that have no visible menu items", () => {
    const items = [
      { key: "empty-section", type: "group" },
      { key: "visible-section", type: "group" },
      { key: "38" },
      { key: "last-empty-section", type: "group" },
    ];

    expect(removeEmptyMenuGroups(items)).toEqual([{ key: "visible-section", type: "group" }, { key: "38" }]);
  });
});
