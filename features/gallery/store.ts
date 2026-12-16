import type { Activity } from "@/lib/activities";

/** Everything is kept in this browser only (IndexedDB). Nothing is uploaded. */
export type Kind = Activity["id"];

export type Creation = {
  id: string;
  kind: Kind;
  title: string;
  createdAt: number;
  updatedAt: number;
  /** Full-size artwork, as downloaded. */
  image: Blob;
  /** Small JPEG for the gallery grid. */
  thumb: Blob;
  /** The editable composition, so the creation can be reopened in its studio. */
  scene: unknown;
  /** Photo Booth only: the photos placed in the layout. */
  photos?: string[];
};

const DB = "christmas-wonderland";
const STORE = "creations";

let opening: Promise<IDBDatabase> | null = null;
function db() {
  opening ??= new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new DOMException("No IndexedDB", "NotSupportedError"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new DOMException("Blocked", "InvalidStateError"));
  });
  opening.catch(() => (opening = null));
  return opening;
}

async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const tx = (await db()).transaction(STORE, mode);
  const req = work(tx.objectStore(STORE));
  return new Promise((resolve, reject) => {
    // Resolve on commit, so a quota error raised at commit time is not missed.
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error ?? req.error);
    tx.onabort = () => reject(tx.error ?? new DOMException("Aborted", "AbortError"));
  });
}

export const putCreation = (c: Creation) => run("readwrite", (s) => s.put(c));
export const getCreation = (id: string) => run<Creation | undefined>("readonly", (s) => s.get(id));
export const deleteCreation = (id: string) => run("readwrite", (s) => s.delete(id));
export const listCreations = async () =>
  (await run<Creation[]>("readonly", (s) => s.getAll())).sort((a, b) => b.updatedAt - a.updatedAt);

/** A friendly explanation for a failed save or load. */
export function storageMessage(err: unknown) {
  const name = (err as DOMException)?.name;
  if (name === "QuotaExceededError")
    return "Your browser's storage for this site is full. Delete a few old creations in My Creations, or download this one instead. Your design is still here.";
  if (name === "NotSupportedError" || name === "InvalidStateError" || name === "SecurityError")
    return "This browser won't let us save right now (private browsing often blocks it). You can still download your creation.";
  return "Saving didn't work this time. Please try again, or download your creation instead.";
}
