import { dark, rg, rgU, shine, starPath, svg, zig, candyCane, holly, santaHat, heart, type Asset } from "../editor/art";

const DOUGH = "#C27E52";
const BROWN = "#59443A";

export const icingColors = ["#FFF8ED", "#F5B9C8", "#E85D5D", "#39765A", "#F5C66A", "#9CCBE4", "#6B4232"];

/* ── cookie bases (600 × 600) ───────────────────────────────── */
const ice = (c: string, d: string, w = 10, extra = "") =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

/** Shared dough material + a few baked speckles + a soft plate shadow. */
const dough = (shape: string, icing: string) =>
  svg(
    600,
    600,
    `<defs>${rgU("g", DOUGH, 220, 180, 460)}<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="${BROWN}" flood-opacity=".28"/></filter></defs>
    <g filter="url(#s)" fill="url(#g)" stroke="url(#g)" stroke-linecap="round" stroke-linejoin="round">${shape}</g>
    <g fill="${dark(DOUGH, 0.35)}" opacity=".25"><circle cx="250" cy="300" r="3"/><circle cx="340" cy="350" r="2.5"/><circle cx="290" cy="420" r="3"/><circle cx="360" cy="250" r="2"/><circle cx="220" cy="380" r="2.5"/></g>
    ${icing}`,
  );

export const cookieShapes = {
  man: {
    label: "Gingerbread Man",
    draw: (c: string) =>
      dough(
        `<circle cx="300" cy="150" r="98" stroke-width="0"/><rect x="200" y="220" width="200" height="220" rx="80" stroke-width="0"/>
        <path d="M222 280L106 340M378 280L494 340" stroke-width="92" fill="none"/>
        <path d="M252 410L214 532M348 410L386 532" stroke-width="104" fill="none"/>`,
        ice(c, "M226 120A80 80 0 0 1 374 120") +
          ice(c, zig(88, 304, 122, 372, 4, 12)) +
          ice(c, zig(478, 372, 512, 304, 4, 12)) +
          ice(c, zig(168, 530, 262, 548, 5, 12)) +
          ice(c, zig(338, 548, 432, 530, 5, 12)),
      ),
  },
  woman: {
    label: "Gingerbread Woman",
    draw: (c: string) =>
      dough(
        `<circle cx="300" cy="150" r="96" stroke-width="0"/>
        <path d="M240 226H360L432 468Q300 500 168 468Z" stroke-width="44"/>
        <path d="M230 282L112 336M370 282L488 336" stroke-width="84" fill="none"/>
        <path d="M252 480L244 550M348 480L356 550" stroke-width="76" fill="none"/>`,
        ice(c, "M228 118A80 80 0 0 1 372 118") +
          ice(c, "M160 476Q186 452 212 476T264 476T316 476T368 476T420 476T446 470") +
          ice(c, "M262 248Q300 276 338 248") +
          ice(c, zig(96, 312, 126, 366, 4, 10)) +
          ice(c, zig(474, 366, 504, 312, 4, 10)) +
          ice(c, "M300 56L262 34Q256 64 300 56Q344 64 338 34Z", 8),
      ),
  },
  house: {
    label: "Gingerbread House",
    draw: (c: string) =>
      dough(
        `<rect x="372" y="104" width="58" height="110" rx="12" stroke-width="0"/>
        <rect x="140" y="250" width="320" height="290" rx="30" stroke-width="0"/>
        <path d="M108 284L300 108 492 284Z" stroke-width="44"/>`,
        ice(c, "M96 300Q126 336 156 300T216 300T276 300T336 300T396 300T456 300T506 300") +
          ice(c, "M100 280L300 96 500 280", 9, `stroke-dasharray="2 22"`) +
          ice(c, "M262 540V452A38 38 0 0 1 338 452V540") +
          ice(c, "M178 372h64v64h-64zM210 372v64M178 404h64") +
          ice(c, "M358 372h64v64h-64zM390 372v64M358 404h64") +
          ice(c, "M372 120h58", 8),
      ),
  },
  tree: {
    label: "Christmas Tree",
    draw: (c: string) =>
      dough(
        `<rect x="262" y="470" width="76" height="90" rx="14" stroke-width="0"/>
        <path d="M300 250L470 480H130Z" stroke-width="44"/><path d="M300 150L430 340H170Z" stroke-width="44"/><path d="M300 60L384 210H216Z" stroke-width="44"/>`,
        ice(c, "M196 200Q300 236 404 200") +
          ice(c, "M162 328Q300 380 438 328") +
          ice(c, "M126 470Q300 530 474 470") +
          ice(c, starPath(300, 60, 30, 13), 8),
      ),
  },
  star: {
    label: "Star",
    draw: (c: string) =>
      dough(
        `<path d="${starPath(300, 316, 250, 116)}" stroke-width="54"/>`,
        ice(c, starPath(300, 316, 186, 86), 10, `stroke-dasharray="1 22"`) + ice(c, starPath(300, 316, 60, 28), 9),
      ),
  },
  snowman: {
    label: "Snowman",
    draw: (c: string) =>
      dough(
        `<circle cx="300" cy="168" r="112" stroke-width="0"/><circle cx="300" cy="398" r="160" stroke-width="0"/>`,
        ice(c, "M300 168m-96 0a96 96 0 1 0 192 0a96 96 0 1 0 -192 0", 9, `stroke-dasharray="1 20"`) +
          ice(c, "M300 398m-142 0a142 142 0 1 0 284 0a142 142 0 1 0 -284 0", 9, `stroke-dasharray="1 20"`) +
          ice(c, zig(196, 278, 404, 278, 10, 12)),
      ),
  },
} as const;
export type CookieShape = keyof typeof cookieShapes;

