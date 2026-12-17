"use client";

import dynamic from "next/dynamic";

/* Konva touches `window` on import, so each studio loads in the browser only. */
function Loading() {
  return (
    <div role="status" className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-3 px-4 py-24">
      <span className="size-12 animate-spin rounded-full border-4 border-cream-deep border-t-red" aria-hidden="true" />
      <p className="font-display text-lg text-muted">Rudy is setting up the workshop…</p>
    </div>
  );
}

export const TreeStudio = dynamic(() => import("./tree-studio/tree-studio"), { ssr: false, loading: Loading });
export const CookieStudio = dynamic(() => import("./cookie-studio/cookie-studio"), { ssr: false, loading: Loading });
export const CardStudio = dynamic(() => import("./card-studio/card-studio"), { ssr: false, loading: Loading });
export const PhotoBooth = dynamic(() => import("./photo-booth/photo-booth"), { ssr: false, loading: Loading });
export const NutcrackerStudio = dynamic(() => import("./nutcracker/nutcracker-studio"), { ssr: false, loading: Loading });
