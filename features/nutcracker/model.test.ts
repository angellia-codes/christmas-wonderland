import { describe, expect, it } from "vitest";
import {
  BEARD_COLORS,
  DEFAULT_SETTINGS,
  PALETTE,
  PART_STYLES,
  limitPlaqueInput,
  normalizePlaque,
  setPart,
  surpriseMe,
  type PartId,
} from "./model";

/** Deterministic rng (mulberry32). */
function seeded(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const parts = Object.keys(PART_STYLES) as PartId[];

describe("DEFAULT_SETTINGS", () => {
  it("matches the spec's default look", () => {
    const p = DEFAULT_SETTINGS.parts;
    expect(p.jacket).toEqual({ style: "classic", color: "#E85D5D" });
    expect(p.trousers.color).toBe("#39765A");
    expect(p.boots.color).toBe("#59443A");
    expect(p.belt).toEqual({ style: "plain", color: "#F5C66A" });
    expect(p.hat).toEqual({ style: "soldier", color: "#E85D5D" });
    expect(p.face).toEqual({ style: "happy", color: "#FFFFFF" });
    expect(DEFAULT_SETTINGS.plaque).toBe("Captain");
    expect(DEFAULT_SETTINGS.background).toBe("cream");
  });

  it("uses the exact palette", () => {
    expect(PALETTE).toEqual(["#E85D5D", "#39765A", "#F5C66A", "#F5B9C8", "#FFFFFF", "#59443A"]);
  });
});

describe("setPart", () => {
  it("returns a new object and leaves the input alone", () => {
    const next = setPart(DEFAULT_SETTINGS, "jacket", { color: "#F5B9C8" });
    expect(next).not.toBe(DEFAULT_SETTINGS);
    expect(next.parts.jacket.color).toBe("#F5B9C8");
    expect(DEFAULT_SETTINGS.parts.jacket.color).toBe("#E85D5D");
  });

  it("rejects a style the part doesn't have", () => {
    expect(setPart(DEFAULT_SETTINGS, "trousers", { style: "crown" })).toBe(DEFAULT_SETTINGS);
  });

  it("rejects a colour outside the palette", () => {
    expect(setPart(DEFAULT_SETTINGS, "hat", { color: "#123456" })).toBe(DEFAULT_SETTINGS);
  });

  it("only lets the face use beard colours", () => {
    expect(setPart(DEFAULT_SETTINGS, "face", { color: "#E85D5D" })).toBe(DEFAULT_SETTINGS);
    expect(setPart(DEFAULT_SETTINGS, "face", { color: "#8A5A3B" }).parts.face.color).toBe("#8A5A3B");
  });

  it("returns the input when nothing changes", () => {
    expect(setPart(DEFAULT_SETTINGS, "hat", { style: "soldier" })).toBe(DEFAULT_SETTINGS);
  });
});

describe("surpriseMe", () => {
  it("changes at least one part and keeps every value valid", () => {
    for (let seed = 1; seed < 50; seed++) {
      const next = surpriseMe(DEFAULT_SETTINGS, seeded(seed));
      expect(parts.some((p) => JSON.stringify(next.parts[p]) !== JSON.stringify(DEFAULT_SETTINGS.parts[p]))).toBe(true);
      for (const p of parts) {
        expect(PART_STYLES[p]).toContain(next.parts[p].style);
        expect(p === "face" ? BEARD_COLORS : PALETTE).toContain(next.parts[p].color);
      }
      expect(next.plaque).toBe(DEFAULT_SETTINGS.plaque);
      expect(next.background).toBe(DEFAULT_SETTINGS.background);
    }
  });

  it("still changes something with an rng that always returns 0", () => {
    const allFirst = Object.fromEntries(parts.map((p) => [p, { style: PART_STYLES[p][0], color: (p === "face" ? BEARD_COLORS : PALETTE)[0] }]));
    const s = { ...DEFAULT_SETTINGS, parts: allFirst as typeof DEFAULT_SETTINGS.parts };
    const next = surpriseMe(s, () => 0);
    expect(next).not.toEqual(s);
  });
});

describe("normalizePlaque", () => {
  it("trims", () => expect(normalizePlaque("  Nina  ")).toBe("Nina"));
  it("caps at 16 characters", () => expect(normalizePlaque("x".repeat(40))).toHaveLength(16));
  it("keeps emoji intact", () => {
    expect(normalizePlaque("🎄Bo")).toBe("🎄Bo");
    const out = normalizePlaque("🎄".repeat(20));
    expect(out).toBe("🎄".repeat(16));
  });
  it("does not split a combined emoji at the cap", () => {
    const family = "👨‍👩‍👧";
    const out = normalizePlaque("a".repeat(15) + family + "zz");
    expect(out).toBe("a".repeat(15) + family);
  });
  it("leaves empty input empty", () => {
    expect(normalizePlaque("")).toBe("");
    expect(normalizePlaque("    ")).toBe("");
  });
});

describe("limitPlaqueInput", () => {
  it("keeps a trailing space while typing", () => expect(limitPlaqueInput("Nina ")).toBe("Nina "));
  it("drops leading spaces", () => expect(limitPlaqueInput("  Bo")).toBe("Bo"));
  it("caps a 40-character paste at 16", () => expect(limitPlaqueInput("y".repeat(40))).toBe("y".repeat(16)));
});
