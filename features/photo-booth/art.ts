import { dark, gift, heart, holly, light, photoStickers, rg, rgU, santaHat, shine, snowflake, sparkle, star, starPath, svg, type Asset } from "../editor/art";

const BROWN = "#59443A";

export const elfHat: Asset = {
  key: "elf-hat",
  label: "Elf hat",
  w: 170,
  h: 150,
  color: "#39765A",
  draw: (c) =>
    svg(
      170,
      150,
      `<defs>${rg("g", c)}${rg("r", "#E85D5D")}${rg("k", "#F5C66A")}</defs>
      <path d="M20 118C40 70 70 30 112 10 118 40 132 70 150 118Z" fill="url(#g)" stroke="url(#g)" stroke-width="8" stroke-linejoin="round"/>
      <path d="M10 112Q85 96 160 112V138Q85 122 10 138Z" fill="url(#r)"/>
      <circle cx="112" cy="12" r="12" fill="url(#k)"/>${shine(70, 70, 10, 16, 0.3)}`,
    ),
};
export const antlers: Asset = {
  key: "antlers",
  label: "Reindeer antlers",
  w: 260,
  h: 150,
  draw: () => {
    const a = "M70 140C64 110 62 84 48 60M58 82C40 76 26 62 22 40M52 66C58 46 54 26 44 12";
    return svg(
      260,
      150,
      `<defs>${rgU("g", "#C9925E", 60, 40, 200)}</defs>
      <g fill="none" stroke="url(#g)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round">
      <path d="${a}"/><path d="${a}" transform="translate(260 0) scale(-1 1)"/></g>
      <g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"><path d="M46 64C38 50 36 40 40 24"/><path d="M214 64C222 50 224 40 220 24"/></g>`,
    );
  },
};
export const redNose: Asset = {
  key: "red-nose",
  label: "Red nose",
  w: 70,
  h: 64,
  draw: () => svg(70, 64, `<defs>${rg("g", "#E8443E")}</defs><ellipse cx="35" cy="32" rx="30" ry="27" fill="url(#g)"/>${shine(26, 22, 9, 6, 0.75)}`),
};
export const glasses: Asset = {
  key: "glasses",
  label: "Festive glasses",
  w: 240,
  h: 90,
  color: "#E85D5D",
  draw: (c) =>
    svg(
      240,
      90,
      `<defs>${rg("g", c)}</defs>
      <g fill="none" stroke="url(#g)" stroke-width="12"><circle cx="66" cy="48" r="36"/><circle cx="174" cy="48" r="36"/><path d="M102 44Q120 30 138 44"/><path d="M30 40L6 28M210 40L234 28" stroke-linecap="round"/></g>
      <circle cx="66" cy="48" r="30" fill="${light(c, 0.75)}" opacity=".35"/><circle cx="174" cy="48" r="30" fill="${light(c, 0.75)}" opacity=".35"/>
      ${shine(52, 34, 9, 5, 0.7)}${shine(160, 34, 9, 5, 0.7)}`,
    ),
};
export const starGlasses: Asset = {
  key: "star-glasses",
  label: "Star glasses",
  w: 250,
  h: 100,
  color: "#F5C66A",
  draw: (c) =>
    svg(
      250,
      100,
      `<defs>${rg("g", c)}</defs>
      <g fill="url(#g)" stroke="url(#g)" stroke-width="10" stroke-linejoin="round"><path d="${starPath(68, 54, 46, 24)}"/><path d="${starPath(182, 54, 46, 24)}"/></g>
      <path d="${starPath(68, 54, 26, 13)}" fill="${dark(c, 0.55)}" opacity=".75"/><path d="${starPath(182, 54, 26, 13)}" fill="${dark(c, 0.55)}" opacity=".75"/>
      <path d="M110 50Q125 40 140 50" fill="none" stroke="url(#g)" stroke-width="9"/>${shine(56, 40, 7, 4, 0.7)}${shine(170, 40, 7, 4, 0.7)}`,
    ),
};
export const beard: Asset = {
  key: "beard",
  label: "Santa beard",
  w: 220,
  h: 200,
  draw: () =>
    svg(
      220,
      200,
      `<defs>${rgU("w", "#FFFFFF", 80, 60, 200)}</defs>
      <path d="M14 40C14 120 50 190 110 192 170 190 206 120 206 40 180 70 150 78 110 64 70 78 40 70 14 40Z" fill="url(#w)" stroke="#E6DED2" stroke-width="3"/>
      <path d="M58 40C78 22 100 30 110 42 120 30 142 22 162 40 150 54 128 56 110 50 92 56 70 54 58 40Z" fill="url(#w)" stroke="#E6DED2" stroke-width="3"/>
      <path d="M86 92Q110 106 134 92" fill="none" stroke="#C9B9A8" stroke-width="5" stroke-linecap="round"/>
      <g fill="none" stroke="#E6DED2" stroke-width="3" stroke-linecap="round"><path d="M60 120Q70 150 92 170"/><path d="M160 120Q150 150 128 170"/></g>`,
    ),
};
export const bowHair: Asset = {
  key: "hair-bow",
  label: "Hair bow",
  w: 130,
  h: 80,
  color: "#E85D5D",
  draw: (c) =>
    svg(130, 80, `<defs>${rg("g", c)}</defs><g fill="url(#g)"><path d="M65 40C40 0 4 10 8 40 12 70 44 66 65 44Z"/><path d="M65 40C90 0 126 10 122 40 118 70 86 66 65 44Z"/><circle cx="65" cy="42" r="14"/></g>${shine(30, 28, 9, 5)}`),
};

