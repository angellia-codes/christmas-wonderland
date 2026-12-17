"use client";

import { useSyncExternalStore } from "react";
import type { Activity } from "@/lib/activities";

type Kind = Activity["id"];

export const stampInfo: Record<Kind, { name: string; did: string; image: string; href: string; ring: string }> = {
  tree: { name: "Tree Master", did: "Decorated a Christmas tree", image: "/images/card-tree.png", href: "/tree-studio", ring: "#39765A" },
  cookie: { name: "Cookie Artist", did: "Created a gingerbread cookie", image: "/images/card-cookie.png", href: "/cookie-studio", ring: "#B9784F" },
  card: { name: "Christmas Writer", did: "Designed a Christmas card", image: "/images/card-card.png", href: "/card-studio", ring: "#E85D5D" },
  photo: { name: "Santa's Photographer", did: "Captured a Christmas photo", image: "/images/card-photo.png", href: "/photo-booth", ring: "#5B8FB0" },
  nutcracker: { name: "Nutcracker Captain", did: "Dressed up a nutcracker", image: "/images/card-nutcracker.png", href: "/nutcracker-studio", ring: "#F5B9C8" },
};
export const stampKinds = Object.keys(stampInfo) as Kind[];

/** Earned stamps: kind → time earned. Small, so localStorage is the right home. */
export type Stamps = Partial<Record<Kind, number>>;

/** The stamps that made up the certificate before the Nutcracker studio existed. */
export const originalKinds: readonly Kind[] = ["tree", "cookie", "card", "photo"];

/** What localStorage holds. `v: 2` marks data written once the Nutcracker stamp existed;
 *  `legacyCert` remembers a visitor who had already earned the old 4-stamp certificate. */
type Stored = { stamps?: Stamps; v?: number; legacyCert?: boolean };

/** True if this visitor earned the old 4-stamp certificate before the fifth stamp arrived. */
function hadLegacyCert(data: Stored) {
  if (data.legacyCert) return true;
  return data.v !== 2 && originalKinds.every((k) => data.stamps?.[k]);
}

/** Certificate unlocked: every stamp, or a certificate earned before the Nutcracker stamp existed. */
export function isCertified(data: Stored) {
  return stampKinds.every((k) => data.stamps?.[k]) || hadLegacyCert(data);
}

const KEY = "cw-passport";
const EVENT = "cw-passport-change";
const none: Stamps = {};
let cache: { raw: string | null; data: Stored; value: Stamps } = { raw: null, data: {}, value: none };

function readStored(): Stored {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return {}; // Storage blocked: the passport simply starts empty.
  }
  if (raw !== cache.raw) {
    let data: Stored = {};
    try {
      data = raw ? (JSON.parse(raw) ?? {}) : {};
    } catch {}
    cache = { raw, data, value: data.stamps ?? none };
  }
  return cache.data;
}

function read(): Stamps {
  readStored();
  return cache.value;
}

const readCertified = () => isCertified(readStored());

/** Award a stamp. Returns true only the first time, so callers can celebrate. */
export function earnStamp(kind: Kind) {
  const data = readStored();
  const stamps = data.stamps ?? none;
  if (stamps[kind]) return false;
  const next: Stored = { stamps: { ...stamps, [kind]: Date.now() }, v: 2, ...(hadLegacyCert(data) && { legacyCert: true }) };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  window.dispatchEvent(new Event(EVENT));
  return true;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb); // other tabs
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Live passport stamps; empty during server render. */
export const useStamps = () => useSyncExternalStore(subscribe, read, () => none);

/** Live: has this visitor unlocked the certificate? */
export const useCertified = () => useSyncExternalStore(subscribe, readCertified, () => false);
