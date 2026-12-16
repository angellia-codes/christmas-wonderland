"use client";

import { useEffect, useRef, useState } from "react";
import { Image as KImage, Rect, Text as KText } from "react-konva";
import { Camera as CameraIcon, ImagePlus, Upload } from "lucide-react";
import { clayButton } from "@/components/clay-button";
import { Rudy } from "@/components/rudy";
import { palette, svgUrl } from "../editor/art";
import { EditorCanvas, exportStage } from "../editor/canvas";
import { fredoka, loadCanvasFonts } from "../editor/fonts";
import {
  downloadDataUrl,
  fileStamp,
  uid,
  useImage,
  type Item,
  type Scene,
  type TextItem,
} from "../editor/model";
import { EditorSelection } from "../editor/selection";
import {
  AssetTray,
  Choice,
  Panel,
  RudyTip,
  StudioShell,
  Swatches,
  Tabs,
} from "../editor/ui";
import { useEditor } from "../editor/use-editor";
import {
  drawFrame,
  frames,
  layouts,
  propGroups,
  type Frame,
  type Layout,
  type Slot,
} from "./art";
import { Camera } from "./camera";
import { getCreation, type Creation } from "../gallery/store";
import { useSaveCreation } from "../gallery/use-save";

const allAssets = Object.values(propGroups).flatMap((g) => g.assets);
const paper = [
  "#FFFFFF",
  "#FFF8ED",
  "#E85D5D",
  "#39765A",
  "#F5B9C8",
  "#C9E4F2",
  "#2F4B5E",
];

type Settings = { layout: Layout; frame: Frame; bg: string };

const caption = (layout: Layout): TextItem | null => {
  const l = layouts[layout];
  if (l.caption === null) return null;
  return {
    id: uid(),
    type: "text",
    role: "caption",
    text: "Merry Christmas!",
    x: l.w / 2,
    y: l.caption,
    rotation: 0,
    scale: 1,
    font: "script",
    size: layout === "strip" ? 64 : 84,
    fill: "#59443A",
    align: "center",
    width: l.w - 80,
  };
};
const sceneFor = (
  layout: Layout,
  frame: Frame = "none",
  bg = "#FFFFFF",
): Scene<Settings> => {
  const c = caption(layout);
  return { settings: { layout, frame, bg }, items: c ? [c] : [] };
};

/** Read an image file, honour its EXIF orientation and shrink it to a sensible size. */
async function readPhoto(file: File, max = 1600) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const ctx = c.getContext("2d")!;
  // JPEG has no transparency: put see-through PNGs on white, not black.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  return c.toDataURL("image/jpeg", 0.9);
}

