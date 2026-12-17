"use client";

import { useRef, useState } from "react";
import { Shuffle, X } from "lucide-react";
import Image from "next/image";
import { EditorCanvas, exportStage } from "../editor/canvas";
import { downloadDataUrl, fileStamp, type Scene } from "../editor/model";
import { EditorSelection } from "../editor/selection";
import { AssetTray, Choice, Panel, RudyTip, StudioShell, Swatches, Tabs } from "../editor/ui";
import { useEditor } from "../editor/use-editor";
import { useSaveCreation } from "../gallery/use-save";
import { EXTRA_SPOTS, H, W, extras } from "./art";
import { Backdrop, NutcrackerFigure, figureReady } from "./figure";
import {
  DEFAULT_SETTINGS,
  PALETTE,
  PART_LABELS,
  PART_STYLES,
  STYLE_LABELS,
  colorsFor,
  limitPlaqueInput,
  normalizePlaque,
  setPart,
  surpriseMe,
  type Background,
  type PartId,
  type Settings,
} from "./model";

const blank = (): Scene<Settings> => ({ settings: DEFAULT_SETTINGS, items: [] });

const COLOR_NAMES: Record<string, string> = {
  "#E85D5D": "Christmas red",
  "#39765A": "Forest green",
  "#F5C66A": "Golden yellow",
  "#F5B9C8": "Pastel pink",
  "#FFFFFF": "Snow white",
  "#59443A": "Dark brown",
  "#8A5A3B": "Brown",
};
const beardNames = { ...COLOR_NAMES, "#FFFFFF": "White", "#F5C66A": "Gold" };

const BACKGROUNDS: { value: Background; label: string }[] = [
  { value: "cream", label: "Plain cream" },
  { value: "snow", label: "Snowy scene" },
  { value: "transparent", label: "Transparent" },
];

type Tab = PartId | "extras";
const TABS: { id: Tab; label: string }[] = [
  ...(["hat", "face", "jacket", "belt", "trousers", "boots"] as PartId[]).map((p) => ({ id: p, label: PART_LABELS[p] })),
  { id: "extras", label: "Extras" },
];

const HINT_KEY = "cw-nutcracker-hint";
const hintSeen = () => {
  try {
    return localStorage.getItem(HINT_KEY) === "1";
  } catch {
    return true; // Storage blocked: skip the hint rather than show it forever.
  }
};

/** Stickers land on the chest unless they have a home spot of their own. */
const onTheChest = () => ({ x: 400 + (Math.random() - 0.5) * 160, y: 500 + (Math.random() - 0.5) * 120 });
const nudge = () => (Math.random() - 0.5) * 30;

