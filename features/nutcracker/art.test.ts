import { describe, expect, it } from "vitest";
import { luminance } from "../editor/art";
import { BEARD_COLORS, PALETTE, PART_STYLES, type PartId } from "./model";
import { HIT_BOXES, clayShades, drawBase, drawPart, extras } from "./art";

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

describe("clayShades", () => {
  it("keeps every palette colour as the base tone", () => {
    for (const c of [...PALETTE, ...BEARD_COLORS]) expect(clayShades(c).mid).toBe(c);
  });

  it("shades white toward warm cream, never grey", () => {
    const { lo } = clayShades("#FFFFFF");
    expect(luminance(lo)).toBeGreaterThanOrEqual(0.78);
    const [r, , b] = rgb(lo);
    expect(r).toBeGreaterThan(b);
  });

  it("gives every colour a lighter highlight and a darker shadow", () => {
    for (const c of PALETTE) {
      const s = clayShades(c);
      expect(luminance(s.hi)).toBeGreaterThanOrEqual(luminance(c));
      expect(luminance(s.lo)).toBeLessThan(luminance(c));
    }
  });
});

describe("drawPart", () => {
  it("draws every style in every allowed colour as a full-canvas SVG", () => {
    expect(drawBase()).toMatch(/^<svg[^>]*viewBox="0 0 800 1000"/);
    for (const p of Object.keys(PART_STYLES) as PartId[]) {
      for (const style of PART_STYLES[p]) {
        for (const c of p === "face" ? BEARD_COLORS : PALETTE) {
          const out = drawPart[p](style, c);
          expect(out).toMatch(/^<svg[^>]*viewBox="0 0 800 1000"/);
          expect(out).not.toContain("undefined");
          expect(out).not.toContain("NaN");
        }
      }
    }
  });

  it("draws styles that differ from one another", () => {
    for (const p of Object.keys(PART_STYLES) as PartId[]) {
      const outs = PART_STYLES[p].map((s) => drawPart[p](s, PALETTE[0]));
      expect(new Set(outs).size).toBe(outs.length);
    }
  });
});

describe("HIT_BOXES", () => {
  it("covers every part once", () => {
    expect(HIT_BOXES.map((b) => b.part).sort()).toEqual(Object.keys(PART_STYLES).sort());
  });

  it("is at least 44 px on its short side on a 375 px phone (stage about 310 px wide)", () => {
    const scale = 310 / 800;
    for (const b of HIT_BOXES) expect(Math.min(b.w, b.h) * scale).toBeGreaterThanOrEqual(44);
  });

  it("puts the belt above the jacket", () => {
    const order = HIT_BOXES.map((b) => b.part);
    expect(order.indexOf("belt")).toBeGreaterThan(order.indexOf("jacket"));
  });
});

describe("extras", () => {
  it("has 8 to 10 stickers with unique keys", () => {
    expect(extras.length).toBeGreaterThanOrEqual(8);
    expect(extras.length).toBeLessThanOrEqual(10);
    expect(new Set(extras.map((a) => a.key)).size).toBe(extras.length);
  });
});
