"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Rudy } from "@/components/rudy";
import { clayButton } from "@/components/clay-button";
import { NAME_MAX, setName, skipName, track, useVisitor } from "@/lib/visitor";

/** First-visit screen: Rudy asks for a name. The name stays on this device. */
export function Welcome() {
  const visitor = useVisitor();
  const dialog = useRef<HTMLDialogElement>(null);
  const shouldAsk = visitor !== null && !visitor.name && !visitor.skipped;

  useEffect(() => {
    const d = dialog.current;
    if (shouldAsk && d && !d.open) d.showModal();
  }, [shouldAsk]);

  const skip = () => {
    skipName();
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="welcome-title"
      onCancel={skip}
      className="m-auto w-[min(26rem,92vw)] bg-transparent p-0 backdrop:bg-brown/40 backdrop:backdrop-blur-sm"
    >
      <form
        className="flex flex-col items-center gap-4 rounded-panel bg-cream px-6 pt-6 pb-7 text-center clay-float sm:px-8"
        onSubmit={(e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get("name");
          if (typeof value === "string" && setName(value)) {
            track("name");
            dialog.current?.close();
          }
        }}
      >
        <Image
          src="/images/rudy-wave.png"
          alt="Rudy the reindeer waving hello"
          width={640}
          height={640}
          sizes="128px"
          className="h-auto w-32 animate-bob drop-shadow-[0_14px_14px_rgb(89_68_58/0.22)]"
        />
        <div>
          <h2 id="welcome-title" className="font-display text-2xl font-semibold text-red">
            Hi there! I&rsquo;m Rudy.
          </h2>
          <p className="mt-1 text-muted">What&rsquo;s your name, friend?</p>
        </div>
        <label className="w-full">
          <span className="sr-only">Your name</span>
          <input
            name="name"
            required
            maxLength={NAME_MAX}
            autoComplete="given-name"
            autoFocus
            placeholder="Your name"
            className="min-h-12 w-full rounded-btn bg-snow px-4 text-center font-display text-lg text-brown clay outline-none placeholder:text-muted focus-visible:ring-4 focus-visible:ring-gold"
          />
        </label>
        <button type="submit" className={`${clayButton("primary")} w-full`}>
          Let&rsquo;s go!
        </button>
        <button
          type="button"
          onClick={skip}
          className="rounded-btn px-3 py-2 font-display text-sm font-medium text-muted hover:text-brown hover:underline"
        >
          Skip for now
        </button>
        <p className="text-xs text-muted">Your name stays on this device.</p>
      </form>
    </dialog>
  );
}

/** Hero Rudy, greeting the visitor by name once we know it. */
export function HeroRudy({ className }: { className: string }) {
  const name = useVisitor()?.name;
  return (
    <Rudy
      key={name ?? ""}
      bubble="left"
      message={name ? `Hi ${name}! I'm Rudy. Pick an activity and let's make magic!` : "Hi, I'm Rudy! Pick an activity and let's make magic!"}
      className={className}
    />
  );
}
