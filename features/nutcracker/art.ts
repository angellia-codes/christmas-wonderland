/* Clay nutcracker drawn in code. Every part is a full-canvas SVG (800 × 1000 artwork units),
   so parts line up by construction: no anchors file, no per-part offsets. Shapes are lit
   from the top-left with the same soft radial gradients as the cookies and tree. */

import { dark, gift, holly, light, luminance, mix, shine, snowflake, star, starPath, svg, type Asset } from "../editor/art";
import type { PartId } from "./model";


export const W = 800;
export const H = 1000;

const GOLD = "#F5C66A";
const CREAM = "#FFF8ED";
const RED = "#E85D5D";
const GREEN = "#39765A";
const BROWN = "#59443A";
const SKIN = "#F7D3B9";
const WOOD = "#B9784F";

/* ── clay shading ─────────────────────────────────────────────── */

/** Light-colour shadows go toward a warm cream instead of brown, so white clay never reads grey. */
const WARM_SHADOW = "#DCC3A3";

/** Highlight, base and shadow tones for one clay colour. */
export function clayShades(c: string) {
  if (luminance(c) > 0.85) return { hi: mix(c, "#FFFFFF", 0.7), mid: c, lo: mix(c, WARM_SHADOW, 0.6) };
  return { hi: light(c, 0.35), mid: c, lo: dark(c, 0.3) };
}

/** Radial clay gradient in artwork units (light source up and to the left of cx, cy). */
function clay(id: string, c: string, cx: number, cy: number, r: number) {
  const s = clayShades(c);
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${s.hi}"/><stop offset=".55" stop-color="${s.mid}"/><stop offset="1" stop-color="${s.lo}"/></radialGradient>`;
}

/** Trim (buttons, braid) that stays visible on any jacket colour. */
const trimFor = (c: string) => (c.toUpperCase() === GOLD ? CREAM : GOLD);

