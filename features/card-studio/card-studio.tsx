"use client";

import { useEffect, useRef, useState } from "react";
import { Rect } from "react-konva";
import { AlignCenter, AlignLeft, AlignRight, Type } from "lucide-react";
import {
  bauble,
  bell,
  candyCane,
  commonAssets,
  gift,
  heart,
  holly,
  miniTree,
  mitten,
  palette,
  photoStickers,
  snowflake,
  snowman,
  sparkle,
  star,
  stocking,
  svgUrl,
} from "../editor/art";
import { EditorCanvas, exportStage } from "../editor/canvas";
import { cardFonts, loadCanvasFonts } from "../editor/fonts";
import { downloadBlob, downloadDataUrl, fileStamp, useImage, type Scene, type TextItem } from "../editor/model";
import { EditorSelection } from "../editor/selection";
import { AssetTray, Choice, Panel, RudyTip, StudioShell, Swatches, Tabs, Toggle } from "../editor/ui";
import { useEditor } from "../editor/use-editor";
import { useSaveCreation } from "../gallery/use-save";
import { backgrounds, greetings, H, inkColors, patterns, patternTile, templates, W, type CardSettings, type Pattern } from "./templates";

const stickers = [star, snowflake, miniTree, gift, holly, candyCane, bauble, bell, heart, snowman, mitten, stocking, sparkle, ...photoStickers];
const allAssets = [...new Set([...commonAssets, ...photoStickers])];

const templateLooks = templates.map((t) => {
  const { bg, pattern } = t.make().settings;
  return { ...t, bg, tile: svgUrl(patternTile(pattern, bg)), dark: bg === "#FFF8ED" || bg === "#C9E4F2" };
});

const fieldClass =
  "w-full rounded-btn border-2 border-cream-deep bg-cream px-4 py-3 font-display text-brown placeholder:text-muted focus:border-forest focus:outline-none";

