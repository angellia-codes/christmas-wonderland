"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Download, Eye, Info, LayoutGrid, Pencil, Trash2 } from "lucide-react";
import { clayButton } from "@/components/clay-button";
import { Rudy } from "@/components/rudy";
import { activities } from "@/lib/activities";
import { downloadBlob, downloadDataUrl } from "../editor/model";
import { drawCollage } from "./collage";
import { Choice, Modal, Toast } from "../editor/ui";
import { deleteCreation, listCreations, type Creation, type Kind } from "./store";

const kindLabel: Record<Kind, string> = { tree: "Tree", cookie: "Cookie", card: "Card", photo: "Photo", nutcracker: "Nutcracker" };
const kindPill: Record<Kind, string> = { tree: "bg-mint", cookie: "bg-gold/60", card: "bg-pink/70", photo: "bg-ice", nutcracker: "bg-pink/40" };
const hrefFor = (c: Creation) => `${activities.find((a) => a.id === c.kind)!.href}?edit=${c.id}`;
const fileName = (c: Creation) =>
  `${
    c.title
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase() || "creation"
  }.${c.image.type === "image/jpeg" ? "jpg" : "png"}`;
const dateText = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

type Shelf = { item: Creation; thumb: string };

export function Gallery() {
  const [shelf, setShelf] = useState<Shelf[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Kind | "all">("all");
  const [preview, setPreview] = useState<{ item: Creation; src: string } | null>(null);
  const [doomed, setDoomed] = useState<Creation | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [usage, setUsage] = useState<string | null>(null);
  // Memory collage: pick 2–6 creations, then draw them onto one keepsake image.
  const [picking, setPicking] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [collage, setCollage] = useState<string | null>(null);
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    let urls: string[] = [];
    listCreations()
      .then((items) => {
        const next = items.map((item) => ({ item, thumb: URL.createObjectURL(item.thumb) }));
        urls = next.map((s) => s.thumb);
        setShelf(next);
      })
      .catch(() => setFailed(true));
    navigator.storage
      ?.estimate?.()
      .then(({ usage }) => usage && setUsage(`${(usage / 1024 / 1024).toFixed(1)} MB`))
      .catch(() => {});
    return () => urls.forEach(URL.revokeObjectURL);
  }, []);

  // Full-size preview gets its own object URL, freed when the preview closes.
  const openPreview = (item: Creation) => setPreview({ item, src: URL.createObjectURL(item.image) });
  const closePreview = () => {
    if (preview) URL.revokeObjectURL(preview.src);
    setPreview(null);
  };

  const remove = async (c: Creation) => {
    try {
      await deleteCreation(c.id);
      setShelf((s) => {
        const gone = s?.find((x) => x.item.id === c.id);
        if (gone) URL.revokeObjectURL(gone.thumb);
        return s?.filter((x) => x.item.id !== c.id) ?? null;
      });
      setToast(`"${c.title}" was removed.`);
    } catch {
      setToast("We couldn't delete that one. Please try again.");
    }
    setDoomed(null);
  };

  const download = (c: Creation) => {
    downloadBlob(c.image, fileName(c));
    setToast("Ho ho hooray! Your creation is downloading.");
  };

  const togglePick = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < 6 ? [...p, id] : p));
  const makeCollage = async () => {
    setDrawing(true);
    try {
      const items = (shelf ?? []).filter((s) => picked.includes(s.item.id)).map((s) => s.item);
      setCollage(await drawCollage(items));
    } catch {
      setToast("The collage didn't come together. Please try again.");
    } finally {
      setDrawing(false);
    }
  };
  const stopPicking = () => {
    setPicking(false);
    setPicked([]);
  };

  const count = (k: Kind) => shelf?.filter((s) => s.item.kind === k).length ?? 0;
  // Deleting the last item of a category falls back to showing everything.
  const active = filter !== "all" && count(filter) === 0 ? "all" : filter;
  const shown = shelf?.filter((s) => active === "all" || s.item.kind === active) ?? [];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-6 pb-16 sm:px-6 lg:pt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.75rem,5vw,2.75rem)] leading-tight font-semibold text-red">My Creations</h1>
          <p className="mt-1 text-muted">Your Christmas keepsake shelf.</p>
        </div>
        {(shelf?.length ?? 0) >= 2 && !picking && (
          <button type="button" className={clayButton("secondary")} onClick={() => setPicking(true)}>
            <LayoutGrid className="size-5" aria-hidden /> Make a memory collage
          </button>
        )}
      </div>

      <p className="mb-6 flex items-start gap-3 rounded-card bg-ice/60 p-4 text-sm text-brown">
        <Info className="mt-0.5 size-5 shrink-0 text-forest" aria-hidden />
        <span>
          Your creations are saved <strong>only in this browser, on this device</strong>. They don&apos;t sync to other devices, and
          clearing your browser data or using private browsing can remove them. Download anything you want to keep forever.
          {usage && <span className="text-muted"> (Using about {usage}.)</span>}
        </span>
      </p>

      {failed ? (
        <Empty
          bubble="Hmm, I can't open the shelf."
          text="This browser is blocking local storage (private browsing often does). You can still make and download creations."
        />
      ) : shelf === null ? (
        <div role="status" className="flex flex-col items-center gap-3 py-20">
          <span className="size-12 animate-spin rounded-full border-4 border-cream-deep border-t-red" aria-hidden="true" />
          <p className="font-display text-lg text-muted">Opening your shelf…</p>
        </div>
      ) : shelf.length === 0 ? (
        <Empty bubble="Your shelf is empty!" text="Make something merry in a studio, tap Save, and it will wait for you here." />
      ) : (
        <>
          {picking && (
            <div className="sticky top-20 z-20 mb-5 flex flex-wrap items-center gap-3 rounded-card bg-gold/90 p-3 pl-4 clay sm:top-24">
              <p className="flex-1 font-display font-semibold text-brown" aria-live="polite">
                Pick 2 to 6 creations for your collage ({picked.length} picked)
              </p>
              <button type="button" className={clayButton("soft")} onClick={stopPicking}>
                Cancel
              </button>
              <button type="button" className={clayButton("primary")} disabled={picked.length < 2 || drawing} onClick={makeCollage}>
                <LayoutGrid className="size-5" aria-hidden /> {drawing ? "Arranging…" : "Create collage"}
              </button>
            </div>
          )}
          <div className="mb-5">
            <Choice
              label="Show"
              value={active}
              onChange={setFilter}
              options={[
                { value: "all" as const, label: `All (${shelf.length})` },
                ...activities.filter((a) => count(a.id) > 0).map((a) => ({ value: a.id, label: `${kindLabel[a.id]}s (${count(a.id)})` })),
              ]}
            />
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {shown.map(({ item, thumb }) => {
              const on = picked.includes(item.id);
              return (
                <li
                  key={item.id}
                  className={`flex animate-[pop-in_.35s_var(--ease-squish)] flex-col overflow-hidden rounded-card bg-snow clay ${on ? "ring-4 ring-gold-deep" : ""}`}
                >
                  <button
                    type="button"
                    onClick={() => (picking ? togglePick(item.id) : openPreview(item))}
                    className="group relative aspect-square overflow-hidden bg-cream"
                    aria-label={picking ? `Pick ${item.title} for the collage` : `Preview ${item.title}`}
                    aria-pressed={picking ? on : undefined}
                  >
                    {picking && (
                      <span
                        aria-hidden
                        className={`absolute top-2 right-2 z-10 grid size-8 place-items-center rounded-full border-2 ${on ? "border-gold-deep bg-gold text-brown" : "border-snow bg-snow/80 text-transparent"}`}
                      >
                        <Check className="size-5" />
                      </span>
                    )}
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
                    <img
                      src={thumb}
                      alt=""
                      className="absolute inset-0 m-auto max-h-[calc(100%-1.5rem)] max-w-[calc(100%-1.5rem)] rounded-sm object-contain shadow-[0_4px_10px_rgb(89_68_58/0.15)] transition-transform duration-200 ease-squish group-hover:scale-[1.03]"
                    />
                    <span
                      className={`absolute top-2 left-2 rounded-full px-2.5 py-0.5 font-display text-xs font-semibold text-brown ${kindPill[item.kind]}`}
                    >
                      {kindLabel[item.kind]}
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col gap-2 p-3">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-base font-semibold text-brown" title={item.title}>
                        {item.title}
                      </h2>
                      <p className="text-xs text-muted">{dateText(item.updatedAt)}</p>
                    </div>
                    <div className={`mt-auto flex flex-wrap gap-1.5 ${picking ? "invisible" : ""}`}>
                      <IconAction label={`Preview ${item.title}`} onClick={() => openPreview(item)}>
                        <Eye className="size-4" aria-hidden />
                      </IconAction>
                      <IconAction label={`Download ${item.title}`} onClick={() => download(item)}>
                        <Download className="size-4" aria-hidden />
                      </IconAction>
                      <Link href={hrefFor(item)} aria-label={`Keep editing ${item.title}`} title="Keep editing" className={iconAction}>
                        <Pencil className="size-4" aria-hidden />
                      </Link>
                      <IconAction label={`Delete ${item.title}`} onClick={() => setDoomed(item)} danger>
                        <Trash2 className="size-4" aria-hidden />
                      </IconAction>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <Modal open={!!preview} onClose={closePreview} title={preview?.item.title ?? "Preview"} wide>
        {preview && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
            <img src={preview.src} alt={preview.item.title} className="mx-auto max-h-[60dvh] w-auto rounded-card clay" />
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button type="button" className={clayButton("primary")} onClick={() => download(preview.item)}>
                <Download className="size-5" aria-hidden /> Download
              </button>
              <Link href={hrefFor(preview.item)} className={clayButton("secondary")}>
                <Pencil className="size-5" aria-hidden /> Keep editing
              </Link>
            </div>
          </>
        )}
      </Modal>

      <Modal open={!!collage} onClose={() => setCollage(null)} title="Your memory collage" wide>
        {collage && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element -- locally drawn collage */}
            <img src={collage} alt="Collage of your saved Christmas creations" className="mx-auto max-h-[60dvh] w-auto rounded-card clay" />
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                className={clayButton("primary")}
                onClick={async () => {
                  await downloadDataUrl(collage, "christmas-memories.png");
                  setToast("Ho ho hooray! Your collage is downloading.");
                  setCollage(null);
                  stopPicking();
                }}
              >
                <Download className="size-5" aria-hidden /> Download collage
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal open={!!doomed} onClose={() => setDoomed(null)} title="Delete this creation?">
        <p className="text-muted">
          &ldquo;{doomed?.title}&rdquo; will be removed from this browser. This can&apos;t be undone, so download it first if you want to
          keep it.
        </p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" className={clayButton("soft")} onClick={() => setDoomed(null)}>
            Keep it
          </button>
          <button type="button" className={clayButton("primary")} onClick={() => doomed && remove(doomed)}>
            <Trash2 className="size-5" aria-hidden /> Delete
          </button>
        </div>
      </Modal>

      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

const iconAction =
  "inline-flex size-11 items-center justify-center rounded-btn bg-cream text-brown transition-transform active:scale-90 hover:bg-cream-deep";

function IconAction({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label.split(" ")[0]}
      className={`${iconAction} ${danger ? "text-red" : ""}`}
    >
      {children}
    </button>
  );
}

function Empty({ bubble, text }: { bubble: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-10 text-center">
      <Rudy message={bubble} bubble="top" className="relative w-36" />
      <p className="max-w-md text-muted">{text}</p>
      <ul className="mt-2 flex w-full max-w-4xl flex-wrap justify-center gap-3 *:w-[calc(50%-0.375rem)] sm:*:w-36">
        {activities.map((a) => (
          <li key={a.id}>
            <Link
              href={a.href}
              className={`flex flex-col items-center gap-2 rounded-card p-3 font-display font-semibold text-brown clay transition-transform hover:-translate-y-0.5 ${a.plate}`}
            >
              <Image src={a.image} alt="" width={96} height={96} className="size-20 object-contain" />
              {a.navLabel}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
