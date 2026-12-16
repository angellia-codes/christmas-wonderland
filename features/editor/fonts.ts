import { Fredoka, Nunito, Mountains_of_Christmas, Dancing_Script } from "next/font/google";

export const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"] });
export const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
export const festive = Mountains_of_Christmas({ variable: "--font-festive", subsets: ["latin"], weight: ["400", "700"], preload: false, adjustFontFallback: false });
export const script = Dancing_Script({ variable: "--font-script", subsets: ["latin"], preload: false });

export const fontVariables = [fredoka, nunito, festive, script].map((f) => f.variable).join(" ");

/** Fonts offered for text on artwork. `family` is the real CSS family next/font generated. */
export const cardFonts = [
  { key: "display", label: "Rounded", family: fredoka.style.fontFamily, weight: "600" },
  { key: "festive", label: "Festive", family: festive.style.fontFamily, weight: "700" },
  { key: "script", label: "Script", family: script.style.fontFamily, weight: "700" },
  { key: "body", label: "Simple", family: nunito.style.fontFamily, weight: "700" },
] as const;

export type FontKey = (typeof cardFonts)[number]["key"];

export const fontFor = (key: string) => cardFonts.find((f) => f.key === key) ?? cardFonts[0];

/** Canvas text only paints with a font once it is loaded; resolve when all are. */
export function loadCanvasFonts() {
  return Promise.all(cardFonts.map((f) => document.fonts.load(`${f.weight} 48px ${f.family}`))).then(() => undefined);
}
