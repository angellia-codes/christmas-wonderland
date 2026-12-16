"use client";

import { useSyncExternalStore } from "react";
import type { Activity } from "@/lib/activities";

type Kind = Activity["id"];

export const stampInfo: Record<Kind, { name: string; did: string; image: string; href: string; ring: string }> = {
  tree: { name: "Tree Master", did: "Decorated a Christmas tree", image: "/images/card-tree.png", href: "/tree-studio", ring: "#39765A" },
  cookie: { name: "Cookie Artist", did: "Created a gingerbread cookie", image: "/images/card-cookie.png", href: "/cookie-studio", ring: "#B9784F" },
  card: { name: "Christmas Writer", did: "Designed a Christmas card", image: "/images/card-card.png", href: "/card-studio", ring: "#E85D5D" },
  photo: { name: "Santa's Photographer", did: "Captured a Christmas photo", image: "/images/card-photo.png", href: "/photo-booth", ring: "#5B8FB0" },
};
export const stampKinds = Object.keys(stampInfo) as Kind[];

/** Earned stamps: kind → time earned. Small, so localStorage is the right home. */
export type Stamps = Partial<Record<Kind, number>>;

const KEY = "cw-passport";
const EVENT = "cw-passport-change";
const none: Stamps = {};
let cache: { raw: string | null; value: Stamps } = { raw: null, value: none };

function read(): Stamps {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return none; // Storage blocked: the passport simply starts empty.
  }
  if (raw !== cache.raw) {
    let value = none;
    try {
      value = raw ? (JSON.parse(raw).stamps ?? none) : none;
    } catch {}
    cache = { raw, value };
  }
  return cache.value;
}

/** Award a stamp. Returns true only the first time, so callers can celebrate. */
export function earnStamp(kind: Kind) {
  const stamps = read();
  if (stamps[kind]) return false;
  try {
    localStorage.setItem(KEY, JSON.stringify({ stamps: { ...stamps, [kind]: Date.now() } }));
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
