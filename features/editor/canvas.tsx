"use client";

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type ReactNode, type RefObject } from "react";
import { Image as KImage, Layer, Stage, Text as KText, Transformer } from "react-konva";
import type Konva from "konva";
import { assetSrc, type Asset } from "./art";
import { fontFor } from "./fonts";
import { useImage, type Item, type StickerItem, type TextItem } from "./model";

type Props = {
  width: number;
  height: number;
  items: Item[];
  assets: Record<string, Asset>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Commit a finished move/resize/rotate of one item. */
  onItemChange: (id: string, patch: Partial<Item>) => void;
  /** Desktop drag-and-drop from the library: asset key + drop point in artwork units. */
  onDropAsset?: (key: string, x: number, y: number) => void;
  /** Non-interactive art under the items (tree, cookie, card background, photos). */
  background?: ReactNode;
  /** Tappable art between the background and the items (the nutcracker's parts). */
  figure?: ReactNode;
  /** Non-interactive art above the items (photo frames). */
  overlay?: ReactNode;
  stageRef: RefObject<Konva.Stage | null>;
  label: string;
  /** Extra Tailwind classes for the artwork frame (background, radius). */
  frameClass?: string;
};

/** Interactive Konva artwork. Items are drawn in artwork units; the stage scales to fit. */
export function EditorCanvas({ stageRef, ...p }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const tr = useRef<Konva.Transformer>(null);
  // Plain map (not a ref) of item id -> Konva node, for attaching the transformer.
  const [nodes] = useState(() => new Map<string, Konva.Node>());
  const [scale, setScale] = useState(0);
  const register = useCallback(
    (id: string, n: Konva.Node | null) => {
      if (n) nodes.set(id, n);
      else nodes.delete(id);
    },
    [nodes],
  );
  // Sticker images load async; bump this when one appears so the transformer can attach.
  const [loaded, bumpLoaded] = useReducer((n: number) => n + 1, 0);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / p.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [p.width]);

  // Attach the transformer to whatever is selected.
  useEffect(() => {
    const node = p.selectedId ? nodes.get(p.selectedId) : undefined;
    tr.current?.nodes(node ? [node] : []);
    tr.current?.getLayer()?.batchDraw();
  }, [p.selectedId, p.items, nodes, loaded]);

  return (
    <div
      ref={box}
      role="group"
      tabIndex={0}
      aria-label={`${p.label} Press Enter to pick each decoration in turn, then use the arrow keys to move it.`}
      onKeyDown={(e) => {
        // Keyboard alternative to clicking items on the canvas: Enter / N cycles the selection.
        if ((e.key !== "Enter" && e.key.toLowerCase() !== "n") || !p.items.length || e.target !== e.currentTarget) return;
        e.preventDefault();
        const i = p.items.findIndex((it) => it.id === p.selectedId);
        p.onSelect(p.items[(i + 1) % p.items.length].id);
      }}
      className={`relative mx-auto touch-manipulation overflow-hidden rounded-card ${p.frameClass ?? ""}`}
      style={{ aspectRatio: `${p.width} / ${p.height}`, width: `min(100%, calc(var(--canvas-max-h) * ${p.width / p.height}))` }}
      onDragOver={(e) => p.onDropAsset && e.preventDefault()}
      onDrop={(e) => {
        const key = e.dataTransfer.getData("text/x-asset");
        if (!key || !p.onDropAsset || !scale) return;
        e.preventDefault();
        const r = e.currentTarget.getBoundingClientRect();
        p.onDropAsset(key, (e.clientX - r.left) / scale, (e.clientY - r.top) / scale);
      }}
    >
      <p className="sr-only" aria-live="polite">
        {p.selectedId ? `Decoration ${p.items.findIndex((it) => it.id === p.selectedId) + 1} of ${p.items.length} selected.` : ""}
      </p>
      {scale > 0 && (
        <Stage
          ref={stageRef}
          width={p.width * scale}
          height={p.height * scale}
          scaleX={scale}
          scaleY={scale}
          onMouseDown={(e) => e.target === e.target.getStage() && p.onSelect(null)}
          onTouchStart={(e) => e.target === e.target.getStage() && p.onSelect(null)}
        >
          <Layer listening={false}>{p.background}</Layer>
          {p.figure && <Layer>{p.figure}</Layer>}
          <Layer>
            {p.items.map((it) =>
              it.type === "sticker" ? (
                <Sticker key={it.id} item={it} asset={p.assets[it.asset]} onReady={bumpLoaded} common={commonProps(it, p, register)} />
              ) : (
                <TextNode key={it.id} item={it} common={commonProps(it, p, register)} />
              ),
            )}
          </Layer>
          <Layer listening={false}>{p.overlay}</Layer>
          <Layer name="ui">
            <Transformer
              ref={tr}
              keepRatio
              rotationSnaps={[0, 90, 180, 270]}
              enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
              anchorSize={14}
              anchorCornerRadius={7}
              anchorStroke="#E85D5D"
              anchorFill="#FFFFFF"
              borderStroke="#E85D5D"
              borderDash={[6, 4]}
              rotateAnchorOffset={28}
              padding={6}
              boundBoxFunc={(o, n) => (Math.abs(n.width) < 24 || Math.abs(n.height) < 24 ? o : n)}
            />
          </Layer>
        </Stage>
      )}
    </div>
  );
}

