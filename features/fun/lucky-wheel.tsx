"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { clayButton } from "@/components/clay-button";

const challenges = [
  { short: "Pink tree", text: "Decorate a pink Christmas tree.", href: "/tree-studio", color: "#E85D5D" },
  { short: "Funny cookie", text: "Create a funny gingerbread face.", href: "/cookie-studio", color: "#39765A" },
  { short: "Silly Santa", text: "Take a silly Santa picture.", href: "/photo-booth", color: "#F5C66A" },
  { short: "A wish", text: "Write a Christmas wish on a card.", href: "/card-studio", color: "#5B8FB0" },
  { short: "Send a card", text: "Make a Christmas card for someone you love and send it.", href: "/card-studio", color: "#E85D5D" },
  { short: "Gold tree", text: "Decorate a tree with only gold decorations.", href: "/tree-studio", color: "#39765A" },
  { short: "Antler pic", text: "Take a photo wearing reindeer antlers.", href: "/photo-booth", color: "#F5C66A" },
  { short: "Snowman", text: "Bake a snowman cookie with a big smile.", href: "/cookie-studio", color: "#5B8FB0" },
  { short: "Pink soldier", text: "Dress a nutcracker in all pink.", href: "/nutcracker-studio", color: "#39765A" },
];
const N = challenges.length;
const SEG = 360 / N;
const SPIN_MS = 4200;

/** Slice path for segment i, pointing up at i = 0 (radius 100, centre 0,0). */
function slice(i: number) {
  const a0 = ((i * SEG - SEG / 2 - 90) * Math.PI) / 180;
  const a1 = ((i * SEG + SEG / 2 - 90) * Math.PI) / 180;
  return `M0 0L${100 * Math.cos(a0)} ${100 * Math.sin(a0)}A100 100 0 0 1 ${100 * Math.cos(a1)} ${100 * Math.sin(a1)}Z`;
}

/** A clay spinning wheel that lands on a random Christmas challenge. */
export function LuckyWheel() {
  const [turn, setTurn] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const spin = () => {
    if (spinning) return;
    const pick = Math.floor(Math.random() * N);
    // Land segment `pick` under the pointer, a little off-centre so it looks natural.
    const wobble = (Math.random() - 0.5) * SEG * 0.6;
    const target = 360 * 5 + (360 - pick * SEG) + wobble;
    setTurn((t) => t - (t % 360) + target);
    setSpinning(true);
    setResult(null);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(
      () => {
        setSpinning(false);
        setResult(pick);
        requestAnimationFrame(() => resultRef.current?.focus({ preventScroll: true }));
      },
      reduce ? 0 : SPIN_MS + 100,
    );
  };

  const r = result === null ? null : challenges[result];

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-[min(100%,22rem)]">
        {/* Pointer */}
        <svg viewBox="0 0 40 44" aria-hidden className="absolute -top-3 left-1/2 z-10 w-10 -translate-x-1/2 drop-shadow-[0_4px_4px_rgb(89_68_58/0.3)]">
          <path d="M20 42L4 12A16 16 0 1 1 36 12Z" fill="#F5C66A" stroke="#DFA83F" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="20" cy="14" r="5" fill="#FFF8ED" />
        </svg>
        <div className="rounded-full bg-snow p-3 clay-float">
          <svg
            viewBox="-104 -104 208 208"
            aria-hidden
            className="block w-full"
            style={{
              transform: `rotate(${turn}deg)`,
              transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(.15,.75,.1,1)` : "none",
            }}
          >
            <defs>
              <radialGradient id="wheel-shade" cx="35%" cy="30%" r="80%">
                <stop offset="0" stopColor="#fff" stopOpacity=".35" />
                <stop offset="1" stopColor="#59443A" stopOpacity=".12" />
              </radialGradient>
            </defs>
            {challenges.map((c, i) => (
              <g key={i}>
                <path d={slice(i)} fill={c.color} stroke="#FFF8ED" strokeWidth="2.5" strokeLinejoin="round" />
                <text
                  transform={`rotate(${i * SEG}) translate(0 -62) rotate(90)`}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="font-display"
                  fontSize="11"
                  fontWeight="600"
                  fill={c.color === "#F5C66A" ? "#59443A" : "#FFF8ED"}
                >
                  {c.short}
                </text>
              </g>
            ))}
            <circle r="100" fill="url(#wheel-shade)" />
            {Array.from({ length: N }, (_, i) => (
              <circle key={i} cx={96 * Math.cos(((i * SEG - SEG / 2 - 90) * Math.PI) / 180)} cy={96 * Math.sin(((i * SEG - SEG / 2 - 90) * Math.PI) / 180)} r="3" fill="#FFF8ED" />
            ))}
          </svg>
        </div>
        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          className="absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-red font-display text-lg font-bold tracking-wide text-snow clay transition-transform active:scale-95 disabled:opacity-90 sm:size-24 sm:text-xl"
        >
          {spinning ? "…" : "SPIN"}
        </button>
      </div>

      <div className="min-h-40 w-full max-w-md" aria-live="polite">
        {r ? (
          <div ref={resultRef} tabIndex={-1} className="animate-[pop-in_.4s_var(--ease-squish)] rounded-panel bg-snow p-5 text-center outline-none clay">
            <p className="font-display text-sm font-semibold tracking-wide text-forest uppercase">Your challenge</p>
            <p className="mt-1 font-display text-xl font-semibold text-brown sm:text-2xl">{r.text}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Link href={r.href} className={clayButton("secondary")}>
                Accept challenge <ArrowRight className="size-5" aria-hidden />
              </Link>
              <button type="button" onClick={spin} className={clayButton("soft")}>
                Spin again
              </button>
            </div>
          </div>
        ) : (
          <p className="pt-4 text-center text-muted">{spinning ? "Round and round it goes…" : "Tap SPIN for a festive challenge!"}</p>
        )}
      </div>
    </div>
  );
}
