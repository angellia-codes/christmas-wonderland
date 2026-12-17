import { describe, expect, it } from "vitest";
import { isCertified, stampKinds } from "./stamps";

const t = 1_700_000_000_000;
const four = { tree: t, cookie: t, card: t, photo: t };

describe("isCertified", () => {
  it("now needs all five stamps", () => {
    expect(stampKinds).toHaveLength(5);
    expect(stampKinds).toContain("nutcracker");
    expect(isCertified({ stamps: { ...four, nutcracker: t }, v: 2 })).toBe(true);
  });

  it("does not unlock with four stamps earned after the Nutcracker arrived", () => {
    expect(isCertified({ stamps: four, v: 2 })).toBe(false);
  });

  it("keeps the certificate for a visitor who finished the old four-stamp passport", () => {
    // Data written by the old app has no version marker.
    expect(isCertified({ stamps: four })).toBe(true);
  });

  it("keeps a remembered legacy certificate after new stamps are written", () => {
    expect(isCertified({ stamps: four, v: 2, legacyCert: true })).toBe(true);
  });

  it("is locked for an incomplete old passport", () => {
    expect(isCertified({ stamps: { tree: t, cookie: t } })).toBe(false);
    expect(isCertified({})).toBe(false);
  });
});
