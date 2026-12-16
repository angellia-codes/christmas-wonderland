"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw } from "lucide-react";
import { clayButton } from "@/components/clay-button";
import { Rudy } from "@/components/rudy";

// ponytail: no global-error.tsx; the root layout has no data or logic that can throw. Add one if it gains any.
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-5 px-4 py-16 text-center">
      <Rudy message="Oops! A snowball hit the workshop." bubble="top" className="relative mt-16 w-36" />
      <h1 className="text-[clamp(1.75rem,5vw,2.5rem)] font-semibold text-red">Something went wrong</h1>
      <p className="text-muted">
        This page tripped over a candy cane. Try again, and if it keeps happening, reload the page. Your saved creations are safe.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={retry} className={clayButton("primary")}>
          <RefreshCcw className="size-5" aria-hidden /> Try again
        </button>
        <Link href="/" className={clayButton("soft")}>
          Back to the village
        </Link>
      </div>
    </div>
  );
}