/* ── decorations ─────────────────────────────────────────────── */
const icingLine = (key: string, label: string, d: string, w: number, h: number, extra = ""): Asset => ({
  key,
  label,
  w,
  h,
  color: "#FFF8ED",
  draw: (c) =>
    svg(
      w,
      h,
      `<path d="${d}" fill="none" stroke="${dark(c, 0.18)}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" ${extra}/>
      <path d="${d}" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" ${extra}/>
      <path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55" transform="translate(-2 -2)" ${extra}/>`,
    ),
});

export const icingZig = icingLine("icing-zig", "Icing zig-zag", zig(10, 30, 150, 30, 8, 14), 160, 60);
export const icingWave = icingLine("icing-wave", "Icing wave", "M10 30Q30 6 50 30T90 30T130 30T150 30", 160, 60);
export const icingSwirl = icingLine(
  "icing-swirl",
  "Icing swirl",
  "M60 60C60 50 74 50 74 60 74 74 50 76 46 60 42 40 72 34 84 50 98 70 76 94 54 90 26 84 22 48 42 30 66 10 104 26 108 56",
  120,
  110,
);
export const icingDots: Asset = {
  key: "icing-dots",
  label: "Icing dots",
  w: 160,
  h: 40,
  color: "#FFF8ED",
  draw: (c) =>
    svg(160, 40, [20, 50, 80, 110, 140].map((x) => `<circle cx="${x}" cy="20" r="9" fill="${c}" stroke="${dark(c, 0.18)}" stroke-width="2"/>${shine(x - 3, 16, 3, 2, 0.8)}`).join("")),
};
export const icingHeart = icingLine("icing-heart", "Icing heart", "M60 96C20 70 10 44 22 28 34 14 52 18 60 34 68 18 86 14 98 28 110 44 100 70 60 96Z", 120, 110);

const face = (key: string, label: string, w: number, h: number, body: string): Asset => ({ key, label, w, h, draw: () => svg(w, h, body) });

export const eyes = face(
  "eyes",
  "Eyes",
  140,
  60,
  `<circle cx="34" cy="30" r="20" fill="${BROWN}"/><circle cx="106" cy="30" r="20" fill="${BROWN}"/>${shine(28, 23, 6, 6, 0.95)}${shine(100, 23, 6, 6, 0.95)}`,
);
export const eyesHappy = face(
  "eyes-happy",
  "Happy eyes",
  140,
  50,
  `<path d="M16 36Q34 10 52 36M88 36Q106 10 124 36" fill="none" stroke="${BROWN}" stroke-width="10" stroke-linecap="round"/>`,
);
export const smile = face("smile", "Smile", 120, 60, `<path d="M14 16Q60 64 106 16" fill="none" stroke="${BROWN}" stroke-width="10" stroke-linecap="round"/>`);
export const smileOpen = face(
  "smile-open",
  "Big smile",
  120,
  80,
  `<path d="M12 14H108Q102 76 60 76 18 76 12 14Z" fill="#8E3B3B" stroke="#8E3B3B" stroke-width="6" stroke-linejoin="round"/><path d="M34 60Q60 44 86 60 76 74 60 74 44 74 34 60Z" fill="#F08A9A"/>`,
);
export const cheeks = face(
  "cheeks",
  "Rosy cheeks",
  200,
  50,
  `<defs>${rg("p", "#F5A7B8")}</defs><circle cx="28" cy="25" r="22" fill="url(#p)"/><circle cx="172" cy="25" r="22" fill="url(#p)"/>`,
);

