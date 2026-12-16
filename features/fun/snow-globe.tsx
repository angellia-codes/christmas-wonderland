"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { clayButton } from "@/components/clay-button";

type Flake = { x: number; y: number; vx: number; vy: number; r: number; o: number; phase: number; rest: boolean };

const COUNT = 170;
const GLASS = 0.92;

/**
 * A glass dome over the clay village. Snow lies on the ground until the globe is
 * shaken (button, tap, or dragging across the glass), then swirls and slowly settles.
 * Works in unit space: the dome is a circle of radius 1 centred at (0, 0).
 */
export function SnowGlobe() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [shakes, setShakes] = useState(0);
  const [wiggling, setWiggling] = useState(false);
  const api = useRef<{ shake: (power: number, dx?: number) => void } | null>(null);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Snowy ground line; kept inside the glass (radius GLASS) so every flake can land.
    const floor = (x: number) => Math.min(0.6, Math.sqrt(Math.max(0, GLASS * GLASS - x * x)) - 0.03);
    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const flakes: Flake[] = Array.from({ length: COUNT }, () => {
      const x = rand(-0.85, 0.85);
      return { x, y: floor(x) - rand(0, 0.03), vx: 0, vy: 0, r: rand(0.011, 0.024), o: rand(0.75, 1), phase: rand(0, 6.28), rest: true };
    });

    let size = 0;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = cv.clientWidth;
      cv.width = cv.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const h = size / 2;
      // Soft warm shadow so white flakes still read over the snowy village.
      ctx.shadowColor = "rgba(89,68,58,.45)";
      ctx.shadowBlur = 3;
      for (const f of flakes) {
        ctx.globalAlpha = f.o;
        ctx.beginPath();
        ctx.arc(h + f.x * h, h + f.y * h, Math.max(1.2, f.r * h), 0, Math.PI * 2);
        ctx.fillStyle = "#fff";
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0;
    let last = 0;
    let visible = true;
    const step = (t: number) => {
      // rAF timestamps can predate performance.now() from wake(): clamp so dt is never negative.
      const dt = Math.min(Math.max(t - last, 1), 50) / 1000;
      last = t;
      let moving = 0;
      for (const f of flakes) {
        if (f.rest) continue;
        moving++;
        f.vy += 0.12 * dt; // gentle gravity
        f.vx *= 1 - 1.4 * dt; // water drag
        f.vy *= 1 - 1.4 * dt;
        f.phase += dt * 2;
        f.x += (f.vx + Math.sin(f.phase) * 0.03) * dt;
        f.y += f.vy * dt;
        // The glass: stop outward motion and slide along it.
        const d = Math.hypot(f.x, f.y);
        if (d > GLASS) {
          f.x *= GLASS / d;
          f.y *= GLASS / d;
          const out = (f.vx * f.x + f.vy * f.y) / GLASS;
          if (out > 0) {
            f.vx -= (out * f.x) / GLASS;
            f.vy -= (out * f.y) / GLASS;
          }
        }
        // Land on the ground; flakes high up on the curved glass keep sliding down instead.
        const ground = Math.max(floor(f.x), 0.3);
        if (f.y >= ground && f.vy >= 0) {
          f.y = ground;
          f.vx = f.vy = 0;
          f.rest = true;
        }
      }
      draw();
      raf = moving && visible ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!raf && visible && !reduce) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    api.current = {
      shake: (power, dx = 0) => {
        for (const f of flakes) {
          if (reduce) {
            // No motion: just scatter the snow somewhere new in the dome.
            f.x = rand(-0.8, 0.8);
            f.y = rand(-0.8, floor(f.x));
            continue;
          }
          f.rest = false;
          f.vx += rand(-1.2, 1.2) * power + dx;
          f.vy -= rand(0.15, 1.8) * power; // wide spread so snow fills the dome, not just the top
        }
        if (reduce) draw();
        else {
          visible = true; // the visitor just touched the globe, so it is on screen whatever the observer last said
          wake();
        }
      },
    };

    fit();
    draw();
    const ro = new ResizeObserver(() => {
      fit();
      draw();
    });
    ro.observe(cv);
    // Entries can arrive batched: the newest one is the current state.
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible) wake();
    });
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      api.current = null;
    };
  }, []);

  const shake = () => {
    api.current?.shake(1.1);
    setShakes((n) => n + 1);
    setWiggling(true);
  };

  // Dragging across the glass stirs the snow in the direction of the drag.
  const lastX = useRef<number | null>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.buttons === 0) return (lastX.current = null);
    const x = e.clientX;
    if (lastX.current !== null) {
      const dx = (x - lastX.current) / 120;
      if (Math.abs(dx) > 0.05) api.current?.shake(Math.min(Math.abs(dx), 0.8), dx);
    }
    lastX.current = x;
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className={`relative w-[min(100%,24rem)] ${wiggling ? "animate-[wiggle_.6s_ease-in-out]" : ""}`}
        onAnimationEnd={(e) => e.target === e.currentTarget && setWiggling(false)}
      >
        <div
          className="relative aspect-square touch-none overflow-hidden rounded-full border-[6px] border-snow/80 bg-ice shadow-[inset_0_-20px_50px_rgb(255_255_255/0.5),0_20px_40px_-18px_rgb(89_68_58/0.45)]"
          onPointerDown={(e) => {
            lastX.current = e.clientX;
            api.current?.shake(0.5);
          }}
          onPointerMove={onMove}
          onPointerUp={() => (lastX.current = null)}
          onPointerLeave={() => (lastX.current = null)}
        >
          <Image src="/images/hero-village.png" alt="" fill sizes="384px" className="scale-[1.45] object-cover object-[50%_70%]" />
          <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
          {/* Glass highlights */}
          <div aria-hidden className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgb(255_255_255/0.75)_0,rgb(255_255_255/0)_22%),radial-gradient(circle_at_50%_50%,transparent_62%,rgb(201_228_242/0.55)_100%)]" />
        </div>
        {/* Clay base */}
        <div aria-hidden className="relative -mt-8 mx-auto h-20 w-[86%] rounded-t-[2.5rem] rounded-b-[1.5rem] bg-[linear-gradient(180deg,#B9784F,#8E5638)] shadow-[inset_0_6px_0_rgb(255_255_255/0.25),0_14px_24px_-10px_rgb(89_68_58/0.5)]">
          <span className="absolute inset-x-0 top-7 mx-auto w-fit rounded-full bg-gold px-4 py-1 font-display text-sm font-semibold text-brown shadow-[inset_0_2px_0_rgb(255_255_255/0.5)]">
            Christmas Wonderland
          </span>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {shakes ? "Whoosh! Snow is swirling around the village." : ""}
      </p>
      <button type="button" className={clayButton("primary")} onClick={shake}>
        <Sparkles className="size-5" aria-hidden /> Shake the globe
      </button>
      <p className="-mt-2 text-sm text-muted">Or drag across the glass to stir the snow.</p>
    </div>
  );
}
