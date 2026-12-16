import type { Metadata } from "next";
import type { ReactNode } from "react";
import { LuckyWheel } from "@/features/fun/lucky-wheel";
import { MysteryGift } from "@/features/fun/mystery-gift";
import { SnowGlobe } from "@/features/fun/snow-globe";

export const metadata: Metadata = { title: "Fun Corner" };

function Corner({ id, title, blurb, tint, children }: { id: string; title: string; blurb: string; tint: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 rounded-panel px-4 py-8 sm:px-8 sm:py-10 ${tint}`}>
      <div className="mx-auto mb-6 max-w-lg text-center">
        <h2 id={`${id}-title`} className="text-[clamp(1.5rem,4vw,2rem)] font-semibold text-brown">
          {title}
        </h2>
        <p className="mt-1 text-muted">{blurb}</p>
      </div>
      {children}
    </section>
  );
}

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
      <div className="mb-8 text-center">
        <h1 className="text-[clamp(1.75rem,5vw,2.75rem)] leading-tight font-semibold text-red">Fun Corner</h1>
        <p className="mt-1 text-muted">Little bits of Christmas magic for when you need a break from making.</p>
      </div>
      <div className="flex flex-col gap-6">
        <Corner id="gift" title="Mystery Christmas Gift" blurb="Every present hides a wish, a giggle, a surprise or a tiny challenge." tint="bg-pink/40">
          <MysteryGift />
        </Corner>
        <Corner id="globe" title="Shake the Snow Globe" blurb="Give the little village a snowy swirl." tint="bg-ice/60">
          <SnowGlobe />
        </Corner>
        <Corner id="wheel" title="Christmas Lucky Wheel" blurb="Spin for a festive challenge, then take it to a studio." tint="bg-mint/50">
          <LuckyWheel />
        </Corner>
      </div>
    </div>
  );
}
