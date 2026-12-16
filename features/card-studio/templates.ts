import { dark, luminance, starPath, svg } from "../editor/art";
import { uid, type Item, type Scene, type TextItem } from "../editor/model";

export const W = 700;
export const H = 1000;

export const patterns = ["plain", "dots", "stripes", "snow", "stars", "gingham"] as const;
export type Pattern = (typeof patterns)[number];

export const backgrounds = ["#E85D5D", "#39765A", "#C9E4F2", "#FFF8ED", "#F5B9C8", "#9F3F50", "#F5C66A", "#2F4B5E"];
export const inkColors = ["#FFFFFF", "#FFF8ED", "#59443A", "#E85D5D", "#39765A", "#F5C66A", "#9F3F50", "#2F4B5E"];

export const greetings = [
  "Merry Christmas!",
  "Wishing You a Magical Christmas",
  "May Your Holidays Be Filled With Joy",
  "Sending Love and Warm Wishes",
  "Have Yourself a Merry Little Christmas",
];

/** 80px tile for the background pattern; ink adapts to the background's lightness. */
export function patternTile(pattern: Pattern, bg: string) {
  const ink = luminance(bg) > 0.7 ? dark(bg, 0.22) : "#FFFFFF";
  const o = luminance(bg) > 0.7 ? 0.55 : 0.22;
  const body = {
    plain: "",
    dots: `<circle cx="20" cy="20" r="6"/><circle cx="60" cy="60" r="6"/>`,
    stripes: `<path d="M-20 20L20 -20M0 80L80 0M60 100L100 60" stroke="${ink}" stroke-width="16"/>`,
    snow: `<g stroke="${ink}" stroke-width="3" stroke-linecap="round"><path d="M20 12v16M13 16l14 8M13 24l14-8"/><path d="M60 52v16M53 56l14 8M53 64l14-8"/></g>`,
    stars: `<path d="${starPath(20, 22, 9, 4)}"/><path d="${starPath(60, 62, 6, 3)}"/>`,
    gingham: `<rect width="40" height="80" opacity=".6"/><rect width="80" height="40" opacity=".6"/>`,
  }[pattern];
  return svg(80, 80, `<g fill="${ink}" opacity="${o}">${body}</g>`);
}

export type CardSettings = { bg: string; pattern: Pattern; panel: boolean };

const text = (t: Partial<TextItem> & Pick<TextItem, "text" | "y">): TextItem => ({
  id: uid(),
  type: "text",
  x: W / 2,
  rotation: 0,
  scale: 1,
  font: "display",
  size: 40,
  fill: "#59443A",
  align: "center",
  width: 560,
  ...t,
});
const sticker = (asset: string, x: number, y: number, scale = 1, rotation = 0, color?: string): Item => ({
  id: uid(),
  type: "sticker",
  asset,
  x,
  y,
  scale,
  rotation,
  color,
});

export const templates: { id: string; label: string; make: () => Scene<CardSettings> }[] = [
  {
    id: "merry",
    label: "Merry & Bright",
    make: () => ({
      settings: { bg: "#E85D5D", pattern: "dots", panel: true },
      items: [
        sticker("star", 350, 230, 1.6, 0, "#F5C66A"),
        sticker("holly", 130, 120, 1.1, -20),
        sticker("holly", 570, 880, 1.1, 160),
        text({ role: "greeting", text: "Merry Christmas!", y: 470, font: "festive", size: 92, fill: "#E85D5D" }),
        text({ role: "to", text: "Dear friend,", y: 340, size: 34, font: "script", fill: "#39765A" }),
        text({ role: "from", text: "With love, me", y: 640, size: 34, font: "script", fill: "#39765A" }),
        sticker("mini-tree", 350, 770, 1.3, 0, "#39765A"),
      ],
    }),
  },
  {
    id: "forest",
    label: "Pine Forest",
    make: () => ({
      settings: { bg: "#39765A", pattern: "snow", panel: false },
      items: [
        text({ role: "greeting", text: "Wishing You a Magical Christmas", y: 300, font: "festive", size: 76, fill: "#FFF8ED" }),
        text({ role: "to", text: "To the best neighbours", y: 140, size: 34, font: "body", fill: "#F5C66A" }),
        text({ role: "from", text: "From all of us", y: 520, size: 34, font: "body", fill: "#F5C66A" }),
        sticker("mini-tree", 170, 820, 2, -4, "#7FB89A"),
        sticker("mini-tree", 350, 790, 2.6, 0, "#B9D8C3"),
        sticker("mini-tree", 530, 820, 2, 4, "#7FB89A"),
        sticker("snowflake", 590, 90, 0.9, 10),
      ],
    }),
  },
  {
    id: "snow",
    label: "Snow Day",
    make: () => ({
      settings: { bg: "#C9E4F2", pattern: "snow", panel: false },
      items: [
        sticker("snowman", 350, 640, 3.1),
        text({ role: "greeting", text: "Let it snow!", y: 200, font: "festive", size: 96, fill: "#2F4B5E" }),
        text({ role: "to", text: "Hi Grandma,", y: 80, size: 36, font: "script", fill: "#39765A" }),
        text({ role: "from", text: "Hugs from Sam", y: 920, size: 36, font: "script", fill: "#39765A" }),
        sticker("snowflake", 110, 360, 0.8, 0, "#FFFFFF"),
        sticker("snowflake", 600, 420, 0.6, 20, "#FFFFFF"),
      ],
    }),
  },
  {
    id: "candy",
    label: "Candy Cane",
    make: () => ({
      settings: { bg: "#FFF8ED", pattern: "stripes", panel: true },
      items: [
        sticker("candy-cane", 160, 220, 1.6, -18),
        sticker("candy-cane", 540, 220, 1.6, 18, "#39765A"),
        text({ role: "greeting", text: "Sending Love and Warm Wishes", y: 520, font: "display", size: 64, fill: "#E85D5D" }),
        text({ role: "to", text: "Dear Mom & Dad,", y: 380, size: 36, font: "script", fill: "#59443A" }),
        text({ role: "from", text: "Love always", y: 700, size: 36, font: "script", fill: "#59443A" }),
        sticker("heart", 350, 820, 1, 0, "#E85D5D"),
      ],
    }),
  },
  {
    id: "night",
    label: "Starry Night",
    make: () => ({
      settings: { bg: "#2F4B5E", pattern: "stars", panel: false },
      items: [
        sticker("png:rudy", 350, 640, 2.1),
        text({ role: "greeting", text: "Have Yourself a Merry Little Christmas", y: 250, font: "festive", size: 70, fill: "#F5C66A" }),
        text({ role: "to", text: "", y: 100, size: 34, font: "body", fill: "#FFF8ED" }),
        text({ role: "from", text: "", y: 920, size: 34, font: "body", fill: "#FFF8ED" }),
        sticker("sparkle", 110, 120, 0.7),
        sticker("sparkle", 600, 430, 0.5),
      ],
    }),
  },
];
