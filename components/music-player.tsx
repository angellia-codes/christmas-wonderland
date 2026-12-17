"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Music, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { backAction, formatTime, nextIndex, TRACKS } from "./music-player-model";

const iconBtn =
  "grid size-11 shrink-0 place-items-center rounded-full text-brown transition-[transform,background-color] duration-150 hover:bg-cream active:scale-90";

/** Three little bars that bounce while music plays. */
function Bars() {
  return (
    <span aria-hidden="true" className="flex h-5 items-end gap-[3px]">
      {[0, 0.25, 0.5].map((d) => (
        <span
          key={d}
          className="w-[4px] origin-bottom rounded-full bg-red"
          style={{ height: "100%", animation: `eq 0.9s ease-in-out ${d}s infinite alternate` }}
        />
      ))}
    </span>
  );
}

/**
 * Site-wide Christmas music. Lives in the root layout, so a song keeps playing while the
 * visitor moves between pages. Nothing downloads until the first Play (preload="none").
 */
export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [muted, setMuted] = useState(false);

  /** Switch to track `i`; keep playing if music was already on. */
  const load = useCallback((i: number, play: boolean) => {
    const a = audio.current;
    if (!a) return;
    a.src = TRACKS[i].src;
    setIndex(i);
    setTime(0);
    setDuration(0);
    if (play) a.play().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }, []);

  const next = useCallback(() => {
    const a = audio.current;
    if (a) load(nextIndex(index, TRACKS.length), !a.paused);
  }, [index, load]);

  const back = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    const act = backAction(index, TRACKS.length, a.currentTime);
    if (act.type === "restart") {
      a.currentTime = 0;
      setTime(0);
    } else load(act.index, !a.paused);
  }, [index, load]);

  // Point at the first song without downloading it.
  useEffect(() => {
    if (audio.current && !audio.current.getAttribute("src")) audio.current.src = TRACKS[0].src;
  }, []);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.volume = volume;
    a.muted = muted;
  }, [volume, muted]);

  // Keyboard media keys and the phone lock screen.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    ms.metadata = new MediaMetadata({ title: TRACKS[index].title, artist: "Christmas Wonderland" });
    ms.setActionHandler("play", () => audio.current?.play().catch(() => {}));
    ms.setActionHandler("pause", () => audio.current?.pause());
    ms.setActionHandler("nexttrack", next);
    ms.setActionHandler("previoustrack", back);
  }, [index, next, back]);

  useEffect(() => {
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }, [playing]);

  const track = TRACKS[index];
  const seekText = `${formatTime(time)} of ${formatTime(duration)}`;

  return (
    <div className="fixed right-4 bottom-4 z-[55] flex flex-col items-end gap-3">
      <audio
        ref={audio}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => load(nextIndex(index, TRACKS.length), true)}
      />

      <AnimatePresence>
        {open && (
          <motion.section
            id={panelId}
            aria-label="Music player"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.34, 1.56, 0.64, 1] }}
            style={{ transformOrigin: "bottom right" }}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            className="w-72 max-w-[calc(100vw-2rem)] rounded-card bg-snow p-4 text-brown clay-float"
          >
            <div className="flex items-start justify-between gap-2">
              <div aria-live="polite" className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">Christmas music</p>
                <p className="truncate font-display text-lg font-semibold text-forest">{track.title}</p>
                <p className="text-xs text-muted">
                  {index + 1} of {TRACKS.length}
                </p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className={`${iconBtn} -mt-1 -mr-1`} aria-label="Minimise music player">
                <ChevronDown aria-hidden="true" className="size-5" />
              </button>
            </div>

            <input
              type="range"
              min={0}
              max={duration || 0}
              step="any"
              value={Math.min(time, duration || 0)}
              disabled={!duration}
              onChange={(e) => {
                const t = Number(e.target.value);
                if (audio.current) audio.current.currentTime = t;
                setTime(t);
              }}
              aria-label="Song position"
              aria-valuetext={seekText}
              className="mt-3 h-2 w-full cursor-pointer accent-red disabled:cursor-default"
            />
            <div className="flex justify-between text-xs text-muted tabular-nums">
              <span>{formatTime(time)}</span>
              <span>{formatTime(duration)}</span>
            </div>

            <div className="mt-2 flex items-center justify-center gap-3">
              <button type="button" onClick={back} className={iconBtn} aria-label="Previous track">
                <SkipBack aria-hidden="true" className="size-5 fill-current" />
              </button>
              <button
                type="button"
                onClick={toggle}
                className="grid size-14 place-items-center rounded-full bg-forest text-snow clay transition-transform duration-150 active:scale-90"
                aria-label={playing ? "Pause" : "Play"}
              >
                {playing ? (
                  <Pause aria-hidden="true" className="size-6 fill-current" />
                ) : (
                  <Play aria-hidden="true" className="ml-0.5 size-6 fill-current" />
                )}
              </button>
              <button type="button" onClick={next} className={iconBtn} aria-label="Next track">
                <SkipForward aria-hidden="true" className="size-5 fill-current" />
              </button>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className={iconBtn}
                aria-label="Mute"
                aria-pressed={muted}
              >
                {muted || volume === 0 ? (
                  <VolumeX aria-hidden="true" className="size-5" />
                ) : (
                  <Volume2 aria-hidden="true" className="size-5" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  setVolume(Number(e.target.value));
                  setMuted(false);
                }}
                aria-label="Volume"
                aria-valuetext={`${Math.round((muted ? 0 : volume) * 100)}%`}
                className="h-2 w-full cursor-pointer accent-forest"
              />
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close music player" : playing ? `Music player, playing ${track.title}` : "Open music player"}
        className="grid size-14 place-items-center rounded-full bg-snow text-forest clay-float transition-transform duration-200 ease-squish hover:scale-105 active:scale-95"
      >
        {playing ? <Bars /> : <Music aria-hidden="true" className="size-6" />}
      </button>
    </div>
  );
}