export default function NutcrackerStudio() {
  const ed = useEditor(blank(), { width: W, height: H, assets: extras, spawn: onTheChest, addScale: 1 });
  const saving = useSaveCreation("nutcracker", ed, { width: W, defaultTitle: "My Nutcracker" });
  const [tab, setTab] = useState<Tab>("hat");
  const [showHint, setShowHint] = useState(() => !hintSeen());
  const s = ed.settings;

  const dismissHint = () => {
    setShowHint(false);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {}
  };

  const selectPart = (p: PartId) => {
    setTab(p);
    ed.select(null);
    if (showHint) dismissHint();
  };

  const render = (transparent = false) => (ed.stageRef.current ? exportStage(ed.stageRef.current, W, { transparent }) : null);
  const name = normalizePlaque(s.plaque).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").toLowerCase() || "nutcracker";
  const download = async (transparent: boolean) => {
    // Export waits until every part shows its current artwork.
    if (ed.stageRef.current) await figureReady(ed.stageRef.current);
    const url = render(transparent);
    if (!url) throw new Error("Canvas not ready");
    await downloadDataUrl(url, `nutcracker-${name}${transparent ? "-cutout" : ""}-${fileStamp()}.png`);
  };
  const isTransparent = s.background === "transparent";

  // Plaque typing is one undo step per edit session, not per keystroke.
  const plaqueBefore = useRef<Scene<Settings> | null>(null);

  const part = tab === "extras" ? null : tab;
  // Functional updates, so quick successive changes never read a stale design.
  const changeSettings = (fn: (cur: Settings) => Settings) =>
    ed.set((sc) => {
      const next = fn(sc.settings);
      return next === sc.settings ? sc : { ...sc, settings: next };
    });
  const changePart = (p: PartId, patch: { style?: string; color?: string }) => changeSettings((cur) => setPart(cur, p, patch));

  return (
    <StudioShell
      title="Decor your Nutcracker"
      onUndo={ed.undo}
      onRedo={ed.redo}
      canUndo={ed.canUndo}
      canRedo={ed.canRedo}
      {...saving}
      onReset={() => ed.reset(blank())}
      preview={() => render()}
      downloads={
        isTransparent
          ? [{ label: "Download PNG", run: () => download(true) }]
          : [
              { label: "Download PNG", run: () => download(false) },
              { label: "Transparent PNG", run: () => download(true) },
            ]
      }
      canvas={
        <div className="relative">
          <EditorCanvas
            width={W}
            height={H}
            label="Your nutcracker. Tap a part to dress it up, or add extras from the tray."
            items={ed.items}
            assets={ed.assetMap}
            selectedId={ed.selectedId}
            onSelect={ed.select}
            onItemChange={(id, patch) => ed.update(id, patch)}
            onDropAsset={(key, x, y) => {
              const a = ed.assetMap[key];
              if (a) ed.addAsset(a, undefined, { x, y });
            }}
            stageRef={ed.stageRef}
            background={<Backdrop background={s.background} />}
            figure={<NutcrackerFigure settings={s} activePart={tab} onSelectPart={selectPart} />}
          />
          {showHint && (
            <div role="status" className="absolute top-3 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-card bg-snow/95 p-2 pr-1 clay">
              <Image src="/stickers/rudy.png" alt="" width={40} height={40} className="size-10 shrink-0" />
              <p className="font-display text-sm font-semibold text-brown">Tap any part to dress me up!</p>
              <button type="button" onClick={dismissHint} aria-label="Dismiss tip" className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-cream">
                <X className="size-4" aria-hidden />
              </button>
            </div>
          )}
        </div>
      }
      selection={<EditorSelection ed={ed} colors={[...PALETTE]} />}
      panel={
        <>
          <RudyTip>Pick a part, choose its style and colour, then add a medal or two from Extras. Tap the figure to jump to a part.</RudyTip>
          <Panel>
            <Tabs tabs={TABS} active={tab} onChange={(t) => setTab(t as Tab)} />
            {part ? (
              <div className="flex flex-col gap-5 pt-2">
                {PART_STYLES[part].length > 1 && (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-muted">Style</p>
                    <Choice
                      label={`${PART_LABELS[part]} style`}
                      value={s.parts[part].style}
                      onChange={(style) => changePart(part, { style })}
                      options={PART_STYLES[part].map((v) => ({ value: v, label: STYLE_LABELS[v] }))}
                    />
                  </div>
                )}
                <div>
                  <p className="mb-2 font-display text-sm font-semibold text-muted">{part === "face" ? "Beard colour" : "Colour"}</p>
                  <Swatches
                    size="lg"
                    label={part === "face" ? "Beard colour" : `${PART_LABELS[part]} colour`}
                    colors={colorsFor(part)}
                    names={part === "face" ? beardNames : COLOR_NAMES}
                    value={s.parts[part].color}
                    onChange={(color) => changePart(part, { color })}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-3 pt-2">
                <p className="font-display text-sm font-semibold text-muted">Tap to add, then drag, turn and resize on the nutcracker.</p>
                <AssetTray
                  assets={extras}
                  tileClass="bg-pink/30 hover:bg-pink/45"
                  onAdd={(a) => {
                    const spot = EXTRA_SPOTS[a.key];
                    // Repeats land a little apart so they don't stack exactly.
                    const repeat = ed.items.some((it) => it.type === "sticker" && it.asset === a.key);
                    if (spot) ed.addAsset(a, undefined, { x: spot.x + (repeat ? nudge() : 0), y: spot.y + (repeat ? nudge() : 0) }, spot.scale);
                    else ed.addAsset(a);
                  }}
                />
              </div>
            )}
          </Panel>
          <Panel>
            <div className="flex flex-col gap-5">
              <button
                type="button"
                onClick={() => changeSettings((cur) => surpriseMe(cur))}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-btn bg-gold px-4 font-display font-semibold text-brown clay transition-transform active:scale-95"
              >
                <Shuffle className="size-5" aria-hidden />
                Surprise me
              </button>
              <label className="flex flex-col gap-2 font-display text-sm font-semibold text-muted">
                Name plaque
                <input
                  value={s.plaque}
                  placeholder="Leave empty for no name"
                  onFocus={() => (plaqueBefore.current = ed.scene)}
                  onChange={(e) => ed.setSettings({ plaque: limitPlaqueInput(e.target.value) }, false)}
                  onBlur={() => {
                    const tidy = normalizePlaque(s.plaque);
                    if (tidy !== s.plaque) ed.setSettings({ plaque: tidy }, false);
                    if (plaqueBefore.current) ed.checkpoint(plaqueBefore.current);
                    plaqueBefore.current = null;
                  }}
                  className="w-full rounded-btn border-2 border-cream-deep bg-snow px-4 py-3 font-display text-brown placeholder:text-muted/70 focus:border-forest focus:outline-none"
                />
              </label>
              <div>
                <p className="mb-2 font-display text-sm font-semibold text-muted">Background</p>
                <Choice label="Background" value={s.background} onChange={(background) => ed.setSettings({ background })} options={BACKGROUNDS} />
                {isTransparent && <p className="mt-2 text-sm text-muted">The checkerboard shows where the PNG will be see-through.</p>}
              </div>
            </div>
          </Panel>
        </>
      }
    />
  );
}
