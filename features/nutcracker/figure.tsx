"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Circle, Group, Image as KImage, Rect, Text as KText } from "react-konva";
import type Konva from "konva";
import { svgUrl } from "../editor/art";
import { fredoka, loadCanvasFonts } from "../editor/fonts";
import { useImage } from "../editor/model";
import { H, HIT_BOXES, PLAQUE_BOX, W, drawBase, drawPart } from "./art";
import { PART_ORDER, normalizePlaque, type Background, type PartId, type Settings } from "./model";

/** Like useImage, but keeps showing the last loaded image while the next one loads,
 *  so a part never blinks out (or goes missing from an export) mid-change. */
function useStickyImage(src: string) {
  const img = useImage(src);
  const [last, setLast] = useState<HTMLImageElement | undefined>(img);
  if (img && img !== last) setLast(img);
  return { image: img ?? last, current: !!img };
}

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const centre = Object.fromEntries(HIT_BOXES.map((b) => [b.part, { x: b.x + b.w / 2, y: b.y + b.h / 2 }])) as Record<PartId, { x: number; y: number }>;

function PartImage({ part, style, color, active }: { part: PartId; style: string; color: string; active: boolean }) {
  const src = useMemo(() => svgUrl(drawPart[part](style, color)), [part, style, color]);
  const { image, current } = useStickyImage(src);
  const ref = useRef<Konva.Image>(null);
  const first = useRef(true);

  // A little wobble when this part changes.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const n = ref.current;
    if (!n || reducedMotion()) return;
    n.to({ scaleX: 1.04, scaleY: 1.04, duration: 0.1, onFinish: () => n.to({ scaleX: 1, scaleY: 1, duration: 0.1 }) });
  }, [style, color]);

  if (!image) return null;
  const c = centre[part];
  const common = { image, width: W, height: H, x: c.x, y: c.y, offsetX: c.x, offsetY: c.y, listening: false };
  return (
    <>
      {/* Selection glow: a gold shadow behind the active part. Named "ui" so exports skip it. */}
      {active && <KImage {...common} name="ui" shadowColor="#F5C66A" shadowBlur={36} shadowOpacity={1} />}
      {/* `fresh` = showing this part's current artwork (not the previous one while the new one loads). */}
      <KImage {...common} ref={ref} name={`part-${part}`} fresh={current} />
    </>
  );
}

/** A short timer, not requestAnimationFrame: rAF pauses in background tabs and would stall an export. */
const nextFrame = () => new Promise<void>((r) => setTimeout(r, 16));

/** Resolve once the stage shows every part's current artwork (and the base), so an export
 *  taken straight after a change never contains the old part or a missing one. */
export async function figureReady(stage: Konva.Stage, timeoutMs = 4000) {
  // The plaque font, then let React commit any change made in the same tick as the export request.
  await loadCanvasFonts();
  await nextFrame();
  await nextFrame();
  const done = () =>
    !!stage.findOne(".base") &&
    PART_ORDER.every((p) => stage.findOne(`.part-${p}`)?.getAttr("fresh") === true);
  const start = performance.now();
  while (!done()) {
    if (performance.now() - start > timeoutMs) throw new Error("Nutcracker artwork did not finish loading");
    await new Promise((r) => setTimeout(r, 30));
  }
}

/** Fit the plaque text to its board: shrink long names, never wrap. */
function plaqueFontSize(text: string) {
  const n = Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)).length;
  return Math.max(16, Math.min(30, PLAQUE_BOX.w / (Math.max(n, 1) * 0.6)));
}

export function NutcrackerFigure({
  settings,
  activePart,
  onSelectPart,
}: {
  settings: Settings;
  activePart: PartId | "extras";
  onSelectPart: (part: PartId) => void;
}) {
  const base = useImage(useMemo(() => svgUrl(drawBase()), []));
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let live = true;
    loadCanvasFonts().finally(() => live && setFontsReady(true));
    return () => {
      live = false;
    };
  }, []);

  const plaque = normalizePlaque(settings.plaque);
  const pointer = (e: Konva.KonvaEventObject<MouseEvent>, on: boolean) => {
    const c = e.target.getStage()?.container();
    if (c) c.style.cursor = on ? "pointer" : "";
  };

  return (
    <Group name="figure">
      {base && <KImage image={base} width={W} height={H} listening={false} name="base" />}
      {plaque && (
        <KText
          key={fontsReady ? "font" : "fallback"}
          name="plaque"
          text={plaque}
          x={PLAQUE_BOX.x}
          y={PLAQUE_BOX.y}
          width={PLAQUE_BOX.w}
          height={PLAQUE_BOX.h}
          align="center"
          verticalAlign="middle"
          wrap="none"
          fontFamily={fredoka.style.fontFamily}
          fontStyle="600"
          fontSize={plaqueFontSize(plaque)}
          fill="#59443A"
          listening={false}
        />
      )}
      {PART_ORDER.map((p) => (
        <PartImage key={p} part={p} style={settings.parts[p].style} color={settings.parts[p].color} active={activePart === p} />
      ))}
      {/* Invisible, generously padded tap targets (later = on top). */}
      {HIT_BOXES.map((b) => (
        <Rect
          key={b.part}
          name={`hit-${b.part}`}
          x={b.x}
          y={b.y}
          width={b.w}
          height={b.h}
          fill="transparent"
          onClick={() => onSelectPart(b.part)}
          onTap={() => onSelectPart(b.part)}
          onMouseEnter={(e) => pointer(e, true)}
          onMouseLeave={(e) => pointer(e, false)}
        />
      ))}
    </Group>
  );
}

const flakes = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 173) % W,
  y: (i * 97) % 760,
  r: 3 + ((i * 7) % 6),
}));

/** Backdrop under the figure. Every node is named "backdrop" so a transparent export can hide it. */
export function Backdrop({ background }: { background: Background }) {
  if (background === "snow") {
    return (
      <>
        <Rect name="backdrop" width={W} height={H} fillLinearGradientStartPoint={{ x: 0, y: 0 }} fillLinearGradientEndPoint={{ x: 0, y: H }} fillLinearGradientColorStops={[0, "#CFE4F0", 0.7, "#EEF6FA", 1, "#FFFFFF"]} />
        {flakes.map((f, i) => (
          <Circle key={i} name="backdrop" x={f.x} y={f.y} radius={f.r} fill="#FFFFFF" opacity={0.85} />
        ))}
        <Rect name="backdrop" y={800} width={W} height={200} fill="#FFFFFF" cornerRadius={[120, 120, 0, 0]} />
      </>
    );
  }
  if (background === "transparent") {
    // On screen only: a soft checkerboard so the visitor can see the background is see-through.
    return <Rect name="backdrop" width={W} height={H} fillPatternImage={checker()} fillPatternRepeat="repeat" />;
  }
  return (
    <>
      <Rect name="backdrop" width={W} height={H} fill="#FBF1E1" />
      <Circle name="backdrop" x={W / 2} y={470} radius={330} fill="#FFF8ED" opacity={0.9} />
    </>
  );
}

let checkerCanvas: HTMLCanvasElement | undefined;
function checker() {
  if (!checkerCanvas) {
    checkerCanvas = document.createElement("canvas");
    checkerCanvas.width = checkerCanvas.height = 40;
    const g = checkerCanvas.getContext("2d")!;
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, 0, 40, 40);
    g.fillStyle = "#F1E6D6";
    g.fillRect(0, 0, 20, 20);
    g.fillRect(20, 20, 20, 20);
  }
  return checkerCanvas as unknown as HTMLImageElement;
}
