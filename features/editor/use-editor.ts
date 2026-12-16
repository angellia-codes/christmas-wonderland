"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type Konva from "konva";
import type { Asset } from "./art";
import { useHistory, uid, type Item, type NewItem, type Scene } from "./model";

/** Everything a studio needs: history-backed scene, selection and item operations. */
export function useEditor<S>(
  initial: Scene<S>,
  opts: { width: number; height: number; assets: Asset[]; spawn?: () => { x: number; y: number }; addScale?: number },
) {
  const history = useHistory<Scene<S>>(initial);
  const { state, set, reset: replaceHistory } = history;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const assetMap = useMemo(() => Object.fromEntries(opts.assets.map((a) => [a.key, a])), [opts.assets]);

  const selected = state.items.find((i) => i.id === selectedId) ?? null;

  const setSettings = useCallback(
    (patch: Partial<S>, commit = true) => set((s) => ({ ...s, settings: { ...s.settings, ...patch } }), commit),
    [set],
  );
  const update = useCallback(
    (id: string, patch: Partial<Item>, commit = true) =>
      set((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? ({ ...i, ...patch } as Item) : i)) }), commit),
    [set],
  );
  const add = useCallback(
    (item: NewItem) => {
      const id = uid();
      set((s) => ({ ...s, items: [...s.items, { ...item, id } as Item] }));
      setSelectedId(id);
      return id;
    },
    [set],
  );
  /** Tap-to-add: drop near the centre with a little scatter so repeats don't stack. */
  const addAsset = useCallback(
    (a: Asset, color?: string, at?: { x: number; y: number }, scale = opts.addScale ?? 1) => {
      const jitter = () => (Math.random() - 0.5) * opts.width * 0.25;
      const spot = at ?? opts.spawn?.();
      add({
        type: "sticker",
        asset: a.key,
        color: a.color ? (color ?? a.color) : undefined,
        x: spot?.x ?? opts.width / 2 + jitter(),
        y: spot?.y ?? opts.height / 2 + jitter(),
        rotation: at ? 0 : (Math.random() - 0.5) * 16,
        scale,
      });
    },
    [add, opts],
  );
  const remove = useCallback(
    (id: string) => {
      set((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) }));
      setSelectedId(null);
    },
    [set],
  );
  const duplicate = useCallback(
    (id: string) => {
      const it = state.items.find((i) => i.id === id);
      if (!it) return;
      const { id: _drop, ...rest } = it;
      void _drop;
      add({ ...rest, x: Math.min(it.x + 30, opts.width), y: Math.min(it.y + 30, opts.height) });
    },
    [state.items, add, opts.width, opts.height],
  );
  const layer = useCallback(
    (id: string, dir: 1 | -1) =>
      set((s) => {
        const i = s.items.findIndex((x) => x.id === id);
        const j = i + dir;
        if (i < 0 || j < 0 || j >= s.items.length) return s;
        const items = [...s.items];
        [items[i], items[j]] = [items[j], items[i]];
        return { ...s, items };
      }),
    [set],
  );

  // Keyboard: delete + arrow nudges for the selected item.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!selected) return;
      if ((e.target as HTMLElement).closest("input, textarea, select, [contenteditable]")) return;
      const step = e.shiftKey ? 20 : 5;
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        remove(selected.id);
      } else if (e.key === "Escape") {
        setSelectedId(null);
      } else if (moves[e.key]) {
        e.preventDefault();
        const [dx, dy] = moves[e.key];
        update(selected.id, { x: selected.x + dx, y: selected.y + dy });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, remove, update]);

  const reset = useCallback(
    (to: Scene<S>) => {
      // Reset is itself undoable: push it as a normal change.
      set(to);
      setSelectedId(null);
    },
    [set],
  );

  /** Open a saved scene: replaces everything without an undo step. */
  const load = useCallback(
    (to: Scene<S>) => {
      replaceHistory(to);
      setSelectedId(null);
    },
    [replaceHistory],
  );

  return {
    ...history,
    load,
    scene: state,
    settings: state.settings,
    items: state.items,
    stageRef,
    assetMap,
    selected,
    selectedId,
    select: setSelectedId,
    setSettings,
    update,
    add,
    addAsset,
    remove,
    duplicate,
    layer,
    reset,
  };
}

export type Editor<S> = ReturnType<typeof useEditor<S>>;
