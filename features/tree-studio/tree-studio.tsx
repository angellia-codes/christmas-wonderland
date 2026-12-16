"use client";

import { useRef, useState } from "react";
import { Group, Image as KImage, Line, Rect, Text as KText } from "react-konva";
import {
  bauble,
  baubleDots,
  baubleStripe,
  bell,
  bow,
  bulb,
  candyCane,
  drop,
  gift,
  gingerbreadMini,
  heart,
  palette,
  snowflake,
  sparkle,
  star,
  svgUrl,
} from "../editor/art";
import { EditorCanvas, exportStage } from "../editor/canvas";
import { fredoka } from "../editor/fonts";
import { downloadDataUrl, fileStamp, useImage, type Scene } from "../editor/model";
import { EditorSelection } from "../editor/selection";
import { AssetTray, Choice, Panel, RudyTip, StudioShell, Swatches, Tabs, Toggle } from "../editor/ui";
import { useEditor } from "../editor/use-editor";
import { useSaveCreation } from "../gallery/use-save";
import { drawTree, toppers, treeStyles, type TopperKey, type TreeStyle } from "./art";

const W = 800;
const H = 1000;

const groups = {
  baubles: { label: "Baubles", assets: [bauble, baubleStripe, baubleDots, drop, heart] },
  stars: { label: "Stars & bells", assets: [star, sparkle, bell, snowflake] },
  ribbons: { label: "Ribbons & candy", assets: [bow, candyCane, gift, gingerbreadMini] },
  lights: { label: "Lights", assets: [bulb] },
};
const allAssets = Object.values(groups).flatMap((g) => g.assets);

type Settings = { style: TreeStyle; lights: boolean; lit: boolean; topper: TopperKey; name: string };
/** A random spot on the branches (the tree is a triangle from y≈260 to y≈780). */
function onTheTree() {
  const y = 300 + Math.random() * 440;
  const hw = ((y - 230) / 560) * 230;
  return { x: 400 + (Math.random() * 2 - 1) * hw, y };
}

const blank: Scene<Settings> = {
  settings: { style: "classic", lights: false, lit: true, topper: "none", name: "" },
  items: [],
};