/** Full-canvas part, rendered at 2× so the 2× export stays crisp. */
function part(defs: string, inner: string) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 2}" height="${H * 2}" viewBox="0 0 ${W} ${H}"><defs><filter id="sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="${BROWN}" flood-opacity=".22"/></filter>${defs}</defs><g filter="url(#sh)">${inner}</g></svg>`;
}

/* ── body (never recoloured): wooden base, plaque board, head, ears ── */

export function drawBase() {
  return part(
    `${clay("wood", WOOD, 300, 860, 360)}${clay("wtop", light(WOOD, 0.15), 330, 850, 260)}${clay("plq", GOLD, 330, 890, 260)}${clay("skin", SKIN, 360, 250, 170)}`,
    `<path d="M170 868V930A230 42 0 0 0 630 930V868Z" fill="url(#wood)"/>
    <ellipse cx="400" cy="868" rx="230" ry="42" fill="url(#wtop)"/>
    <ellipse cx="400" cy="866" rx="200" ry="30" fill="${dark(WOOD, 0.15)}" opacity=".35"/>
    <rect x="245" y="886" width="310" height="58" rx="18" fill="url(#plq)" stroke="${dark(GOLD, 0.25)}" stroke-width="4"/>
    <rect x="257" y="896" width="286" height="38" rx="12" fill="${CREAM}" opacity=".55"/>
    <rect x="372" y="370" width="56" height="40" rx="14" fill="url(#skin)"/>
    <circle cx="293" cy="300" r="22" fill="url(#skin)"/><circle cx="507" cy="300" r="22" fill="url(#skin)"/>
    <circle cx="400" cy="290" r="108" fill="url(#skin)"/>
    ${shine(355, 235, 26, 16, 0.4)}`,
  );
}

/** Where the plaque text sits (artwork units). */
export const PLAQUE_BOX = { x: 262, y: 896, w: 276, h: 38 };

/* ── parts ────────────────────────────────────────────────────── */

function boots(_style: string, c: string) {
  const one = (cx: number, toe: number) =>
    `<rect x="${cx - 50}" y="762" width="100" height="86" rx="26" fill="url(#b)"/>
    <ellipse cx="${cx + toe}" cy="850" rx="60" ry="22" fill="url(#b)"/>
    <rect x="${cx - 54}" y="758" width="108" height="20" rx="10" fill="${clayShades(c).hi}"/>
    ${shine(cx - 18, 800, 9, 20, 0.35)}`;
  return part(clay("b", c, 340, 770, 260), one(345, -10) + one(455, 10));
}

function trousers(_style: string, c: string) {
  const s = clayShades(c);
  return part(
    clay("t", c, 340, 620, 260),
    `<rect x="292" y="590" width="216" height="92" rx="34" fill="url(#t)"/>
    <rect x="298" y="610" width="96" height="172" rx="38" fill="url(#t)"/>
    <rect x="406" y="610" width="96" height="172" rx="38" fill="url(#t)"/>
    <path d="M400 640V700" stroke="${s.lo}" stroke-width="5" stroke-linecap="round" opacity=".6"/>
    <path d="M308 640V770M492 640V770" stroke="${trimFor(c)}" stroke-width="8" stroke-linecap="round" opacity=".9"/>
    ${shine(330, 660, 10, 34, 0.3)}`,
  );
}

function jacket(style: string, c: string) {
  const s = clayShades(c);
  const trim = trimFor(c);
  const gloves = `<circle cx="252" cy="616" r="36" fill="url(#gl)"/><circle cx="548" cy="616" r="36" fill="url(#gl)"/>${shine(240, 602, 9, 6, 0.6)}${shine(536, 602, 9, 6, 0.6)}`;
  const body = `<rect x="215" y="398" width="76" height="210" rx="38" fill="url(#j)"/>
    <rect x="509" y="398" width="76" height="210" rx="38" fill="url(#j)"/>
    <rect x="280" y="384" width="240" height="238" rx="54" fill="url(#j)"/>`;
  const button = (x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="11" fill="${trim}" stroke="${dark(trim, 0.25)}" stroke-width="3"/>${shine(x - 3, y - 4, 3, 2, 0.7)}`;

  let detail = "";
  if (style === "classic") {
    detail =
      [455, 495, 535].map((y) => `<path d="M335 ${y}H465" stroke="${trim}" stroke-width="7" stroke-linecap="round"/>`).join("") +
      [455, 495, 535, 575].map((y) => button(400, y)).join("") +
      `<rect x="280" y="384" width="240" height="26" rx="13" fill="${s.hi}"/>` +
      `<path d="M218 570H288M512 570H582" stroke="${trim}" stroke-width="9" stroke-linecap="round"/>`;
  } else if (style === "double") {
    detail =
      `<path d="M318 392L400 470 482 392" fill="none" stroke="${s.lo}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M400 470V615" stroke="${s.lo}" stroke-width="5" stroke-linecap="round" opacity=".7"/>` +
      [480, 525, 570].flatMap((y) => [button(358, y), button(442, y)]).join("") +
      `<path d="M218 576H288M512 576H582" stroke="${trim}" stroke-width="9" stroke-linecap="round"/>`;
  } else {
    // Cosy sweater: ribbed cuffs and hem, a band of little cream trees across the chest.
    const ribs = (x1: number, x2: number, y: number) =>
      Array.from({ length: Math.floor((x2 - x1) / 14) }, (_, i) => `<path d="M${x1 + 7 + i * 14} ${y}v22" stroke="${s.lo}" stroke-width="4" stroke-linecap="round"/>`).join("");
    const trees = [325, 362, 400, 438, 475].map((x) => `<path d="M${x} 468L${x + 13} 492H${x - 13}Z" fill="${CREAM}" stroke="${CREAM}" stroke-width="4" stroke-linejoin="round"/>`).join("");
    detail =
      `<rect x="280" y="384" width="240" height="30" rx="15" fill="${s.hi}"/>${ribs(286, 514, 388)}` +
      `<path d="M286 456H514M286 504H514" stroke="${CREAM}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>${trees}` +
      `<rect x="282" y="590" width="236" height="32" rx="16" fill="${s.lo}" opacity=".35"/>${ribs(290, 512, 595)}` +
      `<rect x="215" y="572" width="76" height="34" rx="17" fill="${s.lo}" opacity=".35"/><rect x="509" y="572" width="76" height="34" rx="17" fill="${s.lo}" opacity=".35"/>`;
  }
  return part(
    `${clay("j", c, 330, 420, 320)}${clay("gl", "#FFFFFF", 240, 600, 60)}`,
    body + detail + shine(320, 430, 14, 30, 0.3) + gloves,
  );
}

