import Image from "next/image";
import Link from "next/link";
import * as motion from "motion/react-client";
import { ArrowRight, Sparkles } from "lucide-react";
import { activities } from "@/lib/activities";
import { ActivityCard } from "@/components/activity-card";
import { HeroRudy, Welcome } from "@/components/welcome";
import { clayButton } from "@/components/clay-button";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const, delay },
});

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-x-clip">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-[85%] bg-gradient-to-b from-ice/60 to-cream"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-8 pb-20 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-12 lg:pt-14 lg:pb-20">
          <div className="text-center lg:text-left">
            <motion.p
              {...rise(0)}
              className="inline-flex items-center gap-2 rounded-full bg-snow px-4 py-1.5 font-display text-sm font-semibold text-forest clay"
            >
              <Sparkles aria-hidden="true" className="size-4 text-gold-deep" />
              Create. Decorate. Capture. Share.
            </motion.p>
            <motion.h1
              {...rise(0.08)}
              className="mt-5 text-[clamp(2.15rem,7.5vw,4rem)] leading-[1.05] font-bold tracking-tight text-red uppercase"
            >
              Welcome to <span className="text-forest">Christmas Wonderland!</span>
            </motion.h1>
            <motion.p
              {...rise(0.16)}
              className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-muted sm:text-xl lg:mx-0"
            >
              The most wonderful time of the year is here. Let&rsquo;s make something magical!
            </motion.p>
            <motion.div {...rise(0.24)} className="mt-8">
              <a href="#activities" className={clayButton("primary", "lg")}>
                LET&rsquo;S PLAY!
              </a>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", bounce: 0.3, duration: 0.9, delay: 0.1 }}
            className="relative mx-auto w-full max-w-2xl"
          >
            <div className="overflow-hidden rounded-[32px] border-[6px] border-snow bg-ice clay-float">
              <Image
                src="/images/hero-village.png"
                alt="A miniature clay Christmas village with snowy cottages, a gingerbread house and a big decorated tree"
                width={1024}
                height={688}
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 640px, 100vw"
                className="h-auto w-full"
              />
            </div>
            <HeroRudy className="absolute -right-2 -bottom-14 w-28 sm:-right-8 sm:w-40" />
          </motion.div>
        </div>
      </section>
      <Welcome />

      {/* Activities */}
      <section id="activities" className="scroll-mt-24 px-4 pt-10 pb-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="text-[clamp(1.75rem,4.5vw,2.5rem)] font-semibold text-brown">
              Pick a room in the village
            </h2>
            <p className="mt-2 text-lg text-muted">Five cozy workshops, each with its own little bit of magic.</p>
          </div>
          {/* 5 cards: 2 + 2 + 1 (centred) on tablets, 3 + 2 (centred) on desktop. */}
          <ul className="mt-10 grid gap-5 sm:grid-cols-4 lg:grid-cols-6">
            {activities.map((a) => (
              <li key={a.id} className="sm:col-span-2 sm:last:col-start-2 lg:last:col-start-auto lg:nth-4:col-start-2">
                <ActivityCard activity={a} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* More fun */}
      <section aria-labelledby="more-fun" className="px-4 pb-20 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <h2 id="more-fun" className="text-center text-[clamp(1.5rem,4vw,2.25rem)] font-semibold text-brown">
            More Christmas fun
          </h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <Link
              href="/fun-corner"
              className="group flex items-center gap-4 rounded-panel bg-pink/50 p-5 clay transition-transform duration-200 ease-squish hover:-translate-y-1 sm:gap-6 sm:p-6"
            >
              <Image src="/images/mystery-gift.png" alt="" width={256} height={256} className="size-24 shrink-0 object-contain sm:size-32" />
              <span>
                <span className="block font-display text-xl font-semibold text-brown">Fun Corner</span>
                <span className="mt-1 block text-muted">Open a mystery gift, shake the snow globe and spin the lucky wheel.</span>
                <span className="mt-2 inline-flex items-center gap-1 font-display font-semibold text-berry">
                  Let&apos;s play <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </Link>
            <Link
              href="/christmas-passport"
              className="group flex items-center gap-4 rounded-panel bg-gold/35 p-5 clay transition-transform duration-200 ease-squish hover:-translate-y-1 sm:gap-6 sm:p-6"
            >
              <span className="grid size-24 shrink-0 grid-cols-3 place-items-center gap-0.5 sm:size-32" aria-hidden="true">
                {activities.map((a, i) => (
                  <Image
                    key={a.id}
                    src={a.image}
                    alt=""
                    width={64}
                    height={64}
                    className={`size-full rounded-full bg-snow object-contain p-0.5 ${i === 3 ? "col-start-1 translate-x-1/2" : i === 4 ? "translate-x-1/2" : ""}`}
                  />
                ))}
              </span>
              <span>
                <span className="block font-display text-xl font-semibold text-brown">Christmas Passport</span>
                <span className="mt-1 block text-muted">Collect a stamp in every studio and unlock your own Christmas certificate.</span>
                <span className="mt-2 inline-flex items-center gap-1 font-display font-semibold text-berry">
                  See my stamps <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className="px-4 pb-12 sm:px-6">
        <div className="relative mx-auto max-w-2xl overflow-hidden rounded-panel bg-red px-6 py-6 text-center text-snow clay-float sm:py-8">
          <div aria-hidden="true" className="absolute inset-0 bg-snowdots opacity-25" />
          <p className="relative font-display text-[clamp(1.25rem,3vw,1.75rem)] leading-tight font-semibold text-balance">
            Christmas is more magical when you create it yourself.
          </p>
          <p className="relative mt-1.5 text-sm text-snow">No sign-up needed. Everything you make stays on your device.</p>
        </div>
      </section>
    </>
  );
}
