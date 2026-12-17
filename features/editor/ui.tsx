"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  Eye,
  Heart,
  Minus,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { clayButton } from "@/components/clay-button";
import type { Activity } from "@/lib/activities";
import { StampBurst } from "../passport/stamp";
import { earnStamp } from "../passport/stamps";
import { assetSrc, type Asset } from "./art";

/* ── small building blocks ───────────────────────────────────── */

export function Panel({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-panel bg-snow p-4 clay ${className}`}>
      {title && <h2 className="mb-3 text-base font-semibold text-brown">{title}</h2>}
      {children}
    </section>
  );
}

export function RudyTip({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-card bg-gold/25 p-2.5 pr-4">
      <Image src="/stickers/rudy.png" alt="" width={48} height={48} className="size-12 shrink-0" />
      <p className="text-sm leading-snug font-semibold text-brown">{children}</p>
    </div>
  );
}

export function Swatches({
  colors,
  value,
  onChange,
  label,
  size = "md",
  names,
}: {
  colors: readonly string[];
  value?: string;
  onChange: (c: string) => void;
  label: string;
  /** "lg" = 44 px swatches, for studios where colour is the main control. */
  size?: "md" | "lg";
  /** Friendly colour names for screen readers (hex codes otherwise). */
  names?: Record<string, string>;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {colors.map((c) => {
        const on = c.toLowerCase() === value?.toLowerCase();
        return (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={names?.[c] ?? c}
            title={names?.[c]}
            onClick={() => onChange(c)}
            className={`${size === "lg" ? "size-11" : "size-10"} rounded-full border-4 transition-transform active:scale-90 ${
              on ? "scale-110 border-brown" : "border-snow hover:scale-105"
            }`}
            style={{ background: c, boxShadow: "inset 0 -3px 0 rgb(0 0 0 / .12), 0 2px 6px rgb(89 68 58 / .25)" }}
          />
        );
      })}
    </div>
  );
}

/** Pill-style single choice (tree style, layout, template...). */
export function Choice<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-display text-sm font-medium transition-colors ${
              on ? "bg-forest text-snow clay" : "bg-cream text-brown hover:bg-cream-deep"
            }`}
          >
            {o.icon}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 font-display text-sm font-medium">
      {label}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 rounded-full transition-colors ${checked ? "bg-forest" : "bg-cream-deep"}`}
      >
        <span
          className={`absolute top-1 left-1 size-6 rounded-full bg-snow shadow transition-transform duration-200 ease-squish ${
            checked ? "translate-x-6" : ""
          }`}
        />
      </button>
    </label>
  );
}

/** Tab strip; on phones it scrolls sideways like a tray. */
export function Tabs({ tabs, active, onChange }: { tabs: { id: string; label: string }[]; active: string; onChange: (id: string) => void }) {
  return (
    <div role="tablist" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === active}
          onClick={() => onChange(t.id)}
          className={`min-h-10 shrink-0 rounded-full px-4 font-display text-sm font-medium transition-colors ${
            t.id === active ? "bg-red text-snow" : "bg-cream text-brown hover:bg-cream-deep"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

/** Decoration library: tap to add, or drag onto the artwork on desktop. */
export function AssetTray({
  assets,
  onAdd,
  color,
  tileClass = "bg-cream hover:bg-cream-deep",
}: {
  assets: Asset[];
  onAdd: (a: Asset) => void;
  color?: string;
  tileClass?: string;
}) {
  return (
    <ul className="flex snap-x gap-2.5 overflow-x-auto pb-1 [scrollbar-width:thin] lg:grid lg:grid-cols-4 lg:overflow-visible">
      {assets.map((a) => (
        <li key={a.key} className="shrink-0 snap-start">
          <button
            type="button"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("text/x-asset", a.key);
              e.dataTransfer.effectAllowed = "copy";
            }}
            onClick={() => onAdd(a)}
            title={`Add ${a.label}`}
            aria-label={`Add ${a.label}`}
            className={`group grid size-18 place-items-center rounded-card p-2 transition-transform duration-200 ease-squish hover:-translate-y-0.5 active:scale-90 ${tileClass} lg:size-auto lg:aspect-square lg:w-full lg:p-3`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG data URLs, nothing to optimize */}
            <img
              src={assetSrc(a, a.color ? (color ?? a.color) : undefined)}
              alt=""
              draggable={false}
              className="size-full object-contain drop-shadow-[0_3px_3px_rgb(89_68_58/0.2)] transition-transform group-hover:scale-110"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}

const iconBtn =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-btn bg-snow px-3 font-display text-sm font-medium text-brown clay transition-transform active:scale-95 disabled:pointer-events-none disabled:opacity-40";

/** Controls for the selected item, mirroring the on-canvas handles for touch and keyboard users. */
export function SelectionBar({
  label,
  onRotate,
  onScale,
  onLayer,
  onDuplicate,
  onDelete,
  onDone,
  children,
}: {
  label: string;
  onRotate: (deg: number) => void;
  onScale: (f: number) => void;
  onLayer: (dir: 1 | -1) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onDone: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-panel bg-pink/35 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="truncate font-display text-sm font-semibold text-brown">Selected: {label}</p>
        <button type="button" onClick={onDone} className="rounded-full px-3 py-1 text-sm font-semibold text-muted hover:text-brown">
          Done
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={iconBtn} onClick={() => onRotate(-15)} aria-label="Rotate left">
          <RotateCcw className="size-4" aria-hidden />
        </button>
        <button type="button" className={iconBtn} onClick={() => onRotate(15)} aria-label="Rotate right">
          <RotateCw className="size-4" aria-hidden />
        </button>
        <button type="button" className={iconBtn} onClick={() => onScale(1 / 1.15)} aria-label="Make smaller">
          <Minus className="size-4" aria-hidden />
        </button>
        <button type="button" className={iconBtn} onClick={() => onScale(1.15)} aria-label="Make bigger">
          <Plus className="size-4" aria-hidden />
        </button>
        <button type="button" className={iconBtn} onClick={() => onLayer(1)} aria-label="Bring forward">
          <ArrowUp className="size-4" aria-hidden />
        </button>
        <button type="button" className={iconBtn} onClick={() => onLayer(-1)} aria-label="Send backward">
          <ArrowDown className="size-4" aria-hidden />
        </button>
        <button type="button" className={iconBtn} onClick={onDuplicate} aria-label="Duplicate">
          <Copy className="size-4" aria-hidden />
        </button>
        <button type="button" className={`${iconBtn} text-red`} onClick={onDelete} aria-label="Remove">
          <Trash2 className="size-4" aria-hidden />
          <span>Remove</span>
        </button>
      </div>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}

/* ── dialogs + toast ─────────────────────────────────────────── */

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      aria-label={title}
      className={`m-auto ${wide ? "w-[min(100%-2rem,44rem)]" : "w-[min(100%-2rem,26rem)]"} max-h-[calc(100dvh-2rem)] rounded-panel bg-cream p-0 text-brown backdrop:bg-brown/40 open:animate-[pop-in_.25s_var(--ease-squish)]`}
    >
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-11 place-items-center rounded-btn bg-snow clay">
          <X className="size-5" aria-hidden />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  );
}

export function Toast({ message, onDone }: { message: string | null; onDone: () => void }) {
  const done = useEffectEvent(onDone);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(done, 3800);
    return () => clearTimeout(t);
  }, [message]);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
      {message && (
        <div className="flex animate-[pop-in_.35s_var(--ease-squish)] items-center gap-3 rounded-full bg-forest py-2 pr-5 pl-2 text-snow clay-float">
          <Image src="/stickers/rudy.png" alt="" width={44} height={44} className="size-11" />
          <p className="font-display font-semibold">{message}</p>
        </div>
      )}
    </div>
  );
}