function belt(style: string, c: string) {
  const s = clayShades(c);
  const buckle = c.toUpperCase() === GOLD ? CREAM : GOLD;
  if (style === "sash") {
    return part(
      clay("s", c, 330, 420, 300),
      `<path d="M300 392L332 380 520 590 490 618Z" fill="url(#s)" stroke="url(#s)" stroke-width="18" stroke-linejoin="round"/>
      <path d="M322 395L505 600" stroke="${s.hi}" stroke-width="5" stroke-linecap="round" opacity=".7"/>
      <path d="M486 604L470 664 496 652 508 676 516 610Z" fill="url(#s)"/>
      <circle cx="498" cy="604" r="24" fill="url(#s)" stroke="${s.lo}" stroke-width="4"/>
      <circle cx="498" cy="604" r="9" fill="${buckle}"/>`,
    );
  }
  return part(
    clay("s", c, 330, 590, 260),
    `<rect x="276" y="580" width="248" height="42" rx="14" fill="url(#s)"/>
    <path d="M286 588H514" stroke="${s.hi}" stroke-width="4" stroke-linecap="round" opacity=".7"/>
    <rect x="370" y="572" width="60" height="58" rx="12" fill="none" stroke="${buckle}" stroke-width="11"/>
    <rect x="370" y="572" width="60" height="58" rx="12" fill="none" stroke="${dark(buckle, 0.2)}" stroke-width="2"/>`,
  );
}

