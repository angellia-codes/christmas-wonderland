"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Download, Info, Lock } from "lucide-react";
import { clayButton } from "@/components/clay-button";
import { Rudy } from "@/components/rudy";
import { downloadDataUrl } from "../editor/model";
import { Toast } from "../editor/ui";
import { drawCertificate } from "./certificate";
import { Stamp } from "./stamp";
import { stampInfo, stampKinds, useCertified, useStamps } from "./stamps";

const dateText = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export function Passport() {
  const stamps = useStamps();
  const earned = stampKinds.filter((k) => stamps[k]).length;
  const total = stampKinds.length;
  // Visitors who finished the old 4-stamp passport keep their certificate.
  const complete = useCertified();
  const certKinds = stampKinds.filter((k) => stamps[k]);
  const [name, setName] = useState("");
  const [cert, setCert] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const lastEarned = new Date(Math.max(...stampKinds.map((k) => stamps[k] ?? 0)));

  const make = async (download: boolean) => {
    setBusy(true);
    try {
      const url = await drawCertificate(name, lastEarned, certKinds);
      setCert(url);
      if (download) {
        await downloadDataUrl(url, "christmas-certificate.png");
        setToast("Ho ho hooray! Your certificate is downloading.");
      }
    } catch {
      setToast("Oops, the certificate didn't draw. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.75rem,5vw,2.75rem)] leading-tight font-semibold text-red">Christmas Passport</h1>
          <p className="mt-1 max-w-xl text-muted">
            Download or save something you made in each studio to collect its stamp. Collect all {total} for a special certificate!
          </p>
        </div>
        <div className="w-full sm:w-64" aria-label={`${earned} of ${total} stamps collected`}>
          <p className="mb-1.5 font-display font-semibold text-brown">
            {earned} of {total} stamps
          </p>
          <div className="h-4 overflow-hidden rounded-full bg-cream-deep" aria-hidden>
            <div className="h-full rounded-full bg-gold transition-[width] duration-700 ease-squish" style={{ width: `${(earned / total) * 100}%` }} />
          </div>
        </div>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
        {stampKinds.map((k) => {
          const s = stampInfo[k];
          const when = stamps[k];
          return (
            <li key={k} className="flex flex-col items-center gap-3 rounded-panel bg-snow p-4 text-center clay sm:p-5">
              <Stamp kind={k} earned={!!when} className="w-28 sm:w-36" />
              <div>
                <h2 className="font-display text-lg leading-tight font-semibold text-brown">{s.name}</h2>
                <p className="mt-0.5 text-sm text-muted">{s.did}</p>
              </div>
              {when ? (
                <p className="mt-auto rounded-full bg-mint px-3 py-1 font-display text-xs font-semibold text-brown">Earned {dateText(when)}</p>
              ) : (
                <Link href={s.href} className="mt-auto inline-flex items-center gap-1 font-display text-sm font-semibold text-red hover:underline">
                  Earn it <ArrowRight className="size-4" aria-hidden />
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="cert" className="mt-10 rounded-panel bg-snow p-5 clay sm:p-8">
        <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-start">
          <Rudy
            message={complete ? "You did it! Put your name on it!" : "Fill your passport and I'll sign a certificate!"}
            bubble="top"
            className="relative mt-16 w-28 shrink-0 sm:w-36"
          />
          <div className="w-full">
            <h2 id="cert" className="flex items-center gap-2 text-2xl font-semibold text-brown">
              <Award className="size-7 text-gold-deep" aria-hidden /> Christmas Certificate
            </h2>
            {complete ? (
              <>
                <form
                  className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void make(true);
                  }}
                >
                  <label className="flex flex-1 flex-col gap-2 font-display text-sm font-semibold text-muted">
                    Name on the certificate
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={40}
                      placeholder="Your name"
                      className="w-full rounded-btn border-2 border-cream-deep bg-cream px-4 py-3 font-display text-brown placeholder:text-muted focus:border-forest focus:outline-none"
                    />
                  </label>
                  <button type="button" className={clayButton("soft")} disabled={busy} onClick={() => make(false)}>
                    Preview
                  </button>
                  <button type="submit" className={clayButton("primary")} disabled={busy}>
                    <Download className="size-5" aria-hidden /> Download certificate
                  </button>
                </form>
                {cert && (
                  // eslint-disable-next-line @next/next/no-img-element -- locally drawn certificate
                  <img src={cert} alt={`Christmas certificate for ${name.trim() || "you"}`} className="mt-5 w-full max-w-3xl rounded-card clay" />
                )}
              </>
            ) : (
              <p className="mt-3 flex items-center gap-2 text-muted">
                <Lock className="size-5 shrink-0" aria-hidden />
                Unlocks when all {total} stamps are collected. {total - earned} to go!
              </p>
            )}
          </div>
        </div>
      </section>

      <p className="mt-6 flex items-start gap-2 text-sm text-muted">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        Your stamps are kept in this browser on this device, just like My Creations.
      </p>

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}
