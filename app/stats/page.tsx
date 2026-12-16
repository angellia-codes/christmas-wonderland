import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { timingSafeEqual } from "node:crypto";
import { redis, redisConfigured, today } from "@/lib/redis";

export const metadata: Metadata = { title: "Stats", robots: { index: false, follow: false } };

type Search = Promise<Record<string, string | string[] | undefined>>;

function keyMatches(given: unknown) {
  const secret = process.env.STATS_KEY;
  if (!secret || typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function Stats({ searchParams }: { searchParams: Search }) {
  const { key } = await searchParams;
  if (!keyMatches(key)) notFound();

  if (!redisConfigured) {
    return <p className="mt-6 text-muted">Redis isn&rsquo;t connected yet, so there&rsquo;s nothing to count.</p>;
  }

  const [visits, todayVisits, unique, names] = await redis(
    ["GET", "cw:visits"],
    ["GET", `cw:visits:${today()}`],
    ["PFCOUNT", "cw:visitors"],
    ["GET", "cw:names"],
  );
  const tiles = [
    { label: "Total visits", value: visits },
    { label: "Visits today (UTC)", value: todayVisits },
    { label: "Unique visitors", value: unique },
    { label: "Names entered", value: names },
  ];

  return (
    <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
      {tiles.map((t) => (
        <li key={t.label} className="rounded-panel bg-snow p-5 text-center clay">
          <p className="font-display text-3xl font-semibold text-forest tabular-nums">
            {Number(t.value ?? 0).toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-sm text-muted">{t.label}</p>
        </li>
      ))}
    </ul>
  );
}

export default function StatsPage({ searchParams }: { searchParams: Search }) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 pt-8 pb-16 sm:px-6">
      <h1 className="text-[clamp(1.75rem,5vw,2.5rem)] leading-tight font-semibold text-red">Visitor stats</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Counting elves…</p>}>
        <Stats searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