function face(style: string, c: string) {
  const s = clayShades(c);
  const eye = (x: number, r = 11) => `<circle cx="${x}" cy="282" r="${r}" fill="${BROWN}"/><circle cx="${x - 3}" cy="${279 - r / 4}" r="${r / 3}" fill="#fff"/>`;
  const closed = (x: number) => `<path d="M${x - 13} 286Q${x} 270 ${x + 13} 286" fill="none" stroke="${BROWN}" stroke-width="7" stroke-linecap="round"/>`;
  const brow = (x: number, lift = 0) =>
    `<path d="M${x - 18} ${254 - lift}Q${x} ${242 - lift} ${x + 18} ${254 - lift}" fill="none" stroke="${s.lo}" stroke-width="9" stroke-linecap="round"/>`;
  let eyes = "";
  let mouth = "";
  if (style === "happy") {
    eyes = eye(362) + eye(438) + brow(362) + brow(438);
    mouth = `<path d="M372 352Q400 382 428 352Z" fill="#B84B4B" stroke="#B84B4B" stroke-width="6" stroke-linejoin="round"/><path d="M386 364Q400 374 414 364" fill="none" stroke="#F09A9A" stroke-width="6" stroke-linecap="round"/>`;
  } else if (style === "wink") {
    eyes = eye(362) + closed(438) + brow(362, 6) + brow(438, -2);
    mouth = `<path d="M378 356Q404 376 432 346" fill="none" stroke="#B84B4B" stroke-width="8" stroke-linecap="round"/><path d="M420 362Q430 380 438 362Z" fill="#F09A9A"/>`;
  } else {
    eyes = eye(362, 14) + eye(438, 14) + brow(362, 12) + brow(438, 12);
    mouth = `<ellipse cx="400" cy="362" rx="15" ry="19" fill="#B84B4B"/><ellipse cx="400" cy="370" rx="8" ry="7" fill="#F09A9A"/>`;
  }
  const lobe = (dir: 1 | -1) =>
    `<path d="M400 330C${400 + dir * 24} 316 ${400 + dir * 66} 316 ${400 + dir * 82} 340 ${400 + dir * 90} 352 ${400 + dir * 84} 366 ${400 + dir * 72} 362 ${400 + dir * 58} 352 ${400 + dir * 30} 352 400 346Z" fill="url(#bd)" stroke="${s.lo}" stroke-width="4" stroke-linejoin="round"/>`;
  return part(
    `${clay("bd", c, 360, 330, 190)}${clay("ns", SKIN, 392, 308, 30)}`,
    // Side hair, beard, mouth, cheeks, eyes, nose, moustache (back to front).
    `<ellipse cx="300" cy="258" rx="22" ry="44" fill="url(#bd)"/><ellipse cx="500" cy="258" rx="22" ry="44" fill="url(#bd)"/>
    <path d="M300 320C300 400 340 470 400 474 460 470 500 400 500 320 470 360 440 344 400 344 360 344 330 360 300 320Z" fill="url(#bd)" stroke="url(#bd)" stroke-width="8" stroke-linejoin="round"/>
    <path d="M345 400Q352 430 370 446M455 400Q448 430 430 446M400 410V452" fill="none" stroke="${s.lo}" stroke-width="5" stroke-linecap="round" opacity=".55"/>
    ${mouth}
    <ellipse cx="335" cy="318" rx="20" ry="13" fill="#F5A3A3" opacity=".75"/><ellipse cx="465" cy="318" rx="20" ry="13" fill="#F5A3A3" opacity=".75"/>
    ${eyes}
    ${lobe(-1)}${lobe(1)}
    <circle cx="400" cy="318" r="20" fill="url(#ns)"/>${shine(394, 311, 6, 4, 0.6)}
    ${shine(340, 345, 8, 5, 0.45)}`,
  );
}

function hat(style: string, c: string) {
  const s = clayShades(c);
  if (style === "crown") {
    const gem = c.toUpperCase() === RED ? GREEN : RED;
    return part(
      clay("h", c, 340, 140, 220),
      `<path d="M312 214V140L345 172 372 112 400 160 428 112 455 172 488 140V214Z" fill="url(#h)" stroke="url(#h)" stroke-width="14" stroke-linejoin="round"/>
      <rect x="304" y="186" width="192" height="40" rx="14" fill="url(#h)" stroke="${s.lo}" stroke-width="3"/>
      ${[312, 372, 428, 488].map((x, i) => `<circle cx="${x}" cy="${i === 0 || i === 3 ? 134 : 104}" r="11" fill="${CREAM}"/>`).join("")}
      <circle cx="400" cy="206" r="11" fill="${gem}"/><circle cx="350" cy="206" r="8" fill="${CREAM}"/><circle cx="450" cy="206" r="8" fill="${CREAM}"/>
      ${shine(340, 150, 6, 14, 0.5)}`,
    );
  }
  if (style === "santa") {
    return part(
      `${clay("h", c, 360, 120, 230)}${clay("f", "#FFFFFF", 340, 190, 220)}`,
      `<path d="M300 210C306 120 360 66 430 70 494 74 536 110 552 168 530 140 500 132 486 142 482 168 490 194 494 210Z" fill="url(#h)" stroke="url(#h)" stroke-width="10" stroke-linejoin="round"/>
      <rect x="284" y="184" width="232" height="50" rx="25" fill="url(#f)"/>
      <circle cx="552" cy="172" r="28" fill="url(#f)"/>
      ${shine(380, 110, 18, 12, 0.35)}`,
    );
  }
  // Tall soldier hat: drum-shaped with a dark visor, gold band, cockade and a cream plume.
  return part(
    `${clay("h", c, 350, 100, 230)}${clay("p", CREAM, 390, 36, 50)}${clay("k", GOLD, 395, 115, 30)}`,
    `<ellipse cx="400" cy="46" rx="22" ry="34" fill="url(#p)"/>
    <path d="M316 214L324 78Q400 60 476 78L484 214Z" fill="url(#h)" stroke="url(#h)" stroke-width="10" stroke-linejoin="round"/>
    <ellipse cx="400" cy="78" rx="76" ry="16" fill="${s.hi}"/>
    <rect x="312" y="176" width="176" height="18" rx="9" fill="${trimFor(c)}"/>
    <path d="M300 214Q400 196 500 214L494 232Q400 220 306 232Z" fill="${BROWN}" stroke="${BROWN}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="400" cy="124" r="24" fill="url(#k)"/><path d="${starPath(400, 125, 14, 6)}" fill="${RED}"/>
    ${shine(350, 120, 9, 30, 0.35)}`,
  );
}

