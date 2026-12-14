import { describe, expect, it } from "vitest";
import { toNullable, toNullableId } from "../formValueUtils";

describe("toNullable", () => {
  it("turns empty text and undefined into null", () => {
    expect(toNullable("")).toBeNull();
    expect(toNullable(undefined)).toBeNull();
    expect(toNullable(null)).toBeNull();
  });

  it("keeps real values, including 0", () => {
    expect(toNullable("BEYAZ")).toBe("BEYAZ");
    expect(toNullable(0)).toBe(0);
  });
});

describe("toNullableId", () => {
  it("turns 0, empty text and undefined into null", () => {
    expect(toNullableId(0)).toBeNull();
    expect(toNullableId("")).toBeNull();
    expect(toNullableId(undefined)).toBeNull();
  });

  it("keeps real ids", () => {
    expect(toNullableId(42)).toBe(42);
  });
});
