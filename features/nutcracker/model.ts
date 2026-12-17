/* Nutcracker design model: pure data + helpers, no React, no Konva. */

export type PartId = "hat" | "face" | "jacket" | "belt" | "trousers" | "boots";
export type PartState = { style: string; color: string };
export type Background = "cream" | "snow" | "transparent";

export type Settings = {
  parts: Record<PartId, PartState>;
  plaque: string;
  background: Background;
};

/** Back to front, the order parts are drawn in. */
export const PART_ORDER: readonly PartId[] = ["boots", "trousers", "jacket", "belt", "face", "hat"];

/** Christmas Red, Forest Green, Golden Yellow, Pastel Pink, Snow White, Dark Brown. */
export const PALETTE: readonly string[] = ["#E85D5D", "#39765A", "#F5C66A", "#F5B9C8", "#FFFFFF", "#59443A"];
/** Beard and moustache colours (the face part's colour): white, brown, gold. */
export const BEARD_COLORS: readonly string[] = ["#FFFFFF", "#8A5A3B", "#F5C66A"];

export const PART_STYLES: Record<PartId, readonly string[]> = {
  hat: ["soldier", "crown", "santa"],
  face: ["happy", "wink", "surprised"],
  jacket: ["classic", "double", "sweater"],
  belt: ["plain", "sash"],
  trousers: ["default"],
  boots: ["default"],
};

export const PART_LABELS: Record<PartId, string> = {
  hat: "Hat",
  face: "Face",
  jacket: "Jacket",
  belt: "Belt",
  trousers: "Trousers",
  boots: "Boots",
};

export const STYLE_LABELS: Record<string, string> = {
  soldier: "Tall soldier hat",
  crown: "Crown",
  santa: "Santa hat",
  happy: "Happy",
  wink: "Cheeky wink",
  surprised: "Surprised",
  classic: "Classic soldier",
  double: "Double-breasted",
  sweater: "Cosy sweater",
  plain: "Plain belt",
  sash: "Gold sash",
  default: "Classic",
};

export const colorsFor = (part: PartId) => (part === "face" ? BEARD_COLORS : PALETTE);

export const PLAQUE_MAX = 16;
export const DEFAULT_PLAQUE = "Captain";

export const DEFAULT_SETTINGS: Settings = {
  parts: {
    hat: { style: "soldier", color: "#E85D5D" },
    face: { style: "happy", color: "#FFFFFF" },
    jacket: { style: "classic", color: "#E85D5D" },
    belt: { style: "plain", color: "#F5C66A" },
    trousers: { style: "default", color: "#39765A" },
    // The spec's "black-brown" boots: the darkest palette colour.
    boots: { style: "default", color: "#59443A" },
  },
  plaque: DEFAULT_PLAQUE,
  background: "cream",
};

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** Change one part. A style or colour that part doesn't allow leaves the design untouched. */
export function setPart(s: Settings, part: PartId, patch: Partial<PartState>): Settings {
  const cur = s.parts[part];
  const next = { ...cur, ...patch };
  if (!PART_STYLES[part].includes(next.style)) return s;
  const color = colorsFor(part).find((c) => same(c, next.color));
  if (!color) return s;
  if (next.style === cur.style && color === cur.color) return s;
  return { ...s, parts: { ...s.parts, [part]: { style: next.style, color } } };
}

const pick = <T,>(list: readonly T[], rng: () => number) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** Random style + colour for every part, in one new design (so one undo reverses it). */
export function surpriseMe(s: Settings, rng: () => number = Math.random): Settings {
  for (let attempt = 0; attempt < 5; attempt++) {
    const parts = Object.fromEntries(
      (Object.keys(PART_STYLES) as PartId[]).map((p) => [p, { style: pick(PART_STYLES[p], rng), color: pick(colorsFor(p), rng) }]),
    ) as Record<PartId, PartState>;
    const changed = (Object.keys(parts) as PartId[]).some(
      (p) => parts[p].style !== s.parts[p].style || parts[p].color !== s.parts[p].color,
    );
    if (changed) return { ...s, parts };
  }
  // Astronomically unlikely, but always give the visitor *something* new.
  const jacket = s.parts.jacket;
  const color = PALETTE[(PALETTE.indexOf(jacket.color) + 1) % PALETTE.length];
  return { ...s, parts: { ...s.parts, jacket: { ...jacket, color } } };
}

const graphemes = (s: string) => Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s), (g) => g.segment);

/** Trim, then cap at 16 user-visible characters without splitting an emoji. */
export function normalizePlaque(input: string): string {
  return limitPlaqueInput(input).trimEnd();
}

/** While typing: drop leading spaces and cap at 16 characters, but keep a trailing space
 *  so the visitor can type the next word. `normalizePlaque` tidies up afterwards. */
export function limitPlaqueInput(input: string): string {
  const t = input.trimStart();
  const chars = graphemes(t);
  return chars.length <= PLAQUE_MAX ? t : chars.slice(0, PLAQUE_MAX).join("");
}
