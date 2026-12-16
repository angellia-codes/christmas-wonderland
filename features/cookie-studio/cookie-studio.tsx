"use client";

import { useState } from "react";
import { Image as KImage, Line, Rect } from "react-konva";
import { palette, svgUrl } from "../editor/art";
import { EditorCanvas, exportStage } from "../editor/canvas";
import { downloadDataUrl, fileStamp, useImage, type Scene } from "../editor/model";
import { EditorSelection } from "../editor/selection";
import { AssetTray, Choice, Panel, RudyTip, StudioShell, Swatches, Tabs } from "../editor/ui";
import { useEditor } from "../editor/use-editor";
import { useSaveCreation } from "../gallery/use-save";
import { cookieGroups, cookieShapes, icingColors, type CookieShape } from "./art";

const W = 800;
const H = 800;
const allAssets = Object.values(cookieGroups).flatMap((g) => g.assets);
const candyColors = palette.ornaments;

type Settings = { shape: CookieShape; icing: string };
const blank = (shape: CookieShape = "man"): Scene<Settings> => ({ settings: { shape, icing: icingColors[0] }, items: [] });

/** Somewhere on the cookie (a disc in the middle of the tray). */
const onTheCookie = () => {
  const a = Math.random() * Math.PI * 2;
  const r = Math.random() * 150;
  return { x: 400 + Math.cos(a) * r, y: 400 + Math.sin(a) * r };
};

/** Where a face goes on each cookie (artwork units; the cookie sits at 100,100). */
const faceSpot: Record<CookieShape, { x: number; y: number }> = {
  man: { x: 400, y: 260 },
  woman: { x: 400, y: 260 },
  house: { x: 400, y: 470 },
  tree: { x: 400, y: 420 },
  star: { x: 400, y: 420 },
  snowman: { x: 400, y: 275 },
};

const faceRow: Record<string, number> = { eyes: -28, "eyes-happy": -28, cheeks: 12, smile: 38, "smile-open": 42 };

export default function CookieStudio() {
  const ed = useEditor(blank(), { width: W, height: H, assets: allAssets, spawn: onTheCookie, addScale: 1.1 });
  const saving = useSaveCreation("cookie", ed, { width: W, defaultTitle: "My Gingerbread Cookie" });
  const [tab, setTab] = useState<keyof typeof cookieGroups | "cookie">("cookie");
  const [candy, setCandy] = useState(candyColors[0]);
  const s = ed.settings;
  const isIcing = tab === "icing";
  const color = isIcing ? s.icing : candy;

  const render = (transparent = false) =>
    ed.stageRef.current ? exportStage(ed.stageRef.current, W, { transparent }) : null;

  return (
    <StudioShell
      title="Gingerbread Cookie Studio"
      onUndo={ed.undo}
      onRedo={ed.redo}
      canUndo={ed.canUndo}
      canRedo={ed.canRedo}
      {...saving}
      onReset={() => ed.reset(blank(s.shape))}
      preview={() => render()}
      downloads={[
        { label: "Download PNG", run: () => downloadDataUrl(render()!, `gingerbread-${s.shape}-${fileStamp()}.png`) },
        { label: "Transparent PNG", run: () => downloadDataUrl(render(true)!, `gingerbread-${s.shape}-cutout-${fileStamp()}.png`) },
      ]}
      canvas={
        <EditorCanvas
          width={W}
          height={H}
          label={`Your ${cookieShapes[s.shape].label} cookie. Add icing and candy from the library.`}
          items={ed.items}
          assets={ed.assetMap}
          selectedId={ed.selectedId}
          onSelect={ed.select}
          onItemChange={(id, patch) => ed.update(id, patch)}
          onDropAsset={(key, x, y) => {
            const a = ed.assetMap[key];
            if (a) ed.addAsset(a, cookieGroups.icing.assets.includes(a) ? s.icing : candy, { x, y });
          }}
          stageRef={ed.stageRef}
          background={<Bakery shape={s.shape} icing={s.icing} />}
        />
      }
      selection={
        <EditorSelection
          ed={ed}
          colors={ed.selected?.type === "sticker" && ed.selected.asset.startsWith("icing") ? icingColors : candyColors}
        />
      }
      panel={
        <>
          <RudyTip>Pick a cookie, choose your icing color, then add faces, candy and sprinkles. Yum!</RudyTip>
          <Panel>
            <Tabs
              active={tab}
              onChange={(t) => setTab(t as typeof tab)}
              tabs={[{ id: "cookie", label: "Cookie" }, ...Object.entries(cookieGroups).map(([id, g]) => ({ id, label: g.label }))]}
            />
            {tab === "cookie" ? (
              <div className="flex flex-col gap-5 pt-2">
                <div>
                  <p className="mb-2 font-display text-sm font-semibold text-muted">Cookie shape</p>
                  <Choice
                    label="Cookie shape"
                    value={s.shape}
                    onChange={(shape) => ed.setSettings({ shape })}
                    options={Object.entries(cookieShapes).map(([value, c]) => ({ value: value as CookieShape, label: c.label }))}
                  />
                </div>
                <div>
                  <p className="mb-2 font-display text-sm font-semibold text-muted">Icing color</p>
                  <Swatches label="Icing color" colors={icingColors} value={s.icing} onChange={(icing) => ed.setSettings({ icing })} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 pt-2">
                {cookieGroups[tab].assets.some((a) => a.color) && (
                  <div>
                    <p className="mb-2 font-display text-sm font-semibold text-muted">{isIcing ? "Icing color" : "Candy color"}</p>
                    <Swatches
                      label={isIcing ? "Icing color" : "Candy color"}
                      colors={isIcing ? icingColors : candyColors}
                      value={color}
                      onChange={(c) => (isIcing ? ed.setSettings({ icing: c }) : setCandy(c))}
                    />
                  </div>
                )}
                <AssetTray
                  assets={cookieGroups[tab].assets}
                  color={color}
                  tileClass="bg-gingerbread/30 hover:bg-gingerbread/45"
                  onAdd={(a) => ed.addAsset(a, color, tab === "faces" ? { x: faceSpot[s.shape].x, y: faceSpot[s.shape].y + (faceRow[a.key] ?? 0) } : undefined)}
                />
              </div>
            )}
          </Panel>
        </>
      }
    />
  );
}

/** Baking-paper tray with the cookie on it. */
function Bakery({ shape, icing }: Settings) {
  const img = useImage(svgUrl(cookieShapes[shape].draw(icing)));
  return (
    <>
      <Rect name="backdrop" width={W} height={H} fill="#FBF1E1" />
      {Array.from({ length: 9 }, (_, i) => (
        <Line key={i} name="backdrop" points={[0, i * 100 + 50, W, i * 100 + 50]} stroke="#EAD8BE" strokeWidth={2} opacity={0.6} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <Line key={`v${i}`} name="backdrop" points={[i * 100 + 50, 0, i * 100 + 50, H]} stroke="#EAD8BE" strokeWidth={2} opacity={0.6} />
      ))}
      {img && <KImage image={img} x={100} y={100} width={600} height={600} />}
    </>
  );
}