export const drawPart: Record<PartId, (style: string, color: string) => string> = { boots, trousers, jacket, belt, face, hat };

/** Tap targets in artwork units, listed bottom to top: the last one wins where they overlap.
 *  Each is at least 120 units on its short side: ≥ 44 px even on a 375 px phone, where the
 *  stage is only about 310 px wide. */
export const HIT_BOXES: { part: PartId; x: number; y: number; w: number; h: number }[] = [
  { part: "boots", x: 270, y: 760, w: 260, h: 124 },
  { part: "trousers", x: 288, y: 596, w: 224, h: 164 },
  { part: "jacket", x: 205, y: 384, w: 390, h: 272 },
  { part: "face", x: 278, y: 190, w: 244, h: 284 },
  { part: "hat", x: 270, y: 0, w: 300, h: 214 },
  { part: "belt", x: 270, y: 541, w: 260, h: 122 },
];

/* ── extras (stickers) ────────────────────────────────────────── */

const rg = (id: string, c: string) => {
  const s = clayShades(c);
  return `<radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${s.hi}"/><stop offset=".5" stop-color="${s.mid}"/><stop offset="1" stop-color="${s.lo}"/></radialGradient>`;
};

export const medal: Asset = {
  key: "medal",
  label: "Medal",
  w: 80,
  h: 110,
  color: RED,
  draw: (c) =>
    svg(
      80,
      110,
      `<defs>${rg("g", c)}${rg("k", GOLD)}</defs>
      <path d="M18 4H38L50 52H30ZM62 4H42L30 52H50Z" fill="url(#g)" stroke="url(#g)" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="40" cy="72" r="30" fill="url(#k)"/><circle cx="40" cy="72" r="22" fill="none" stroke="${dark(GOLD, 0.2)}" stroke-width="3"/>
      <path d="${starPath(40, 73, 14, 6)}" fill="${dark(GOLD, 0.25)}"/>${shine(30, 60, 6, 4, 0.6)}`,
    ),
};

/** A pair, spaced to sit on both shoulders at scale 1. */
export const epaulettes: Asset = {
  key: "epaulettes",
  label: "Gold epaulettes",
  w: 360,
  h: 84,
  color: GOLD,
  draw: (c) => {
    const pad = (x: number) =>
      `<ellipse cx="${x}" cy="32" rx="48" ry="26" fill="url(#g)"/>` +
      Array.from({ length: 7 }, (_, i) => `<path d="M${x - 39 + i * 13} 48v26" stroke="${dark(c, 0.15)}" stroke-width="7" stroke-linecap="round"/>`).join("") +
      shine(x - 14, 24, 10, 5, 0.5);
    return svg(360, 84, `<defs>${rg("g", c)}</defs>${pad(52)}${pad(308)}`);
  },
};

