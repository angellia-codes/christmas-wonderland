"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, RefreshCcw } from "lucide-react";
import { clayButton } from "@/components/clay-button";

type Surprise = { kind: "Wish" | "Giggle" | "Surprise" | "Challenge"; text: string; href?: string };

const surprises: Surprise[] = [
  { kind: "Wish", text: "May your cocoa stay warm and your socks stay cozy all winter long." },
  { kind: "Wish", text: "Wishing you a house full of laughter and a heart full of twinkle." },
  { kind: "Wish", text: "May every snowflake that lands on you bring a tiny bit of luck." },
  { kind: "Wish", text: "Here's to slow mornings, fresh cookies and the people you love most." },
  { kind: "Wish", text: "May your holidays sparkle brighter than the top of the tree." },
  { kind: "Giggle", text: "Why did the gingerbread man go to the doctor? He was feeling crumby!" },
  { kind: "Giggle", text: "What do snowmen eat for breakfast? Frosted flakes!" },
  { kind: "Giggle", text: "Rudy tried to wrap a present by himself. Now he is the present." },
  { kind: "Giggle", text: "What's an elf's favorite kind of music? Wrap music!" },
  { kind: "Giggle", text: "Why was the Christmas tree bad at knitting? It kept dropping its needles!" },
  { kind: "Surprise", text: "You found Santa's spare bell! Ring it (out loud) for good luck: jingle jingle!" },
  { kind: "Surprise", text: "A golden snowflake! Legend says it makes the next cookie extra tasty." },
  { kind: "Surprise", text: "Rudy left you a hug. It's invisible, but very, very fluffy." },
  { kind: "Surprise", text: "You've been promoted to Head Elf of Hot Chocolate. Congratulations!" },
  { kind: "Challenge", text: "Decorate a tree using only gold and red baubles.", href: "/tree-studio" },
  { kind: "Challenge", text: "Give a gingerbread cookie the silliest face you can.", href: "/cookie-studio" },
  { kind: "Challenge", text: "Make a card for someone you haven't talked to in a while.", href: "/card-studio" },
  { kind: "Challenge", text: "Snap a photo wearing antlers AND star glasses.", href: "/photo-booth" },
];

const kindStyle: Record<Surprise["kind"], string> = {
  Wish: "bg-pink text-brown",
  Giggle: "bg-gold/60 text-brown",
  Surprise: "bg-ice text-brown",
  Challenge: "bg-mint text-brown",
};

/** A clickable present: it wiggles, then pops open to show a random surprise. */
export function MysteryGift() {
  const [state, setState] = useState<"closed" | "shaking" | "open">("closed");
  const [pick, setPick] = useState(0);
  const last = useRef(-1);
  // Keep keyboard focus on what replaced the button that was pressed.
  const refocus = useRef(false);
  const focusIf = (el: HTMLElement | null) => {
    if (el && refocus.current) el.focus({ preventScroll: true });
  };

  const open = () => {
    if (state !== "closed") return;
    refocus.current = true;
    let i = Math.floor(Math.random() * surprises.length);
    if (i === last.current) i = (i + 1) % surprises.length;
    last.current = i;
    setPick(i);
    setState("shaking");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => setState("open"), reduce ? 0 : 750);
  };
  const s = surprises[pick];

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      {state !== "open" ? (
        <>
          <button
            type="button"
            onClick={open}
            ref={focusIf}
            aria-label="Open the mystery gift"
            className="group relative w-56 rounded-panel transition-transform duration-200 ease-squish hover:-translate-y-1 active:scale-95 sm:w-64"
          >
            <Image
              src="/images/mystery-gift.png"
              alt=""
              width={512}
              height={512}
              className={`w-full drop-shadow-[0_18px_18px_rgb(89_68_58/0.25)] ${state === "shaking" ? "animate-[wiggle_.75s_ease-in-out]" : "animate-bob"}`}
            />
          </button>
          <p className="font-display text-lg font-semibold text-brown">
            {state === "shaking" ? "Ooh, something's rattling…" : "Tap the present to open it!"}
          </p>
        </>
      ) : (
        <div
          ref={focusIf}
          tabIndex={-1}
          className="relative w-full max-w-md animate-[pop-in_.45s_var(--ease-squish)] rounded-panel bg-snow p-6 outline-none clay-float"
          aria-live="polite"
        >
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              aria-hidden
              className="absolute top-1/2 left-1/2 size-2.5 animate-[spark_.9s_ease-out_both] rounded-full bg-gold"
              style={{ "--dx": `${Math.cos((i / 8) * 6.28) * 180}px`, "--dy": `${Math.sin((i / 8) * 6.28) * 120}px` } as React.CSSProperties}
            />
          ))}
          <span className={`inline-block rounded-full px-3 py-1 font-display text-sm font-semibold ${kindStyle[s.kind]}`}>{s.kind}</span>
          <p className="mt-3 font-display text-xl leading-snug font-medium text-brown sm:text-2xl">{s.text}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {s.href && (
              <Link href={s.href} className={clayButton("secondary")}>
                Let&apos;s do it <ArrowRight className="size-5" aria-hidden />
              </Link>
            )}
            <button type="button" className={clayButton(s.href ? "soft" : "primary")} onClick={() => setState("closed")}>
              {s.href ? <RefreshCcw className="size-5" aria-hidden /> : <Gift className="size-5" aria-hidden />}
              Open another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