export default function PhotoBooth() {
  const [mode, setMode] = useState<"setup" | "camera" | "edit">("setup");
  const [layout, setLayout] = useState<Layout>("polaroid");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [record, setRecord] = useState<Creation | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const slotTarget = useRef<number | null>(null);

  // Reopen a saved photo from My Creations (?edit=<id>), once: Next re-runs effects when returning to a kept page.
  const loadedId = useRef<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(location.search).get("edit");
    if (!id || id === loadedId.current) return;
    loadedId.current = id;
    getCreation(id)
      .then(async (c) => {
        if (!c || c.kind !== "photo" || !c.photos?.length) return;
        await loadCanvasFonts();
        setRecord(c);
        setLayout((c.scene as Scene<Settings>).settings.layout);
        setPhotos(c.photos);
        setMode("edit");
      })
      .catch(() => {}); // Can't read storage: start fresh.
  }, []);

  const pickFiles = (slot: number | null = null) => {
    slotTarget.current = slot;
    fileInput.current?.click();
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploadError(null);
    try {
      const imgs = await Promise.all(
        [...files]
          .filter((f) => f.type.startsWith("image/"))
          .map((f) => readPhoto(f)),
      );
      if (!imgs.length) throw new Error("not an image");
      const slot = slotTarget.current;
      setPhotos((prev) => {
        if (slot === null) return imgs.slice(0, layouts[layout].slots.length);
        const next = [...prev];
        next[slot] = imgs[0];
        return next;
      });
      await loadCanvasFonts();
      setMode("edit");
    } catch {
      setUploadError(
        "We couldn't open that file. Please choose a JPG, PNG or HEIC photo.",
      );
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const hiddenInput = (
    <input
      ref={fileInput}
      type="file"
      accept="image/*"
      multiple
      className="sr-only"
      tabIndex={-1}
      aria-hidden
      onChange={(e) => onFiles(e.target.files)}
    />
  );

  // The editor stays mounted (just hidden) while retaking, so frames and props survive.
  const editor = photos.length > 0 && (
    <div hidden={mode !== "edit"} className="flex flex-1 flex-col">
      <BoothEditor
        initialLayout={layout}
        from={record}
        photos={photos}
        onLayout={setLayout}
        onUpload={pickFiles}
        onRetake={() => setMode("camera")}
        uploadError={uploadError}
      />
    </div>
  );

  return (
    <>
      {hiddenInput}
      {editor}
      {mode !== "edit" && (
      <div className="mx-auto w-full max-w-5xl px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[clamp(1.5rem,4vw,2.25rem)] leading-tight font-semibold text-red">
              Christmas Photo Booth
            </h1>
            <p className="mt-1 text-muted">
              Snap a festive photo or use one you already have. Everything stays
              on your device.
            </p>
          </div>
          <Rudy className="relative hidden w-24 shrink-0 sm:block" />
        </div>

        {mode === "camera" ? (
          <Camera
            shots={layouts[layout].slots.length}
            onCancel={() => setMode(photos.length ? "edit" : "setup")}
            onUpload={() => pickFiles()}
            onDone={async (shots) => {
              setPhotos(shots);
              await loadCanvasFonts();
              setMode("edit");
            }}
          />
        ) : (
          <div className="flex flex-col gap-6">
            <Panel title="1. Pick a layout">
              <Choice
                label="Photo layout"
                value={layout}
                onChange={setLayout}
                options={Object.entries(layouts).map(([value, l]) => ({
                  value: value as Layout,
                  label: l.label,
                }))}
              />
              <p className="mt-3 text-sm text-muted">
                {layouts[layout].slots.length > 1
                  ? `This layout uses ${layouts[layout].slots.length} photos. The camera takes them one after another.`
                  : "This layout uses one photo."}
              </p>
            </Panel>
            <Panel title="2. Add your photo">
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode("camera")}
                  className={`${clayButton("primary", "lg")} min-h-20`}
                >
                  <CameraIcon className="size-6" aria-hidden /> Use my camera
                </button>
                <button
                  type="button"
                  onClick={() => pickFiles()}
                  className={`${clayButton("secondary", "lg")} min-h-20`}
                >
                  <Upload className="size-6" aria-hidden /> Upload{" "}
                  {layouts[layout].slots.length > 1 ? "photos" : "a photo"}
                </button>
              </div>
              {uploadError && (
                <p
                  role="alert"
                  className="mt-3 rounded-card bg-pink/40 p-3 font-semibold text-brown"
                >
                  {uploadError}
                </p>
              )}
              <p className="mt-3 text-sm text-muted">
                We only ask for camera permission after you choose the camera.
              </p>
            </Panel>
          </div>
        )}
      </div>
      )}
    </>
  );
}

