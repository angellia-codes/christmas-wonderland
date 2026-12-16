"use client";

import { useEffect, useRef, useState } from "react";
import { Camera as CameraIcon, RefreshCcw, Upload, X } from "lucide-react";
import { clayButton } from "@/components/clay-button";

type Facing = "user" | "environment";

function explain(err: unknown) {
  const name = (err as DOMException)?.name;
  if (name === "NotAllowedError" || name === "SecurityError")
    return "Camera access was blocked. You can allow it from the camera icon in your browser's address bar, or upload a photo instead.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "We couldn't find a camera on this device. You can upload a photo instead.";
  if (name === "NotReadableError") return "Your camera seems busy in another app. Close it there and try again, or upload a photo.";
  return "The camera couldn't start. Please try again, or upload a photo instead.";
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Live camera with a 3-2-1 countdown. Asks for permission only when the visitor taps "Turn on camera". */
export function Camera({ shots, onDone, onCancel, onUpload }: { shots: number; onDone: (photos: string[]) => void; onCancel: () => void; onUpload: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState<Facing>("user");
  const [live, setLive] = useState(false);
  const [multi, setMulti] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [taken, setTaken] = useState(0);

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };
  // Never keep the camera running after leaving the booth, even if permission is granted after we left.
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      stop();
    };
  }, []);

  const start = async (f: Facing) => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        window.isSecureContext
          ? "This browser can't use the camera. You can upload a photo instead."
          : "The camera only works on a secure (https) page. You can upload a photo instead.",
      );
      return;
    }
    stop();
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: f, width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      if (!alive.current) {
        s.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = s;
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play();
      }
      setFacing(f);
      setLive(true);
      const devices = await navigator.mediaDevices.enumerateDevices();
      setMulti(devices.filter((d) => d.kind === "videoinput").length > 1);
    } catch (err) {
      setLive(false);
      setError(explain(err));
    }
  };

  const capture = () => {
    const v = video.current!;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d")!;
    // Save selfies the way they looked in the mirror-style preview.
    if (facing === "user") {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(v, 0, 0);
    return c.toDataURL("image/jpeg", 0.92);
  };

  const shoot = async () => {
    const out: string[] = [];
    for (let i = 0; i < shots; i++) {
      for (const n of [3, 2, 1]) {
        setCount(n);
        await wait(900);
      }
      setCount(null);
      setFlash(true);
      out.push(capture());
      setTaken(i + 1);
      await wait(350);
      setFlash(false);
      if (i < shots - 1) await wait(500);
    }
    stop();
    onDone(out);
  };

  const busy = count !== null || flash;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-brown/90 clay-float">
        <video
          ref={video}
          playsInline
          muted
          aria-label="Live camera preview"
          className={`size-full object-cover ${facing === "user" ? "-scale-x-100" : ""} ${live ? "" : "invisible"}`}
        />
        {!live && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-cream">
            <div className="flex max-w-sm flex-col items-center gap-3">
              <CameraIcon className="size-12 opacity-80" aria-hidden />
              <p className="font-display text-lg">Your browser will ask for permission when you turn the camera on. Photos never leave your device.</p>
            </div>
          </div>
        )}
        {count !== null && (
          <div aria-live="assertive" className="absolute inset-0 grid place-items-center">
            <span key={count} className="animate-[pop-in_.4s_var(--ease-squish)] font-display text-[9rem] leading-none font-bold text-snow drop-shadow-[0_6px_12px_rgb(0_0_0/.35)]">
              {count}
            </span>
          </div>
        )}
        {flash && <div className="absolute inset-0 bg-snow" aria-hidden />}
        {shots > 1 && live && (
          <p className="absolute top-3 left-3 rounded-full bg-snow/90 px-3 py-1 font-display text-sm font-semibold text-brown">
            Photo {Math.min(taken + 1, shots)} of {shots}
          </p>
        )}
      </div>

      {error && (
        <div role="alert" className="flex flex-col gap-3 rounded-card bg-pink/40 p-4 text-brown sm:flex-row sm:items-center">
          <p className="flex-1 font-semibold">{error}</p>
          <button type="button" className={clayButton("secondary")} onClick={onUpload}>
            <Upload className="size-5" aria-hidden /> Upload a photo
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-center gap-2">
        {!live ? (
          <button type="button" className={clayButton("primary", "lg")} onClick={() => start(facing)}>
            <CameraIcon className="size-5" aria-hidden /> Turn on camera
          </button>
        ) : (
          <button type="button" className={clayButton("primary", "lg")} onClick={shoot} disabled={busy}>
            <CameraIcon className="size-5" aria-hidden />
            {shots > 1 ? `Take ${shots} photos` : "Take photo"}
          </button>
        )}
        {live && multi && (
          <button type="button" className={clayButton("soft")} disabled={busy} onClick={() => start(facing === "user" ? "environment" : "user")}>
            <RefreshCcw className="size-5" aria-hidden /> Switch camera
          </button>
        )}
        <button
          type="button"
          className={clayButton("soft")}
          disabled={busy}
          onClick={() => {
            stop();
            onCancel();
          }}
        >
          <X className="size-5" aria-hidden /> Back
        </button>
      </div>
    </div>
  );
}