export const gumdrop: Asset = {
  key: "gumdrop",
  label: "Gumdrop",
  w: 80,
  h: 70,
  color: "#E85D5D",
  draw: (c) =>
    svg(
      80,
      70,
      `<defs>${rg("g", c)}</defs><path d="M8 62C8 22 24 6 40 6S72 22 72 62Z" fill="url(#g)" stroke="url(#g)" stroke-width="6" stroke-linejoin="round"/>
      ${[[24, 30], [44, 20], [54, 42], [30, 50], [46, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#fff" opacity=".7"/>`).join("")}${shine(26, 22, 5, 8, 0.5)}`,
    ),
};
export const candyButton: Asset = {
  key: "candy-button",
  label: "Candy button",
  w: 70,
  h: 70,
  color: "#39765A",
  draw: (c) => svg(70, 70, `<defs>${rg("g", c)}</defs><ellipse cx="35" cy="37" rx="30" ry="27" fill="url(#g)"/>${shine(26, 26, 9, 6)}`),
};
export const peppermint: Asset = {
  key: "peppermint",
  label: "Peppermint",
  w: 90,
  h: 90,
  draw: () =>
    svg(
      90,
      90,
      `<circle cx="45" cy="45" r="40" fill="#FFF8ED" stroke="#EADBC4" stroke-width="3"/>
      ${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M45 45L45 7A38 38 0 0 1 66 13Z" fill="#E85D5D" transform="rotate(${a} 45 45)"/>`).join("")}
      <circle cx="45" cy="45" r="7" fill="#FFF8ED"/>${shine(32, 28, 10, 6, 0.55)}`,
    ),
};
export const jellyBean: Asset = {
  key: "jelly-bean",
  label: "Jelly bean",
  w: 90,
  h: 56,
  color: "#F5C66A",
  draw: (c) =>
    svg(90, 56, `<defs>${rg("g", c)}</defs><path d="M10 30C8 12 32 6 44 16 52 22 60 10 74 12 88 16 88 42 70 48 50 54 12 50 10 30Z" fill="url(#g)"/>${shine(30, 20, 10, 4, 0.6)}`),
};
export const chocChips: Asset = {
  key: "choc-chips",
  label: "Chocolate chips",
  w: 110,
  h: 80,
  draw: () =>
    svg(
      110,
      80,
      `<defs>${rg("g", "#6B4232")}</defs>` +
        [[24, 30], [62, 22], [90, 44], [44, 58], [76, 66]]
          .map(([x, y]) => `<path d="M${x} ${y - 14}C${x + 4} ${y - 4} ${x + 14} ${y} ${x + 12} ${y + 8} ${x + 6} ${y + 14} ${x - 6} ${y + 14} ${x - 12} ${y + 8} ${x - 14} ${y} ${x - 4} ${y - 4} ${x} ${y - 14}Z" fill="url(#g)"/>`)
          .join(""),
    ),
};
export const sprinkles: Asset = {
  key: "sprinkles",
  label: "Sprinkles",
  w: 140,
  h: 110,
  draw: () => {
    const cols = ["#E85D5D", "#F5C66A", "#39765A", "#F5B9C8", "#9CCBE4", "#FFF8ED"];
    let out = "";
    for (let i = 0; i < 22; i++) {
      const x = 16 + ((i * 53) % 110);
      const y = 14 + ((i * 37) % 82);
      const a = (i * 47) % 180;
      out += `<rect x="${x}" y="${y}" width="16" height="6" rx="3" fill="${cols[i % cols.length]}" transform="rotate(${a} ${x + 8} ${y + 3})"/>`;
    }
    return svg(140, 110, out);
  },
};
export const nonpareils: Asset = {
  key: "nonpareils",
  label: "Sugar pearls",
  w: 120,
  h: 90,
  draw: () => {
    const cols = ["#FFF8ED", "#F5B9C8", "#F5C66A", "#9CCBE4"];
    let out = "";
    for (let i = 0; i < 26; i++) out += `<circle cx="${12 + ((i * 41) % 96)}" cy="${12 + ((i * 29) % 66)}" r="5" fill="${cols[i % 4]}"/>`;
    return svg(120, 90, out);
  },
};
export const bowTie: Asset = {
  key: "bow-tie",
  label: "Bow tie",
  w: 120,
  h: 64,
  color: "#39765A",
  draw: (c) =>
    svg(120, 64, `<defs>${rg("g", c)}</defs><g fill="url(#g)" stroke="url(#g)" stroke-width="8" stroke-linejoin="round"><path d="M60 32L14 8V56Z"/><path d="M60 32L106 8V56Z"/><ellipse cx="60" cy="32" rx="14" ry="14"/></g>${shine(30, 22, 7, 4)}`),
};
export const scarf: Asset = {
  key: "scarf",
  label: "Scarf",
  w: 220,
  h: 130,
  color: "#E85D5D",
  draw: (c) =>
    svg(
      220,
      130,
      `<defs>${rg("g", c)}</defs><path d="M14 30Q110 70 206 30L208 58Q110 100 12 58Z" fill="url(#g)"/><path d="M146 62L170 124 196 116 178 56Z" fill="url(#g)"/>
      ${[40, 80, 120, 160].map((x) => `<path d="M${x} ${44 + Math.abs(110 - x) * -0.12 + 6}v24" stroke="#fff" stroke-width="7" opacity=".7" stroke-linecap="round"/>`).join("")}`,
    ),
};

export const cookieGroups = {
  icing: { label: "Icing", assets: [icingZig, icingWave, icingSwirl, icingDots, icingHeart] },
  faces: { label: "Faces", assets: [eyes, eyesHappy, smile, smileOpen, cheeks] },
  candy: { label: "Candy", assets: [gumdrop, candyButton, peppermint, jellyBean, candyCane, chocChips] },
  sprinkles: { label: "Sprinkles", assets: [sprinkles, nonpareils] },
  extras: { label: "Accessories", assets: [bowTie, scarf, santaHat, holly, heart] },
};
