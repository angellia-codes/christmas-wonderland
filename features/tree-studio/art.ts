import { dark, light, rg, rgU, shine, starPath, svg, type Asset } from "../editor/art";

export const treeStyles = {
  classic: { label: "Classic", fill: "#3F7F5E", snow: false },
  snowy: { label: "Snowy", fill: "#3F7F5E", snow: true },
  mint: { label: "Mint", fill: "#7FB89A", snow: false },
  pink: { label: "Pink", fill: "#F0A9BC", snow: false },
  frost: { label: "Frosty blue", fill: "#8DB8C9", snow: true },
} as const;
export type TreeStyle = keyof typeof treeStyles;

const TIERS = [
  { top: 40, bottom: 250, hw: 145 },
  { top: 150, bottom: 410, hw: 212 },
  { top: 290, bottom: 600, hw: 268 },
];
const BULBS = ["#E85D5D", "#F5C66A", "#6FB3E0", "#F5B9C8", "#9BE0A8"];

function tierPath({ top, bottom, hw }: (typeof TIERS)[number], n = 5) {
  const seg = (2 * hw) / n;
  let d = `M300 ${top} L${300 + hw} ${bottom}`;
  for (let i = 0; i < n; i++) {
    const x = 300 + hw - seg * i;
    d += ` Q${x - seg / 2} ${bottom + 28} ${x - seg} ${bottom}`;
  }
  return d + " Z";
}

function snowCap({ top, bottom, hw }: (typeof TIERS)[number]) {
  const h = (bottom - top) * 0.32;
  const w = hw * 0.32;
  const y = top + h;
  return `M300 ${top} L${300 + w} ${y} Q${300 + w / 2} ${y + 16} 300 ${y} Q${300 - w / 2} ${y + 16} ${300 - w} ${y} Z`;
}

function garland({ top, bottom, hw }: (typeof TIERS)[number], lit: boolean, tierIdx: number) {
  const x0 = 300 - hw * 0.78;
  const y0 = top + (bottom - top) * 0.62;
  const x2 = 300 + hw * 0.82;
  const y2 = top + (bottom - top) * 0.86;
  const cx = 300;
  const cy = bottom + 8;
  let out = `<path d="M${x0} ${y0} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#59443A" stroke-width="3" opacity=".55"/>`;
  const n = 5 + tierIdx * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y2;
    const c = BULBS[(i + tierIdx) % BULBS.length];
    out += lit
      ? `<circle cx="${x}" cy="${y + 10}" r="22" fill="url(#glow${(i + tierIdx) % BULBS.length})"/><ellipse cx="${x}" cy="${y + 10}" rx="8" ry="11" fill="${light(c, 0.15)}"/>${shine(x - 2.5, y + 6, 2.5, 3.5, 0.8)}`
      : `<ellipse cx="${x}" cy="${y + 10}" rx="8" ry="11" fill="${dark(c, 0.42)}"/>`;
    out += `<rect x="${x - 4}" y="${y - 3}" width="8" height="6" rx="2" fill="#8A7568"/>`;
  }
  return out;
}

