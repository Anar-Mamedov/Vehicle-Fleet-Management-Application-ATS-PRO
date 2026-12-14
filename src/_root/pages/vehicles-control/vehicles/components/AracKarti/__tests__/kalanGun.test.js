import { describe, expect, it } from "vitest";
import { getKalanGunTonu } from "../kalanGun";

describe("getKalanGunTonu", () => {
  it("marks past, today and the next 15 days as critical", () => {
    expect(getKalanGunTonu(-3)).toBe("kritik");
    expect(getKalanGunTonu(0)).toBe("kritik");
    expect(getKalanGunTonu(15)).toBe("kritik");
  });

  it("marks 16 to 45 days as approaching", () => {
    expect(getKalanGunTonu(16)).toBe("yaklasan");
    expect(getKalanGunTonu(45)).toBe("yaklasan");
  });

  it("marks dates further than 45 days as far", () => {
    expect(getKalanGunTonu(46)).toBe("uzak");
    expect(getKalanGunTonu(365)).toBe("uzak");
  });
});