/** Drawn on the diagonal in a square box, so it sits nicely in the tray and at the hip. */
export const candySword: Asset = {
  key: "candy-sword",
  label: "Candy-cane sword",
  w: 150,
  h: 150,
  color: RED,
  draw: (c) => {
    const blade = "M32 12V128";
    return svg(
      150,
      150,
      `<defs>${rg("k", GOLD)}</defs><g transform="translate(117 0) rotate(45) translate(-32 0) scale(.86)">
      <path d="${blade}" stroke="${dark(CREAM, 0.12)}" stroke-width="22" stroke-linecap="round"/>
      <path d="${blade}" stroke="${CREAM}" stroke-width="18" stroke-linecap="round"/>
      <path d="${blade}" stroke="${c}" stroke-width="18" stroke-dasharray="12 12"/>
      <path d="M27 18V124" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>
      <rect x="6" y="128" width="52" height="14" rx="7" fill="url(#k)"/>
      <rect x="25" y="140" width="14" height="26" rx="6" fill="${BROWN}"/>
      <circle cx="32" cy="170" r="8" fill="url(#k)"/></g>`,
    );
  },
};

/** Where each extra lands when tapped (artwork units), and how big. */
export const EXTRA_SPOTS: Record<string, { x: number; y: number; scale: number }> = {
  medal: { x: 345, y: 480, scale: 1.3 },
  epaulettes: { x: 400, y: 404, scale: 1 },
  "candy-sword": { x: 615, y: 640, scale: 1.3 },
  drum: { x: 560, y: 720, scale: 1.4 },
  wreath: { x: 455, y: 480, scale: 1 },
  holly: { x: 450, y: 196, scale: 0.9 },
  snowflake: { x: 190, y: 220, scale: 1.2 },
  star: { x: 610, y: 180, scale: 1.2 },
  gift: { x: 220, y: 800, scale: 1.3 },
};

export const drum: Asset = {
  key: "drum",
  label: "Drum",
  w: 120,
  h: 120,
  color: RED,
  draw: (c) =>
    svg(
      120,
      120,
      `<defs>${rg("g", c)}${rg("w", CREAM)}</defs>
      <path d="M14 22L54 50M106 22L66 50" stroke="${WOOD}" stroke-width="7" stroke-linecap="round"/>
      <circle cx="14" cy="22" r="7" fill="${CREAM}"/><circle cx="106" cy="22" r="7" fill="${CREAM}"/>
      <path d="M18 56V96A42 14 0 0 0 102 96V56Z" fill="url(#g)"/>
      <path d="M22 62L40 96 58 62 76 96 94 62" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="15" y="92" width="90" height="10" rx="5" fill="${GOLD}"/>
      <ellipse cx="60" cy="56" rx="42" ry="14" fill="url(#w)" stroke="${GOLD}" stroke-width="5"/>`,
    ),
};

export const wreath: Asset = {
  key: "wreath",
  label: "Wreath",
  w: 110,
  h: 110,
  color: RED,
  draw: (c) =>
    svg(
      110,
      110,
      `<defs>${rg("g", "#4E8F6B")}${rg("b", c)}</defs>
      <circle cx="55" cy="55" r="36" fill="none" stroke="url(#g)" stroke-width="24"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="55" cy="19" rx="9" ry="14" fill="${light("#4E8F6B", 0.15)}" transform="rotate(${a} 55 55)"/>`).join("")}
      ${[[30, 36], [82, 40], [36, 82], [78, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#D84A4A"/>`).join("")}
      <path d="M55 92C40 74 26 82 32 92 36 98 48 96 55 92ZM55 92C70 74 84 82 78 92 74 98 62 96 55 92Z" fill="url(#b)"/>
      <circle cx="55" cy="92" r="7" fill="url(#b)"/>`,
    ),
};

/** The extras tray, in display order. */
export const extras: Asset[] = [medal, epaulettes, candySword, drum, wreath, holly, snowflake, star, gift];
