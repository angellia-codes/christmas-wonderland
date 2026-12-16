"use client";

import { useEffect, useEffectEvent } from "react";
import Image from "next/image";
import { Lock } from "lucide-react";
import type { Activity } from "@/lib/activities";
import { stampInfo } from "./stamps";

type Kind = Activity["id"];

/** A round clay passport stamp; greyed out with a lock until earned. */
export function Stamp({ kind, earned, className = "w-32" }: { kind: Kind; earned: boolean; className?: string }) {
  const s = stampInfo[kind];
  return (
    <div
      className={`relative aspect-square rounded-full p-1.5 ${earned ? "rotate-[-6deg] bg-snow clay" : "bg-cream-deep/60"} ${className}`}
      style={earned ? { boxShadow: `inset 0 0 0 4px ${s.ring}` } : undefined}
    >
      <div
        className="grid size-full place-items-center rounded-full border-[3px] border-dashed"
        style={{ borderColor: earned ? s.ring : "#D9C9B4" }}
      >
        <Image
          src={s.image}
          alt=""
          width={160}
          height={160}
          className={`size-[72%] object-contain ${earned ? "" : "opacity-35 grayscale"}`}
        />
      </div>
      {!earned && (
        <span className="absolute right-1 bottom-1 grid size-9 place-items-center rounded-full bg-snow text-muted clay">
          <Lock className="size-4" aria-hidden />
        </span>
      )}
    </div>
  );
}

const sparks = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);

/** "Achievement unlocked": the new stamp thumps down with a ring of gold sparkles. */
export function StampBurst({ kind, onDone }: { kind: Kind | null; onDone: () => void }) {
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (!kind) return;
    const t = setTimeout(done, 3200);
    return () => clearTimeout(t);
  }, [kind]);

  return (
    <div aria-live="assertive" className="pointer-events-none fixed inset-0 z-[70] grid place-items-center">
      {kind && (
        <div className="flex animate-[pop-in_.45s_var(--ease-squish)] flex-col items-center gap-3 rounded-panel bg-cream/95 px-8 py-6 text-center clay-float">
          <div className="relative">
            {sparks.map((a, i) => (
              <span
                key={i}
                aria-hidden
                className="absolute top-1/2 left-1/2 size-3 animate-[spark_.9s_ease-out_both] rounded-full bg-gold"
                style={{ "--dx": `${Math.cos(a) * 110}px`, "--dy": `${Math.sin(a) * 110}px`, animationDelay: `${120 + i * 15}ms` } as React.CSSProperties}
              />
            ))}
            <div className="animate-[stamp-in_.5s_var(--ease-squish)_both]">
              <Stamp kind={kind} earned className="w-36" />
            </div>
          </div>
          <p className="font-display text-sm font-semibold tracking-wide text-forest uppercase">New passport stamp!</p>
          <p className="font-display text-2xl font-semibold text-red">{stampInfo[kind].name}</p>
        </div>
      )}
    </div>
  );
}