function commonProps(it: Item, p: Omit<Props, "stageRef">, register: (id: string, n: Konva.Node | null) => void) {
  const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), max);
  return {
    x: it.x,
    y: it.y,
    rotation: it.rotation,
    scaleX: it.scale,
    scaleY: it.scale,
    draggable: true,
    attach: (n: Konva.Node | null) => register(it.id, n),
    onMouseDown: () => p.onSelect(it.id),
    onTouchStart: () => p.onSelect(it.id),
    onDragStart: () => p.onSelect(it.id),
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
      const x = clamp(e.target.x(), p.width);
      const y = clamp(e.target.y(), p.height);
      e.target.position({ x, y });
      p.onItemChange(it.id, { x, y });
    },
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => {
      const n = e.target;
      p.onItemChange(it.id, { x: n.x(), y: n.y(), rotation: n.rotation(), scale: n.scaleX() });
    },
  };
}
type Common = ReturnType<typeof commonProps>;

function Sticker({ item, asset, common, onReady }: { item: StickerItem; asset?: Asset; common: Common; onReady: () => void }) {
  const img = useImage(asset ? assetSrc(asset, item.color) : null);
  useEffect(() => {
    if (img) onReady();
  }, [img, onReady]);
  if (!asset || !img) return null;
  const { attach, ...rest } = common;
  return <KImage {...rest} ref={attach} image={img} width={asset.w} height={asset.h} offsetX={asset.w / 2} offsetY={asset.h / 2} />;
}

function TextNode({ item, common }: { item: TextItem; common: Common }) {
  const ref = useRef<Konva.Text | null>(null);
  const font = fontFor(item.font);
  const { attach, ...rest } = common;
  // Keep the pivot centred as the text reflows.
  useLayoutEffect(() => {
    ref.current?.offsetY(ref.current.height() / 2);
  });
  return (
    <KText
      {...rest}
      ref={(n: Konva.Text | null) => {
        ref.current = n;
        attach(n);
      }}
      text={item.text || " "}
      fontFamily={font.family}
      fontStyle={font.weight === "600" ? "600" : "bold"}
      fontSize={item.size}
      fill={item.fill}
      align={item.align}
      width={item.width}
      offsetX={item.width / 2}
      lineHeight={1.15}
      shadowColor="rgba(89,68,58,0.18)"
      shadowOffsetY={2}
      shadowBlur={3}
    />
  );
}

/** Export just the artwork (selection UI hidden) at an exact pixel width.
 *  `transparent` also hides nodes named "backdrop" so the PNG keeps an alpha background. */
export function exportStage(
  stage: Konva.Stage,
  artworkWidth: number,
  opts: { mime?: string; quality?: number; px?: number; transparent?: boolean } = {},
) {
  const hidden = [...stage.find(".ui"), ...(opts.transparent ? stage.find(".backdrop") : [])];
  hidden.forEach((n) => n.hide());
  try {
    return stage.toDataURL({
      mimeType: opts.mime ?? "image/png",
      quality: opts.quality ?? 0.92,
      pixelRatio: (opts.px ?? artworkWidth * 2) / stage.width(),
    });
  } finally {
    hidden.forEach((n) => n.show());
  }
}