/* ── the shared studio frame ─────────────────────────────────── */

export type DownloadOption = { label: string; run: () => Promise<void> | void };

/** Saving to My Creations: `run` throws on failure (the shell shows the message and keeps the design). */
export type SaveOption = { title: string; isUpdate: boolean; run: (title: string) => Promise<void>; errorMessage: (err: unknown) => string };

export function StudioShell({
  title,
  canvas,
  panel,
  selection,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onReset,
  dirty,
  preview,
  downloads,
  save,
  canReset = dirty,
  stamp,
}: {
  title: string;
  canvas: ReactNode;
  panel: ReactNode;
  selection?: ReactNode;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onReset: () => void;
  dirty: boolean;
  /** Render the artwork to an image URL for the preview. */
  preview: () => string | null;
  downloads: DownloadOption[];
  save?: SaveOption;
  canReset?: boolean;
  /** Passport stamp earned the first time this studio's work is downloaded or saved. */
  stamp?: Activity["id"];
}) {
  const [burst, setBurst] = useState<Activity["id"] | null>(null);
  const award = () => {
    if (stamp && earnStamp(stamp)) setBurst(stamp);
  };
  const [confirmReset, setConfirmReset] = useState(false);
  const [saveTitle, setSaveTitle] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Keyboard: undo / redo (inputs keep their own undo).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      const undo = k === "z" && !e.shiftKey;
      const redo = k === "y" || (k === "z" && e.shiftKey);
      if (!undo && !redo) return;
      e.preventDefault();
      if (undo) onUndo();
      else onRedo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onUndo, onRedo]);

  // Warn before leaving with unsaved work.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const download = async (opt: DownloadOption) => {
    setBusy(true);
    try {
      await opt.run();
      setToast("Ho ho hooray! Your creation is downloading.");
      award();
    } catch (err) {
      console.error(err);
      setToast("Oops, that download didn't work. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const doSave = async () => {
    if (!save || saveTitle === null) return;
    setBusy(true);
    setSaveError(null);
    try {
      await save.run(saveTitle);
      setSaveTitle(null);
      setToast("Saved to My Creations! Find it there anytime.");
      award();
    } catch (err) {
      console.error(err);
      setSaveError(save.errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-3 pt-4 pb-16 [--canvas-max-h:56svh] sm:px-6 lg:pt-8 lg:[--canvas-max-h:calc(100svh-15rem)]">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[clamp(1.5rem,4vw,2.25rem)] leading-tight font-semibold text-red">{title}</h1>
        <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Editor">
          <button type="button" className={iconBtn} onClick={onUndo} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl+Z)">
            <Undo2 className="size-5" aria-hidden />
          </button>
          <button type="button" className={iconBtn} onClick={onRedo} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl+Y)">
            <Redo2 className="size-5" aria-hidden />
          </button>
          <button type="button" className={iconBtn} onClick={() => setConfirmReset(true)} disabled={!canReset}>
            <RotateCcw className="size-4" aria-hidden />
            Reset
          </button>
          <button type="button" className={iconBtn} onClick={() => setPreviewSrc(preview())}>
            <Eye className="size-4" aria-hidden />
            Preview
          </button>
          {save && (
            <button
              type="button"
              className={clayButton("secondary")}
              disabled={busy}
              onClick={() => {
                setSaveError(null);
                setSaveTitle(save.title);
              }}
            >
              <Heart className="size-5" aria-hidden />
              {save.isUpdate ? "Save changes" : "Save"}
            </button>
          )}
          <button type="button" className={clayButton("primary")} onClick={() => download(downloads[0])} disabled={busy}>
            <Download className="size-5" aria-hidden />
            {downloads[0].label}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(300px,360px)_1fr] lg:gap-6">
        <div className="order-2 flex min-w-0 flex-col gap-4 lg:order-1">{panel}</div>
        <div className="order-1 flex min-w-0 flex-col gap-3 lg:order-2 lg:sticky lg:top-28">
          <div className="rounded-panel bg-snow/70 p-2 clay sm:p-3">{canvas}</div>
          {selection}
        </div>
      </div>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Start over?">
        <p className="text-muted">This clears your design. You can still undo it straight after.</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className={clayButton("soft")} onClick={() => setConfirmReset(false)}>
            Keep decorating
          </button>
          <button
            type="button"
            className={clayButton("primary")}
            onClick={() => {
              onReset();
              setConfirmReset(false);
            }}
          >
            Yes, reset
          </button>
        </div>
      </Modal>

      <Modal open={!!previewSrc} onClose={() => setPreviewSrc(null)} title="Your creation" wide>
        {previewSrc && (
          // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
          <img src={previewSrc} alt={`Preview of your ${title}`} className="mx-auto max-h-[60dvh] w-auto rounded-card clay" />
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {downloads.map((d, i) => (
            <button key={d.label} type="button" disabled={busy} className={clayButton(i ? "secondary" : "primary")} onClick={() => download(d)}>
              <Download className="size-5" aria-hidden />
              {d.label}
            </button>
          ))}
        </div>
      </Modal>

      <Modal open={saveTitle !== null} onClose={() => setSaveTitle(null)} title={save?.isUpdate ? "Save your changes" : "Save to My Creations"}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void doSave();
          }}
          className="flex flex-col gap-3"
        >
          <label className="flex flex-col gap-2 font-display text-sm font-semibold text-muted">
            Give it a name
            <input
              value={saveTitle ?? ""}
              onChange={(e) => setSaveTitle(e.target.value)}
              maxLength={60}
              autoFocus
              className="w-full rounded-btn border-2 border-cream-deep bg-snow px-4 py-3 font-display text-brown focus:border-forest focus:outline-none"
            />
          </label>
          <p className="text-sm text-muted">It&apos;s kept in this browser on this device only, not in the cloud.</p>
          {saveError && (
            <p role="alert" className="rounded-card bg-pink/40 p-3 text-sm font-semibold text-brown">
              {saveError}
            </p>
          )}
          <div className="mt-2 flex flex-wrap justify-end gap-2">
            <button type="button" className={clayButton("soft")} onClick={() => setSaveTitle(null)}>
              Cancel
            </button>
            <button type="submit" className={clayButton("secondary")} disabled={busy}>
              <Heart className="size-5" aria-hidden />
              {busy ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </Modal>

      <Toast message={toast} onDone={() => setToast(null)} />
      <StampBurst kind={burst} onDone={() => setBurst(null)} />
    </div>
  );
}