export const propGroups = {
  hats: { label: "Hats & antlers", assets: [santaHat, elfHat, antlers, bowHair] },
  faces: { label: "Faces", assets: [glasses, starGlasses, redNose, beard] },
  stickers: { label: "Stickers", assets: [star, snowflake, holly, gift, heart, sparkle, ...photoStickers] },
};

/* ── frames: border-only, so faces are never covered ─────────── */
export const frames = ["none", "candy", "holly", "snow", "gold"] as const;
export type Frame = (typeof frames)[number];

export function drawFrame(frame: Frame, w: number, h: number) {
  if (frame === "none") return null;
  const t = 30; // border thickness; photo slots start at 40
  const ring = `M0 0H${w}V${h}H0Z M${t} ${t + 18}Q${t} ${t} ${t + 18} ${t}H${w - t - 18}Q${w - t} ${t} ${w - t} ${t + 18}V${h - t - 18}Q${w - t} ${h - t} ${w - t - 18} ${h - t}H${t + 18}Q${t} ${h - t} ${t} ${h - t - 18}Z`;
  const fills = {
    candy: `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#FFF8ED"/><rect width="20" height="40" fill="#E85D5D"/></pattern>`,
    holly: `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#39765A"/><circle cx="20" cy="20" r="5" fill="#E85D5D"/></pattern>`,
    snow: `<pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#FFFFFF"/><circle cx="10" cy="12" r="4" fill="#C9E4F2"/><circle cx="30" cy="30" r="3" fill="#C9E4F2"/></pattern>`,
    gold: `<pattern id="p" width="48" height="48" patternUnits="userSpaceOnUse"><rect width="48" height="48" fill="#F5C66A"/><path d="${starPath(24, 25, 9, 4)}" fill="#FFF8ED"/></pattern>`,
  };
  const corners =
    frame === "holly"
      ? [
          [0, 0],
          [w - 120, 0],
          [0, h - 84],
          [w - 120, h - 84],
        ]
          .map(([x, y]) => `<g transform="translate(${x} ${y})">${holly.draw("").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>`)
          .join("")
      : "";
  return svg(w, h, `<defs>${fills[frame]}</defs><path d="${ring}" fill="url(#p)" fill-rule="evenodd"/><path d="${ring}" fill="none" stroke="${BROWN}" stroke-opacity=".12" stroke-width="4" fill-rule="evenodd"/>${corners}`);
}

/* ── layouts (artwork units) ─────────────────────────────────── */
export type Slot = { x: number; y: number; w: number; h: number };
export const layouts = {
  single: { label: "Single photo", w: 1000, h: 1250, slots: [{ x: 40, y: 40, w: 920, h: 1170 }], caption: null },
  polaroid: { label: "Polaroid", w: 1000, h: 1200, slots: [{ x: 60, y: 60, w: 880, h: 880 }], caption: 1070 },
  strip: {
    label: "Two-photo strip",
    w: 600,
    h: 1520,
    slots: [
      { x: 40, y: 40, w: 520, h: 620 },
      { x: 40, y: 690, w: 520, h: 620 },
    ],
    caption: 1410,
  },
  collage: {
    label: "Four-photo collage",
    w: 1000,
    h: 1000,
    slots: [
      { x: 40, y: 40, w: 445, h: 445 },
      { x: 515, y: 40, w: 445, h: 445 },
      { x: 40, y: 515, w: 445, h: 445 },
      { x: 515, y: 515, w: 445, h: 445 },
    ],
    caption: null,
  },
} satisfies Record<string, { label: string; w: number; h: number; slots: Slot[]; caption: number | null }>;
export type Layout = keyof typeof layouts;