export default function TreeStudio() {
  const ed = useEditor(blank, { width: W, height: H, assets: allAssets, spawn: onTheTree, addScale: 1.25 });
  const saving = useSaveCreation("tree", ed, { width: W, defaultTitle: "My Christmas Tree" });
  const [tab, setTab] = useState<keyof typeof groups | "tree">("tree");
  const [color, setColor] = useState(palette.ornaments[0]);
  const s = ed.settings;
  const before = useRef(ed.scene);

  const render = (transparent = false) =>
    ed.stageRef.current ? exportStage(ed.stageRef.current, W, { transparent }) : null;

  return (
    <StudioShell
      title="Christmas Tree Studio"
      onUndo={ed.undo}
      onRedo={ed.redo}
      canUndo={ed.canUndo}
      canRedo={ed.canRedo}
      {...saving}
      onReset={() => ed.reset(blank)}
      preview={() => render()}
      downloads={[
        { label: "Download PNG", run: () => downloadDataUrl(render()!, `christmas-tree-${fileStamp()}.png`) },
        { label: "Transparent PNG", run: () => downloadDataUrl(render(true)!, `christmas-tree-cutout-${fileStamp()}.png`) },
      ]}
      canvas={
        <EditorCanvas
          width={W}
          height={H}
          label="Your Christmas tree. Use the decoration library to add ornaments."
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
          background={<TreeScene {...s} />}
        />
      }
      selection={<EditorSelection ed={ed} colors={palette.ornaments} />}
      panel={
        <>
          <RudyTip>Tap a decoration to add it, then drag it onto a branch. Drag the corner handles to resize or spin it.</RudyTip>
          <Panel>
            <Tabs
              active={tab}
              onChange={(t) => setTab(t as typeof tab)}
              tabs={[{ id: "tree", label: "Tree" }, ...Object.entries(groups).map(([id, g]) => ({ id, label: g.label }))]}
            />
            {tab === "tree" ? (
              <div className="flex flex-col gap-5 pt-2">
                <Field label="Tree style">
                  <Choice
                    label="Tree style"
                    value={s.style}
                    onChange={(style) => ed.setSettings({ style })}
                    options={Object.entries(treeStyles).map(([value, t]) => ({
                      value: value as TreeStyle,
                      label: t.label,
                      icon: <span className="size-3.5 rounded-full" style={{ background: t.fill }} />,
                    }))}
                  />
                </Field>
                <Field label="Tree topper">
                  <Choice
                    label="Tree topper"
                    value={s.topper}
                    onChange={(topper) => ed.setSettings({ topper })}
                    options={[
                      { value: "none" as TopperKey, label: "None" },
                      ...Object.entries(toppers).map(([value, t]) => ({ value: value as TopperKey, label: t.label })),
                    ]}
                  />
                </Field>
                <div className="rounded-card bg-cream px-4 py-1">
                  <Toggle label="String of lights" checked={s.lights} onChange={(lights) => ed.setSettings({ lights, lit: true })} />
                  {s.lights && <Toggle label="Lights switched on" checked={s.lit} onChange={(lit) => ed.setSettings({ lit })} />}
                </div>
                <Field label="Name tag or greeting">
                  <input
                    type="text"
                    maxLength={24}
                    value={s.name}
                    placeholder="e.g. The Garcia Family"
                    onFocus={() => (before.current = ed.scene)}
                    onChange={(e) => ed.setSettings({ name: e.target.value }, false)}
                    onBlur={() => ed.checkpoint(before.current)}
                    className="min-h-12 w-full rounded-btn border-2 border-cream-deep bg-cream px-4 font-display text-brown placeholder:text-muted focus:border-forest focus:outline-none"
                  />
                </Field>
              </div>
            ) : (
              <div className="flex flex-col gap-4 pt-2">
                <Field label="Decoration color">
                  <Swatches label="Decoration color" colors={palette.ornaments} value={color} onChange={setColor} />
                </Field>
                <AssetTray assets={groups[tab].assets} color={color} onAdd={(a) => ed.addAsset(a, color)} />
              </div>
            )}
          </Panel>
        </>
      }
    />
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 font-display text-sm font-semibold text-muted">{label}</p>
      {children}
    </div>
  );
}

/** Backdrop, tree, topper and name tag: everything under the movable ornaments. */
function TreeScene({ style, lights, lit, topper, name }: Settings) {
  const tree = useImage(svgUrl(drawTree(style, lights, lit)));
  const top = topper !== "none" ? toppers[topper] : null;
  const topImg = useImage(top ? svgUrl(top.draw("")) : null);
  return (
    <>
      <Rect
        name="backdrop"
        width={W}
        height={H}
        fillLinearGradientStartPoint={{ x: 0, y: 0 }}
        fillLinearGradientEndPoint={{ x: 0, y: H }}
        fillLinearGradientColorStops={[0, "#DCEEF6", 0.62, "#FFF8ED", 1, "#F7EAD6"]}
      />
      <Rect name="backdrop" y={H - 110} width={W} height={110} fill="#FFFFFF" opacity={0.75} cornerRadius={[80, 80, 0, 0]} />
      {tree && <KImage image={tree} x={100} y={190} width={600} height={760} />}
      {top && topImg && <KImage image={topImg} x={400 - top.w / 2} y={170 - top.h / 2} width={top.w} height={top.h} />}
      {name && (
        <Group x={575} y={705} rotation={7}>
          <Line points={[-30, -70, 0, -8]} stroke="#E85D5D" strokeWidth={4} lineCap="round" />
          <Rect x={-95} y={-10} width={190} height={72} cornerRadius={20} fill="#FFF8ED" stroke="#F5C66A" strokeWidth={5} shadowColor="rgba(89,68,58,.3)" shadowBlur={10} shadowOffsetY={4} />
          <KText
            x={-90}
            y={-10}
            width={180}
            height={72}
            text={name}
            align="center"
            verticalAlign="middle"
            fontFamily={fredoka.style.fontFamily}
            fontStyle="600"
            fontSize={name.length > 14 ? 19 : 26}
            fill="#59443A"
          />
        </Group>
      )}
    </>
  );
}