/** The tree itself (600 × 760), drawn behind the decorations. */
export function drawTree(style: TreeStyle, lights: boolean, lit: boolean) {
  const { fill, snow } = treeStyles[style];
  const glows = BULBS.map(
    (c, i) =>
      `<radialGradient id="glow${i}"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
  ).join("");
  const tiers = [...TIERS]
    .reverse()
    .map(
      (t, i) =>
        `${i ? `<path d="${tierPath(t)}" transform="translate(0 16)" fill="${dark(fill, 0.5)}" opacity=".28"/>` : ""}
        <path d="${tierPath(t)}" fill="url(#t)" stroke="url(#t)" stroke-width="28" stroke-linejoin="round"/>
        ${snow ? `<path d="${snowCap(t)}" fill="url(#s)" stroke="url(#s)" stroke-width="16" stroke-linejoin="round"/>` : ""}`,
    )
    .join("");
  return svg(
    600,
    760,
    `<defs>${rgU("t", fill, 210, 200, 520)}${rgU("s", "#FFFFFF", 260, 120, 520)}${rg("p", "#E85D5D")}${rg("b", "#8A5A3C")}${glows}</defs>
    <ellipse cx="300" cy="742" rx="190" ry="16" fill="#59443A" opacity=".14"/>
    <rect x="268" y="560" width="64" height="110" rx="10" fill="url(#b)"/>
    ${tiers}
    ${lights ? TIERS.map((t, i) => garland(t, lit, i)).join("") : ""}
    <path d="M214 664H386L370 744H230Z" fill="url(#p)" stroke="url(#p)" stroke-width="12" stroke-linejoin="round"/>
    <rect x="192" y="640" width="216" height="38" rx="16" fill="url(#p)"/>
    ${shine(236, 652, 22, 6, 0.4)}`,
  );
}

/* ── toppers ─────────────────────────────────────────────────── */
export const toppers: Record<string, Asset> = {
  star: {
    key: "topper-star",
    label: "Golden star",
    w: 160,
    h: 156,
    draw: () =>
      svg(
        160,
        156,
        `<defs>${rg("g", "#F5C66A")}<radialGradient id="h"><stop offset="0" stop-color="#FFE7A3" stop-opacity=".8"/><stop offset="1" stop-color="#FFE7A3" stop-opacity="0"/></radialGradient></defs>
        <circle cx="80" cy="82" r="78" fill="url(#h)"/>
        <path d="${starPath(80, 84, 64, 28)}" fill="url(#g)" stroke="url(#g)" stroke-width="16" stroke-linejoin="round"/>${shine(62, 64, 10, 7)}`,
      ),
  },
  angel: {
    key: "topper-angel",
    label: "Angel",
    w: 160,
    h: 170,
    draw: () =>
      svg(
        160,
        170,
        `<defs>${rgU("w", "#FFFFFF", 50, 60, 140)}${rg("r", "#FFF1D6")}${rg("k", "#F5C66A")}${rg("f", "#F7D2B6")}</defs>
        <ellipse cx="80" cy="22" rx="26" ry="9" fill="none" stroke="url(#k)" stroke-width="7"/>
        <path d="M74 86C46 60 14 62 12 86 12 110 46 116 74 102Z" fill="url(#w)"/><path d="M86 86C114 60 146 62 148 86 148 110 114 116 86 102Z" fill="url(#w)"/>
        <path d="M80 66L120 160H40Z" fill="url(#r)" stroke="url(#r)" stroke-width="16" stroke-linejoin="round"/>
        <circle cx="80" cy="56" r="22" fill="url(#f)"/>
        <path d="M60 50C62 34 98 34 100 50 96 42 64 42 60 50Z" fill="#F5C66A"/>
        <path d="M71 58Q74 62 77 58M83 58Q86 62 89 58" fill="none" stroke="#59443A" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="68" cy="64" r="4" fill="#F5B9C8"/><circle cx="92" cy="64" r="4" fill="#F5B9C8"/>
        <path d="M54 128Q80 136 106 128" fill="none" stroke="#F5C66A" stroke-width="6" stroke-linecap="round"/>`,
      ),
  },
  bow: {
    key: "topper-bow",
    label: "Big bow",
    w: 170,
    h: 140,
    draw: () =>
      svg(
        170,
        140,
        `<defs>${rg("g", "#E85D5D")}</defs><g fill="url(#g)">
        <path d="M78 66L54 132 72 122 80 138 88 70Z"/><path d="M92 66L116 132 98 122 90 138 82 70Z"/>
        <path d="M85 58C54 10 8 18 12 52 16 82 58 78 85 62Z"/><path d="M85 58C116 10 162 18 158 52 154 82 112 78 85 62Z"/>
        <ellipse cx="85" cy="62" rx="18" ry="16"/></g>${shine(38, 42, 12, 7)}${shine(130, 42, 12, 7, 0.35)}`,
      ),
  },
  snowflake: {
    key: "topper-snowflake",
    label: "Snowflake",
    w: 150,
    h: 150,
    draw: () => {
      const arm = "M75 75V14M75 32L60 18M75 32L90 18M75 50L63 40M75 50L87 40";
      const arms = (c: string, w: number) =>
        [0, 60, 120, 180, 240, 300]
          .map((a) => `<path d="${arm}" transform="rotate(${a} 75 75)" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`)
          .join("");
      return svg(150, 150, `${arms("#9CC3D8", 15)}${arms("#F2FAFF", 10)}<circle cx="75" cy="75" r="12" fill="#F2FAFF"/>`);
    },
  },
};
export type TopperKey = keyof typeof toppers | "none";
