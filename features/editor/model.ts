"use client";

import { useCallback, useEffect, useState } from "react";

/* ── composition model shared by every studio ───────────────── */
type Base = { id: string; x: number; y: number; rotation: number; scale: number };
export type StickerItem = Base & { type: "sticker"; asset: string; color?: string };
export type TextItem = Base & {
  type: "text";
  text: string;
  font: string;
  size: number;
  fill: string;
  align: "left" | "center" | "right";
  width: number;
  role?: string;
};
export type Item = StickerItem | TextItem;
export type NewItem = Omit<StickerItem, "id"> | Omit<TextItem, "id">;

export const uid = () => Math.random().toString(36).slice(2, 10);

/** A scene is studio-specific settings plus the placed items. */
export type Scene<S> = { settings: S; items: Item[] };

/* ── undo / redo ─────────────────────────────────────────────── */
type History<T> = { past: T[]; present: T; future: T[] };
const LIMIT = 80;

export function useHistory<T>(initial: T) {
  const [h, setH] = useState<History<T>>({ past: [], present: initial, future: [] });

  /** commit=false updates the present without adding an undo step (live slider drags). */
  const set = useCallback((next: T | ((p: T) => T), commit = true) => {
    setH((h) => {
      const present = typeof next === "function" ? (next as (p: T) => T)(h.present) : next;
      if (present === h.present) return h;
      return commit
        ? { past: [...h.past, h.present].slice(-LIMIT), present, future: [] }
        : { ...h, present };
    });
  }, []);
  /** Turn the current present into an undo step (end of a live drag). */
  const checkpoint = useCallback((before: T) => {
    setH((h) => (before === h.present ? h : { past: [...h.past, before].slice(-LIMIT), present: h.present, future: [] }));
  }, []);
  const undo = useCallback(
    () =>
      setH((h) =>
        h.past.length ? { past: h.past.slice(0, -1), present: h.past[h.past.length - 1], future: [h.present, ...h.future] } : h,
      ),
    [],
  );
  const redo = useCallback(
    () => setH((h) => (h.future.length ? { past: [...h.past, h.present], present: h.future[0], future: h.future.slice(1) } : h)),
    [],
  );
  const reset = useCallback((to: T) => setH({ past: [], present: to, future: [] }), []);

  return {
    state: h.present,
    set,
    checkpoint,
    undo,
    redo,
    reset,
    canUndo: h.past.length > 0,
    canRedo: h.future.length > 0,
    dirty: h.past.length > 0,
  };
}

/* ── images ──────────────────────────────────────────────────── */
const cache = new Map<string, HTMLImageElement>();

/** Load an image once per src and return it when ready (undefined while loading). */
export function useImage(src: string | null | undefined) {
  const [, force] = useState(0);
  const ready = src ? cache.get(src) : undefined;
  useEffect(() => {
    if (!src || cache.has(src)) return;
    let live = true;
    const img = new Image();
    img.onload = () => {
      cache.set(src, img);
      if (live) force((n) => n + 1);
    };
    img.src = src;
    return () => {
      live = false;
    };
  }, [src]);
  return ready && ready.complete ? ready : undefined;
}

/* ── downloads ───────────────────────────────────────────────── */
export async function downloadDataUrl(dataUrl: string, filename: string) {
  const blob = await (await fetch(dataUrl)).blob();
  downloadBlob(blob, filename);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const fileStamp = () => new Date().toISOString().slice(0, 10);