function BoothEditor({
  initialLayout,
  from,
  photos,
  onLayout,
  onUpload,
  onRetake,
  uploadError,
}: {
  initialLayout: Layout;
  from: Creation | null;
  photos: string[];
  onLayout: (l: Layout) => void;
  onUpload: (slot: number | null) => void;
  onRetake: () => void;
  uploadError: string | null;
}) {
  const [start] = useState(() => (from?.scene as Scene<Settings> | undefined) ?? sceneFor(initialLayout));
  const [tab, setTab] = useState<keyof typeof propGroups | "photo">("photo");
  const [color, setColor] = useState(palette.ornaments[0]);
  const s = useEditorSettings(start);
  const { ed, L } = s;
  const set = ed.settings;
  const saving = useSaveCreation("photo", ed, {
    width: L.w,
    defaultTitle: "My Christmas Photo",
    jpeg: true,
    from,
    extra: () => ({ photos }),
  });

  const changeLayout = (layout: Layout) => {
    const from = layouts[set.layout];
    const to = layouts[layout];
    // Keep props in proportionally the same place; swap the caption for the new layout's.
    const items = ed.items
      .filter((i) => !(i.type === "text" && i.role === "caption"))
      .map(
        (i) =>
          ({
            ...i,
            x: (i.x / from.w) * to.w,
            y: (i.y / from.h) * to.h,
          }) as Item,
      );
    const c = caption(layout);
    ed.set({ settings: { ...set, layout }, items: c ? [...items, c] : items });
    ed.select(null);
    onLayout(layout);
  };

  const render = (mime?: string) =>
    ed.stageRef.current
      ? exportStage(ed.stageRef.current, L.w, {
          mime,
          quality: 0.92,
          px: L.w * 2,
        })
      : null;

  return (
    <StudioShell
      title="Christmas Photo Booth"
      onUndo={ed.undo}
      onRedo={ed.redo}
      canUndo={ed.canUndo}
      canRedo={ed.canRedo}
      {...saving}
      onReset={() => ed.reset(sceneFor(set.layout))}
      preview={() => render()}
      downloads={[
        {
          label: "Download PNG",
          run: () =>
            downloadDataUrl(render()!, `christmas-photo-${fileStamp()}.png`),
        },
        {
          label: "Download JPEG",
          run: () =>
            downloadDataUrl(
              render("image/jpeg")!,
              `christmas-photo-${fileStamp()}.jpg`,
            ),
        },
      ]}
      canvas={
        <EditorCanvas
          width={L.w}
          height={L.h}
          label="Your festive photo. Add hats, antlers and stickers from the props tray."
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
          background={
            <PhotoLayout layout={set.layout} bg={set.bg} photos={photos} />
          }
          overlay={<FrameOverlay frame={set.frame} w={L.w} h={L.h} />}
        />
      }
      selection={<EditorSelection ed={ed} colors={palette.ornaments} />}
      panel={
        <>
          <RudyTip>
            Drag the corner handles to fit a hat or antlers on your head. Frames
            stay around the edge, so faces are never covered.
          </RudyTip>
          <Panel>
            <Tabs
              active={tab}
              onChange={(t) => setTab(t as typeof tab)}
              tabs={[
                { id: "photo", label: "Photo & frame" },
                ...Object.entries(propGroups).map(([id, g]) => ({
                  id,
                  label: g.label,
                })),
              ]}
            />
            {tab === "photo" ? (
              <div className="flex flex-col gap-5 pt-2">
                <div>
                  <p className="mb-2 font-display text-sm font-semibold text-muted">
                    Layout
                  </p>
                  <Choice
                    label="Layout"
                    value={set.layout}
                    onChange={changeLayout}
                    options={Object.entries(layouts).map(([value, l]) => ({
                      value: value as Layout,
                      label: l.label,
                    }))}
                  />
                </div>
                <div>
                  <p className="mb-2 font-display text-sm font-semibold text-muted">
                    Frame
                  </p>
                  <Choice
                    label="Frame"
                    value={set.frame}
                    onChange={(frame) => ed.setSettings({ frame })}
                    options={frames.map((f) => ({
                      value: f,
                      label:
                        f === "none"
                          ? "No frame"
                          : f[0].toUpperCase() + f.slice(1),
                    }))}
                  />
                </div>
                <div>
                  <p className="mb-2 font-display text-sm font-semibold text-muted">
                    Paper color
                  </p>
                  <Swatches
                    label="Paper color"
                    colors={paper}
                    value={set.bg}
                    onChange={(bg) => ed.setSettings({ bg })}
                  />
                </div>
                <div>
                  <p className="mb-2 font-display text-sm font-semibold text-muted">
                    Photos
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {L.slots.map((_, i) => (
                      <li key={i}>
                        <button
                          type="button"
                          onClick={() => onUpload(i)}
                          className="relative grid size-20 place-items-center overflow-hidden rounded-card bg-cream-deep text-brown"
                          aria-label={
                            photos[i]
                              ? `Replace photo ${i + 1}`
                              : `Add photo ${i + 1}`
                          }
                        >
                          {photos[i] ? (
                            // eslint-disable-next-line @next/next/no-img-element -- local photo thumbnail
                            <img
                              src={photos[i]}
                              alt=""
                              className="size-full object-cover"
                            />
                          ) : (
                            <ImagePlus className="size-6" aria-hidden />
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={clayButton("soft")}
                      onClick={onRetake}
                    >
                      <CameraIcon className="size-5" aria-hidden /> Retake
                    </button>
                    <button
                      type="button"
                      className={clayButton("soft")}
                      onClick={() => onUpload(null)}
                    >
                      <Upload className="size-5" aria-hidden /> Upload new
                    </button>
                  </div>
                  {uploadError && (
                    <p
                      role="alert"
                      className="mt-3 rounded-card bg-pink/40 p-3 text-sm font-semibold text-brown"
                    >
                      {uploadError}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 pt-2">
                {propGroups[tab].assets.some((a) => a.color) && (
                  <Swatches
                    label="Prop color"
                    colors={palette.ornaments}
                    value={color}
                    onChange={setColor}
                  />
                )}
                <AssetTray
                  assets={propGroups[tab].assets}
                  color={color}
                  onAdd={(a) => ed.addAsset(a, color)}
                />
              </div>
            )}
          </Panel>
        </>
      }
    />
  );
}

function useEditorSettings(start: Scene<Settings>) {
  const [layout, setLayoutSize] = useState(start.settings.layout);
  const L = layouts[layout];
  const ed = useEditor(start, {
    width: L.w,
    height: L.h,
    assets: allAssets,
    addScale: L.w / 600,
  });
  if (ed.settings.layout !== layout) setLayoutSize(ed.settings.layout);
  return { ed, L };
}

function PhotoLayout({
  layout,
  bg,
  photos,
}: {
  layout: Layout;
  bg: string;
  photos: string[];
}) {
  const L = layouts[layout];
  return (
    <>
      <Rect width={L.w} height={L.h} fill={bg} />
      {L.slots.map((slot, i) => (
        <SlotPhoto key={i} slot={slot} src={photos[i]} n={i + 1} />
      ))}
    </>
  );
}

/** Cover-crop a photo into its slot. */
function SlotPhoto({ slot, src, n }: { slot: Slot; src?: string; n: number }) {
  const img = useImage(src);
  if (!img)
    return (
      <>
        <Rect
          {...slot}
          width={slot.w}
          height={slot.h}
          cornerRadius={18}
          fill="#F7EAD6"
        />
        {/* Named "ui" so the hint is left out of downloads. */}
        <KText
          name="ui"
          x={slot.x}
          y={slot.y}
          width={slot.w}
          height={slot.h}
          align="center"
          verticalAlign="middle"
          text={`Photo ${n}\nadd it in Photos`}
          fontFamily={fredoka.style.fontFamily}
          fontSize={Math.max(slot.w / 14, 22)}
          fill="#8A7568"
        />
      </>
    );
  const k = Math.max(slot.w / img.width, slot.h / img.height);
  const cw = slot.w / k;
  const ch = slot.h / k;
  return (
    <KImage
      image={img}
      x={slot.x}
      y={slot.y}
      width={slot.w}
      height={slot.h}
      cornerRadius={18}
      crop={{
        x: (img.width - cw) / 2,
        y: (img.height - ch) / 2,
        width: cw,
        height: ch,
      }}
    />
  );
}

function FrameOverlay({ frame, w, h }: { frame: Frame; w: number; h: number }) {
  const svg = drawFrame(frame, w, h);
  const img = useImage(svg ? svgUrl(svg) : null);
  return img ? <KImage image={img} width={w} height={h} /> : null;
}
