"use client";

import { useEffect, useRef, useState } from "react";
import { exportStage } from "../editor/canvas";
import type { Scene } from "../editor/model";
import type { Editor } from "../editor/use-editor";
import type { SaveOption } from "../editor/ui";
import { getCreation, putCreation, storageMessage, type Creation, type Kind } from "./store";

const toBlob = async (dataUrl: string) => (await fetch(dataUrl)).blob();

/** The record being edited, if this design came from (or was saved to) My Creations. */
type Saved = Pick<Creation, "id" | "title" | "createdAt">;

/**
 * Save a studio's artwork + editable scene to My Creations, and reopen it from `?edit=<id>`.
 * Pass `from` when the parent already loaded the record (Photo Booth); otherwise the URL is read here.
 */
export function useSaveCreation<S>(
  kind: Kind,
  ed: Editor<S>,
  opts: { width: number; defaultTitle: string; jpeg?: boolean; extra?: () => Partial<Creation>; from?: Creation | null },
) {
  const { from } = opts;
  const [saved, setSaved] = useState<Saved | null>(from ?? null);
  const [savedScene, setSavedScene] = useState<unknown>(from?.scene ?? null);
  const { load } = ed;
  // Next keeps visited pages alive and re-runs effects on return: load each record once, never over newer edits.
  const loadedId = useRef<string | null>(null);

  useEffect(() => {
    if (from !== undefined) return;
    const id = new URLSearchParams(location.search).get("edit");
    if (!id || id === loadedId.current) return;
    loadedId.current = id;
    getCreation(id)
      .then((c) => {
        if (!c || c.kind !== kind) return;
        load(c.scene as Scene<S>);
        setSavedScene(c.scene);
        setSaved(c);
      })
      .catch(() => {}); // Can't read storage: just start fresh.
  }, [from, kind, load]);

  const save = async (title: string) => {
    const stage = ed.stageRef.current;
    if (!stage) throw new Error("Canvas not ready");
    const scene = ed.scene;
    const image = await toBlob(exportStage(stage, opts.width, opts.jpeg ? { mime: "image/jpeg", quality: 0.92 } : {}));
    const thumb = await toBlob(exportStage(stage, opts.width, { mime: "image/jpeg", quality: 0.82, px: 480 }));
    const now = Date.now();
    const record: Creation = {
      id: saved?.id ?? crypto.randomUUID(),
      kind,
      title: title.trim() || opts.defaultTitle,
      createdAt: saved?.createdAt ?? now,
      updatedAt: now,
      image,
      thumb,
      scene,
      ...opts.extra?.(),
    };
    await putCreation(record);
    setSaved(record);
    setSavedScene(scene);
    // Ask the browser not to clear our storage under pressure; harmless if refused.
    void navigator.storage?.persist?.();
  };

  const saveOption: SaveOption = {
    title: saved?.title ?? opts.defaultTitle,
    isUpdate: !!saved,
    run: save,
    errorMessage: storageMessage,
  };
  /** Spread onto <StudioShell>: Save button, plus "unsaved changes" for the leave-page warning. */
  return {
    dirty: savedScene ? ed.scene !== savedScene : ed.dirty,
    canReset: ed.dirty || !!saved,
    save: saveOption,
    stamp: kind,
  };
}
