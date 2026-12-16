"use client";

import type { ReactNode } from "react";
import { SelectionBar, Swatches } from "./ui";
import type { Editor } from "./use-editor";

/** Selection bar bound to an editor; adds recolor swatches when the item supports it. */
export function EditorSelection<S>({ ed, colors, children }: { ed: Editor<S>; colors?: string[]; children?: ReactNode }) {
  const it = ed.selected;
  if (!it) return null;
  const asset = it.type === "sticker" ? ed.assetMap[it.asset] : undefined;
  const label = it.type === "text" ? "Text" : (asset?.label ?? "Decoration");
  return (
    <SelectionBar
      label={label}
      onRotate={(d) => ed.update(it.id, { rotation: (it.rotation + d) % 360 })}
      onScale={(f) => ed.update(it.id, { scale: Math.min(Math.max(it.scale * f, 0.2), 6) })}
      onLayer={(dir) => ed.layer(it.id, dir)}
      onDuplicate={() => ed.duplicate(it.id)}
      onDelete={() => ed.remove(it.id)}
      onDone={() => ed.select(null)}
    >
      {it.type === "sticker" && asset?.color && colors && (
        <Swatches label="Decoration color" colors={colors} value={it.color} onChange={(c) => ed.update(it.id, { color: c })} />
      )}
      {children}
    </SelectionBar>
  );
}
