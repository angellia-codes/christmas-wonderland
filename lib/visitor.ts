"use client";

import { useSyncExternalStore } from "react";

/**
 * Who is visiting, kept only in this browser. The name never leaves the device;
 * the random id is sent (anonymously) so the server can count unique visitors.
 */
export type Visitor = { id?: string; name: string | null; skipped?: boolean };

const KEY = "cw-visitor";
const EVENT = "cw-visitor-change";
export const NAME_MAX = 24;

const empty: Visitor = { name: null };
let cache: { raw: string | null; value: Visitor } = { raw: null, value: empty };

function read(): Visitor {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return { name: null, skipped: true }; // Storage blocked: don't nag with the welcome screen.
  }
  if (raw !== cache.raw) {
    let value = empty;
    try {
      value = raw ? { ...empty, ...JSON.parse(raw) } : empty;
    } catch {}
    cache = { raw, value };
  }
  return cache.value;
}

function write(patch: Partial<Visitor>) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), ...patch }));
  } catch {
    return;
  }
  window.dispatchEvent(new Event(EVENT));
}

export function setName(name: string) {
  const clean = name.trim().slice(0, NAME_MAX);
  if (clean) write({ name: clean, skipped: false });
  return clean;
}

export const skipName = () => write({ skipped: true });

/** Anonymous id for unique-visitor counting; created on first use. */
export function getVisitorId() {
  const v = read();
  if (v.id) return v.id;
  const id = crypto.randomUUID();
  write({ id });
  return id;
}

/** Tell the server something happened. Counts only: no name is sent. */
export function track(kind: "visit" | "name") {
  try {
    const body = JSON.stringify({ id: getVisitorId(), kind });
    navigator.sendBeacon("/api/visit", new Blob([body], { type: "application/json" }));
  } catch {}
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb); // other tabs
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Live visitor state; null during server render (unknown until the browser is read). */
export const useVisitor = () => useSyncExternalStore<Visitor | null>(subscribe, read, () => null);