export default function CardStudio() {
  const [first] = useState(() => templates[0].make());
  const ed = useEditor<CardSettings>(first, { width: W, height: H, assets: allAssets, addScale: 1.2 });
  const saving = useSaveCreation("card", ed, { width: W, defaultTitle: "My Christmas Card" });
  const [tab, setTab] = useState<"templates" | "text" | "stickers" | "background">("templates");
  const [color, setColor] = useState(palette.ornaments[0]);
  const [fontsReady, setFontsReady] = useState(false);
  const before = useRef<Scene<CardSettings>>(first);
  const s = ed.settings;

  useEffect(() => {
    loadCanvasFonts().finally(() => setFontsReady(true));
  }, []);

  const byRole = (role: string) => ed.items.find((i): i is TextItem => i.type === "text" && i.role === role);
  const setRoleText = (role: string, text: string) => {
    const it = byRole(role);
    if (it) ed.update(it.id, { text }, false);
  };
  const startTyping = () => (before.current = ed.scene);
  const endTyping = () => ed.checkpoint(before.current);

  const render = (px?: number, mime?: string) => (ed.stageRef.current ? exportStage(ed.stageRef.current, W, { px, mime, quality: 0.95 }) : null);

  const downloadPdf = async () => {
    const { jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ orientation: "portrait", unit: "in", format: [5, 7] });
    // 300 dpi at 5 × 7 in.
    pdf.addImage(render(1500, "image/jpeg")!, "JPEG", 0, 0, 5, 7);
    downloadBlob(pdf.output("blob"), `christmas-card-${fileStamp()}.pdf`);
  };

  const sel = ed.selected?.type === "text" ? ed.selected : null;

  return (
    <StudioShell
      title="Christmas Card Creator"
      onUndo={ed.undo}
      onRedo={ed.redo}
      canUndo={ed.canUndo}
      canRedo={ed.canRedo}
      {...saving}
      onReset={() => ed.reset(templates[0].make())}
      preview={() => render()}
      downloads={[
        { label: "Download PNG", run: () => downloadDataUrl(render()!, `christmas-card-${fileStamp()}.png`) },
        { label: "Download PDF", run: downloadPdf },
      ]}
      canvas={
        <EditorCanvas
          key={fontsReady ? "fonts" : "loading"}
          width={W}
          height={H}
          label="Your Christmas card. Edit the words in the Text tab and add stickers."
          items={ed.items}
          assets={ed.assetMap}
          selectedId={ed.selectedId}
          onSelect={ed.select}
          onItemChange={(id, patch) => ed.update(id, patch)}
          onDropAsset={(key, x, y) => {
            const a = ed.assetMap[key];
            if (a) ed.addAsset(a, color, { x, y });
          }}
          stageRef={ed.stageRef}
          background={<CardBackground {...s} />}
        />
      }
      selection={
        <EditorSelection ed={ed} colors={palette.ornaments}>
          {sel && (
            <div className="flex flex-col gap-3">
              <Choice
                label="Font"
                value={sel.font}
                onChange={(font) => ed.update(sel.id, { font })}
                options={cardFonts.map((f) => ({ value: f.key as string, label: f.label }))}
              />
              <label className="flex items-center gap-3 font-display text-sm font-medium">
                Size
                <input
                  type="range"
                  min={18}
                  max={140}
                  value={sel.size}
                  onPointerDown={startTyping}
                  onPointerUp={endTyping}
                  onKeyUp={endTyping}
                  onChange={(e) => ed.update(sel.id, { size: +e.target.value }, false)}
                  className="flex-1 accent-red"
                />
              </label>
              <Swatches label="Text color" colors={inkColors} value={sel.fill} onChange={(fill) => ed.update(sel.id, { fill })} />
              <Choice
                label="Alignment"
                value={sel.align}
                onChange={(align) => ed.update(sel.id, { align })}
                options={[
                  { value: "left", label: "Left", icon: <AlignLeft className="size-4" aria-hidden /> },
                  { value: "center", label: "Center", icon: <AlignCenter className="size-4" aria-hidden /> },
                  { value: "right", label: "Right", icon: <AlignRight className="size-4" aria-hidden /> },
                ]}
              />
              <textarea
                aria-label="Edit selected text"
                rows={2}
                value={sel.text}
                onFocus={startTyping}
                onBlur={endTyping}
                onChange={(e) => ed.update(sel.id, { text: e.target.value }, false)}
                className={fieldClass}
              />
            </div>
          )}
        </EditorSelection>
      }
      panel={
        <>
          <RudyTip>Start from a template, change the words, then sprinkle on stickers. A card in a minute!</RudyTip>
          <Panel>
            <Tabs
              active={tab}
              onChange={(t) => setTab(t as typeof tab)}
              tabs={[
                { id: "templates", label: "Templates" },
                { id: "text", label: "Text" },
                { id: "stickers", label: "Stickers" },
                { id: "background", label: "Background" },
              ]}
            />
            <div className="pt-2">
              {tab === "templates" && (
                <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
                  {templateLooks.map((t) => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => ed.reset(t.make())}
                        className="flex min-h-24 w-full flex-col items-start justify-end rounded-card p-3 text-left font-display text-sm font-semibold transition-transform active:scale-95"
                        style={{ background: `url("${t.tile}") ${t.bg}`, color: t.dark ? "#59443A" : "#FFF8ED" }}
                      >
                        {t.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {tab === "text" && (
                <div className="flex flex-col gap-4">
                  <label className="flex flex-col gap-2 font-display text-sm font-semibold text-muted">
                    Greeting
                    <textarea
                      rows={2}
                      value={byRole("greeting")?.text ?? ""}
                      onFocus={startTyping}
                      onBlur={endTyping}
                      onChange={(e) => setRoleText("greeting", e.target.value)}
                      className={fieldClass}
                    />
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {greetings.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          const it = byRole("greeting");
                          if (it) ed.update(it.id, { text: g });
                        }}
                        className="rounded-full bg-cream px-3 py-1.5 text-left text-sm font-semibold text-brown hover:bg-cream-deep"
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                  <label className="flex flex-col gap-2 font-display text-sm font-semibold text-muted">
                    To (optional)
                    <input
                      value={byRole("to")?.text ?? ""}
                      placeholder="Dear Grandma,"
                      onFocus={startTyping}
                      onBlur={endTyping}
                      onChange={(e) => setRoleText("to", e.target.value)}
                      className={fieldClass}
                    />
                  </label>
                  <label className="flex flex-col gap-2 font-display text-sm font-semibold text-muted">
                    From (optional)
                    <input
                      value={byRole("from")?.text ?? ""}
                      placeholder="With love, Sam"
                      onFocus={startTyping}
                      onBlur={endTyping}
                      onChange={(e) => setRoleText("from", e.target.value)}
                      className={fieldClass}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      ed.add({ type: "text", text: "Your words here", x: W / 2, y: H / 2, rotation: 0, scale: 1, font: "display", size: 44, fill: "#59443A", align: "center", width: 560 })
                    }
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-btn bg-cream font-display text-sm font-semibold text-brown hover:bg-cream-deep"
                  >
                    <Type className="size-4" aria-hidden /> Add more text
                  </button>
                  <p className="text-sm text-muted">Tip: tap any words on the card to change the font, size and color.</p>
                </div>
              )}

              {tab === "stickers" && (
                <div className="flex flex-col gap-4">
                  <Swatches label="Sticker color" colors={palette.ornaments} value={color} onChange={setColor} />
                  <AssetTray assets={stickers} color={color} onAdd={(a) => ed.addAsset(a, color)} />
                </div>
              )}

              {tab === "background" && (
                <div className="flex flex-col gap-5">
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-muted">Color</p>
                    <Swatches label="Background color" colors={backgrounds} value={s.bg} onChange={(bg) => ed.setSettings({ bg })} />
                  </div>
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-muted">Pattern</p>
                    <Choice
                      label="Pattern"
                      value={s.pattern}
                      onChange={(pattern) => ed.setSettings({ pattern })}
                      options={patterns.map((p) => ({ value: p as Pattern, label: p[0].toUpperCase() + p.slice(1) }))}
                    />
                  </div>
                  <div className="rounded-card bg-cream px-4 py-1">
                    <Toggle label="Cream writing panel" checked={s.panel} onChange={(panel) => ed.setSettings({ panel })} />
                  </div>
                </div>
              )}
            </div>
          </Panel>
        </>
      }
    />
  );
}

function CardBackground({ bg, pattern, panel }: CardSettings) {
  const tile = useImage(pattern === "plain" ? null : svgUrl(patternTile(pattern, bg)));
  return (
    <>
      <Rect width={W} height={H} fill={bg} />
      {tile && <Rect width={W} height={H} fillPatternImage={tile} fillPatternRepeat="repeat" />}
      {panel && (
        <Rect
          x={48}
          y={48}
          width={W - 96}
          height={H - 96}
          cornerRadius={36}
          fill="#FFF8ED"
          shadowColor="rgba(89,68,58,.25)"
          shadowBlur={18}
          shadowOffsetY={6}
        />
      )}
    </>
  );
}
