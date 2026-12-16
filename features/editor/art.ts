/* Clay-style SVG art kit. Every asset is a tiny SVG string drawn from code, so
   it recolors for free, stays crisp at any export size and weighs nothing. */

export type Asset = {
  key: string;
  label: string;
  w: number;
  h: number;
  /** Default fill; present only when the asset can be recolored. */
  color?: string;
  draw: (color: string) => string;
};

/* ── color + svg helpers ─────────────────────────────────────── */
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mix(a: string, b: string, t: number) {
  const A = rgb(a);
  const B = rgb(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
export const light = (c: string, t = 0.4) => mix(c, "#ffffff", t);
export const dark = (c: string, t = 0.3) => mix(c, "#3a2620", t);
export const luminance = (c: string) => {
  const [r, g, b] = rgb(c);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

/** Soft clay radial gradient, lit from the top-left. */
export const rg = (id: string, c: string) =>
  `<radialGradient id="${id}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${light(c, 0.5)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, 0.32)}"/></radialGradient>`;
/** Same gradient in user space, so several overlapping shapes read as one lump of clay. */
export const rgU = (id: string, c: string, cx: number, cy: number, r: number) =>
  `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset="0" stop-color="${light(c, 0.35)}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, 0.3)}"/></radialGradient>`;
export const svg = (w: number, h: number, inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inner}</svg>`;
export const shine = (cx: number, cy: number, rx: number, ry: number, o = 0.55) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"/>`;
export const svgUrl = (s: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);

export function starPath(cx: number, cy: number, R: number, r: number, n = 5) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R;
    const a = (Math.PI / n) * i - Math.PI / 2;
    d += `${i ? "L" : "M"}${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  }
  return d + "Z";
}

/** Zig-zag polyline between two points: the classic piped-icing squiggle. */
export function zig(x1: number, y1: number, x2: number, y2: number, n = 6, amp = 10) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  let d = `M${x1} ${y1}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const s = i === n ? 0 : i % 2 ? amp : -amp;
    d += ` L${(x1 + dx * t + nx * s).toFixed(1)} ${(y1 + dy * t + ny * s).toFixed(1)}`;
  }
  return d;
}

const GOLD = "#E3B04B";
const CREAM = "#FFF8ED";
const RED = "#E85D5D";
const GREEN = "#39765A";
const BROWN = "#59443A";

/* ── shared decorations ──────────────────────────────────────── */
const baubleBase = (c: string, extra = "") =>
  svg(
    80,
    96,
    `<defs>${rg("g", c)}${rg("k", GOLD)}<clipPath id="c"><circle cx="40" cy="58" r="34"/></clipPath></defs>
    <circle cx="40" cy="8" r="5" fill="none" stroke="#B88A3A" stroke-width="3"/>
    <rect x="30" y="12" width="20" height="13" rx="4" fill="url(#k)"/>
    <circle cx="40" cy="58" r="34" fill="url(#g)"/>
    <g clip-path="url(#c)">${extra}</g>${shine(28, 44, 9, 6)}`,
  );

export const bauble: Asset = { key: "bauble", label: "Bauble", w: 80, h: 96, color: RED, draw: (c) => baubleBase(c) };
export const baubleStripe: Asset = {
  key: "bauble-stripe",
  label: "Striped bauble",
  w: 80,
  h: 96,
  color: GREEN,
  draw: (c) =>
    baubleBase(
      c,
      `<rect y="49" width="80" height="13" fill="${CREAM}" opacity=".95"/><rect y="66" width="80" height="5" fill="${GOLD}"/>`,
    ),
};
export const baubleDots: Asset = {
  key: "bauble-dots",
  label: "Dotty bauble",
  w: 80,
  h: 96,
  color: "#5B8FB0",
  draw: (c) =>
    baubleBase(
      c,
      [
        [24, 60],
        [40, 74],
        [56, 58],
        [40, 44],
        [26, 80],
        [56, 80],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${CREAM}"/>`)
        .join(""),
    ),
};
export const drop: Asset = {
  key: "drop",
  label: "Teardrop",
  w: 70,
  h: 112,
  color: "#9F3F50",
  draw: (c) =>
    svg(
      70,
      112,
      `<defs>${rg("g", c)}${rg("k", GOLD)}</defs>
      <rect x="26" y="8" width="18" height="12" rx="4" fill="url(#k)"/>
      <path d="M35 18 C60 48 66 70 60 86 A26 26 0 0 1 10 86 C4 70 10 48 35 18Z" fill="url(#g)"/>${shine(25, 62, 6, 10)}`,
    ),
};
export const heart: Asset = {
  key: "heart",
  label: "Heart",
  w: 90,
  h: 84,
  color: RED,
  draw: (c) =>
    svg(
      90,
      84,
      `<defs>${rg("g", c)}</defs><path d="M45 76C12 55 6 34 15 21 24 8 39 9 45 22 51 9 66 8 75 21 84 34 78 55 45 76Z" fill="url(#g)" stroke="url(#g)" stroke-width="6" stroke-linejoin="round"/>${shine(27, 26, 8, 6)}`,
    ),
};
export const star: Asset = {
  key: "star",
  label: "Star",
  w: 100,
  h: 98,
  color: "#F5C66A",
  draw: (c) =>
    svg(
      100,
      98,
      `<defs>${rg("g", c)}</defs><path d="${starPath(50, 54, 40, 18)}" fill="url(#g)" stroke="url(#g)" stroke-width="12" stroke-linejoin="round"/>${shine(38, 40, 7, 5)}`,
    ),
};
export const bell: Asset = {
  key: "bell",
  label: "Bell",
  w: 90,
  h: 104,
  color: "#F5C66A",
  draw: (c) =>
    svg(
      90,
      104,
      `<defs>${rg("g", c)}${rg("r", RED)}</defs>
      <circle cx="45" cy="95" r="7" fill="${dark(c, 0.35)}"/>
      <path d="M45 24C26 24 21 41 21 60 21 72 13 78 11 86H79C77 78 69 72 69 60 69 41 64 24 45 24Z" fill="url(#g)"/>
      <rect x="8" y="82" width="74" height="10" rx="5" fill="${dark(c, 0.15)}"/>
      <path d="M45 22C33 6 18 10 22 22 25 30 38 27 45 22ZM45 22C57 6 72 10 68 22 65 30 52 27 45 22Z" fill="url(#r)"/>
      <circle cx="45" cy="22" r="7" fill="url(#r)"/>${shine(33, 46, 6, 10)}`,
    ),
};
export const bow: Asset = {
  key: "bow",
  label: "Ribbon bow",
  w: 110,
  h: 92,
  color: RED,
  draw: (c) =>
    svg(
      110,
      92,
      `<defs>${rg("g", c)}</defs><g fill="url(#g)">
      <path d="M50 44L34 86 46 79 52 89 57 46Z"/><path d="M60 44L76 86 64 79 58 89 53 46Z"/>
      <path d="M55 38C35 8 6 12 9 34 12 53 38 50 55 40Z"/><path d="M55 38C75 8 104 12 101 34 98 53 72 50 55 40Z"/>
      <ellipse cx="55" cy="40" rx="12" ry="11"/></g>${shine(24, 27, 8, 5)}${shine(84, 27, 8, 5, 0.35)}`,
    ),
};
export const candyCane: Asset = {
  key: "candy-cane",
  label: "Candy cane",
  w: 70,
  h: 122,
  color: RED,
  draw: (c) => {
    const d = "M24 112V46A18 18 0 0 1 60 46V56";
    return svg(
      70,
      122,
      `<path d="${d}" fill="none" stroke="${dark(CREAM, 0.12)}" stroke-width="22" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${CREAM}" stroke-width="18" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${c}" stroke-width="18" stroke-dasharray="11 11"/>
      <path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5" transform="translate(-5 0)"/>`,
    );
  },
};
export const gift: Asset = {
  key: "gift",
  label: "Present",
  w: 100,
  h: 100,
  color: RED,
  draw: (c) =>
    svg(
      100,
      100,
      `<defs>${rg("g", c)}${rg("k", GOLD)}</defs>
      <rect x="11" y="40" width="78" height="56" rx="9" fill="url(#g)"/>
      <rect x="5" y="29" width="90" height="19" rx="7" fill="url(#g)"/>
      <rect x="43" y="29" width="14" height="67" fill="url(#k)"/>
      <path d="M50 29C38 8 20 12 24 24 27 31 40 30 50 29ZM50 29C62 8 80 12 76 24 73 31 60 30 50 29Z" fill="url(#k)"/>
      ${shine(24, 55, 7, 10, 0.35)}`,
    ),
};
export const snowflake: Asset = {
  key: "snowflake",
  label: "Snowflake",
  w: 100,
  h: 100,
  color: "#E8F4FB",
  draw: (c) => {
    const arm = "M50 50V12M50 24L40 15M50 24L60 15M50 36L42 29M50 36L58 29";
    const arms = (stroke: string, w: number) =>
      [0, 60, 120, 180, 240, 300]
        .map(
          (a) =>
            `<path d="${arm}" transform="rotate(${a} 50 50)" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`,
        )
        .join("");
    return svg(100, 100, `${arms(dark(c, 0.3), 11)}${arms(c, 7)}<circle cx="50" cy="50" r="8" fill="${c}"/>`);
  },
};
export const bulb: Asset = {
  key: "bulb",
  label: "Light bulb",
  w: 44,
  h: 70,
  color: "#F5C66A",
  draw: (c) =>
    svg(
      44,
      70,
      `<defs>${rg("g", c)}<radialGradient id="h"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
      <circle cx="22" cy="44" r="22" fill="url(#h)"/>
      <rect x="15" y="4" width="14" height="13" rx="3" fill="#8A7568"/>
      <ellipse cx="22" cy="40" rx="12" ry="20" fill="url(#g)"/>${shine(17, 32, 3, 6)}`,
    ),
};
export const holly: Asset = {
  key: "holly",
  label: "Holly",
  w: 120,
  h: 84,
  draw: () => {
    const leaf =
      "M60 44C52 34 40 38 34 30 34 36 24 36 22 42 30 42 30 50 38 52 36 58 46 58 48 52 52 54 58 50 60 44Z";
    return svg(
      120,
      84,
      `<defs>${rgU("g", "#4E8F6B", 40, 30, 70)}${rg("b", "#D84A4A")}</defs>
      <path d="${leaf}" fill="url(#g)" stroke="url(#g)" stroke-width="5" stroke-linejoin="round" transform="translate(-14 -6) scale(1.3)"/>
      <path d="${leaf}" fill="url(#g)" stroke="url(#g)" stroke-width="5" stroke-linejoin="round" transform="translate(134 -6) scale(-1.3 1.3)"/>
      <circle cx="52" cy="54" r="11" fill="url(#b)"/><circle cx="70" cy="54" r="11" fill="url(#b)"/><circle cx="61" cy="40" r="11" fill="url(#b)"/>
      ${shine(57, 36, 3, 2.5, 0.7)}${shine(48, 50, 3, 2.5, 0.7)}${shine(66, 50, 3, 2.5, 0.7)}`,
    );
  },
};
export const sparkle: Asset = {
  key: "sparkle",
  label: "Sparkle",
  w: 100,
  h: 100,
  color: "#F5C66A",
  draw: (c) =>
    svg(
      100,
      100,
      `<defs>${rg("g", c)}</defs><path d="M50 6C54 38 62 46 94 50 62 54 54 62 50 94 46 62 38 54 6 50 38 46 46 38 50 6Z" fill="url(#g)"/>${shine(44, 40, 3, 6)}`,
    ),
};
export const miniTree: Asset = {
  key: "mini-tree",
  label: "Little tree",
  w: 96,
  h: 124,
  color: GREEN,
  draw: (c) =>
    svg(
      96,
      124,
      `<defs>${rgU("g", c, 34, 30, 110)}${rg("k", GOLD)}</defs>
      <rect x="40" y="98" width="16" height="20" rx="4" fill="#8A5A3C"/>
      <g fill="url(#g)" stroke="url(#g)" stroke-width="10" stroke-linejoin="round">
      <path d="M48 58L84 100H12Z"/><path d="M48 36L76 74H20Z"/><path d="M48 16L66 48H30Z"/></g>
      <path d="${starPath(48, 14, 12, 5)}" fill="url(#k)" stroke="url(#k)" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="34" cy="88" r="4" fill="${RED}"/><circle cx="62" cy="80" r="4" fill="${GOLD}"/><circle cx="44" cy="62" r="4" fill="${CREAM}"/>`,
    ),
};
export const snowman: Asset = {
  key: "snowman",
  label: "Snowman",
  w: 92,
  h: 124,
  draw: () =>
    svg(
      92,
      124,
      `<defs>${rgU("g", "#FFFFFF", 30, 30, 120)}${rg("r", RED)}</defs>
      <circle cx="46" cy="86" r="34" fill="url(#g)"/><circle cx="46" cy="40" r="25" fill="url(#g)"/>
      <circle cx="38" cy="36" r="3.5" fill="${BROWN}"/><circle cx="54" cy="36" r="3.5" fill="${BROWN}"/>
      <path d="M46 42L66 47 46 48Z" fill="#F08A3C" stroke="#F08A3C" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 60Q46 70 68 60L70 68Q46 78 22 68Z" fill="url(#r)"/><rect x="56" y="64" width="11" height="24" rx="5" fill="url(#r)"/>
      <circle cx="46" cy="80" r="3.5" fill="${BROWN}"/><circle cx="46" cy="94" r="3.5" fill="${BROWN}"/>`,
    ),
};
export const mitten: Asset = {
  key: "mitten",
  label: "Mitten",
  w: 80,
  h: 104,
  color: RED,
  draw: (c) =>
    svg(
      80,
      104,
      `<defs>${rg("g", c)}${rgU("w", "#FFFFFF", 30, 80, 60)}</defs>
      <path d="M18 78V34C18 16 30 8 42 8S64 18 64 34V78Z" fill="url(#g)" stroke="url(#g)" stroke-width="8" stroke-linejoin="round"/>
      <path d="M18 52C8 48 4 36 10 30 16 26 22 32 22 40Z" fill="url(#g)" stroke="url(#g)" stroke-width="6" stroke-linejoin="round"/>
      <rect x="12" y="74" width="58" height="24" rx="12" fill="url(#w)"/>${shine(32, 26, 6, 9, 0.4)}`,
    ),
};
export const stocking: Asset = {
  key: "stocking",
  label: "Stocking",
  w: 86,
  h: 112,
  color: RED,
  draw: (c) =>
    svg(
      86,
      112,
      `<defs>${rg("g", c)}${rgU("w", "#FFFFFF", 30, 14, 60)}</defs>
      <path d="M22 24V70C22 78 14 82 14 92 14 102 24 106 34 104 46 102 60 92 66 82V24Z" fill="url(#g)" stroke="url(#g)" stroke-width="8" stroke-linejoin="round"/>
      <rect x="14" y="8" width="60" height="24" rx="12" fill="url(#w)"/>${shine(32, 52, 5, 10, 0.35)}`,
    ),
};
export const gingerbreadMini: Asset = {
  key: "gingerbread-mini",
  label: "Gingerbread friend",
  w: 90,
  h: 110,
  draw: () => {
    const c = "#C27E52";
    return svg(
      90,
      110,
      `<defs>${rgU("g", c, 34, 30, 100)}</defs>
      <g fill="url(#g)" stroke="url(#g)" stroke-linecap="round">
      <circle cx="45" cy="26" r="19" stroke-width="0"/>
      <path d="M45 46V70" stroke-width="34"/><path d="M30 52L14 60M60 52L76 60" stroke-width="16"/>
      <path d="M36 78L28 98M54 78L62 98" stroke-width="18"/></g>
      <circle cx="38" cy="24" r="3" fill="${BROWN}"/><circle cx="52" cy="24" r="3" fill="${BROWN}"/>
      <path d="M38 32Q45 38 52 32" fill="none" stroke="${BROWN}" stroke-width="2.5" stroke-linecap="round"/>
      <path d="${zig(10, 56, 18, 64, 3, 3)}M72 64L80 56" fill="none" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="45" cy="55" r="4" fill="${RED}"/><circle cx="45" cy="67" r="4" fill="${GREEN}"/>`,
    );
  },
};
export const santaHat: Asset = {
  key: "santa-hat",
  label: "Santa hat",
  w: 170,
  h: 136,
  color: RED,
  draw: (c) =>
    svg(
      170,
      136,
      `<defs>${rg("g", c)}${rgU("w", "#FFFFFF", 50, 96, 140)}</defs>
      <path d="M22 104C30 54 70 18 112 22 138 25 154 50 150 82 144 62 124 52 108 58 98 72 100 92 102 104Z" fill="url(#g)" stroke="url(#g)" stroke-width="6" stroke-linejoin="round"/>
      <rect x="10" y="94" width="114" height="34" rx="17" fill="url(#w)"/>
      <circle cx="150" cy="84" r="17" fill="url(#w)"/>${shine(70, 46, 12, 8, 0.35)}`,
    ),
};

/** Assets shared by several studios, keyed for lookup when rendering saved items. */
export const commonAssets = [
  bauble,
  baubleStripe,
  baubleDots,
  drop,
  heart,
  star,
  bell,
  bow,
  candyCane,
  gift,
  snowflake,
  bulb,
  holly,
  sparkle,
  miniTree,
  snowman,
  mitten,
  stocking,
  gingerbreadMini,
  santaHat,
];

/** Same-origin clay character renders reused as stickers. */
export const photoStickers: Asset[] = [
  { key: "png:rudy", label: "Rudy", w: 180, h: 180, draw: () => "/stickers/rudy.png" },
  { key: "png:cookie", label: "Gingerbread", w: 170, h: 170, draw: () => "/stickers/cookie.png" },
  { key: "png:tree", label: "Happy tree", w: 170, h: 170, draw: () => "/stickers/tree.png" },
];

/** Image src for an asset: raster stickers pass through, SVG art becomes a data URL. */
export function assetSrc(asset: Asset, color?: string) {
  const out = asset.draw(color ?? asset.color ?? "#ffffff");
  return out.startsWith("<svg") ? svgUrl(out) : out;
}

export const palette = {
  ornaments: ["#E85D5D", "#39765A", "#F5C66A", "#F5B9C8", "#5B8FB0", "#9F3F50", "#FFFFFF", "#B9D8C3"],
};
