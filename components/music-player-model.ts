export type Track = { title: string; src: string };

/** The playlist. Rename a song by editing its title here. */
export const TRACKS: readonly Track[] = [1, 2, 3, 4, 5].map((n) => ({
  title: `Track ${n}`,
  src: `/sound/sound_${n}.mp3`,
}));

/** Seconds into a song after which Back restarts it instead of going to the previous one. */
export const RESTART_AFTER = 3;

/** The track after `i`, looping from the last back to the first. */
export function nextIndex(i: number, n: number): number {
  return (i + 1) % n;
}

/** What Back does: restart the current song once it has played a little, else go to the previous one (looping). */
export function backAction(i: number, n: number, currentTime: number): { type: "restart" } | { type: "go"; index: number } {
  if (currentTime > RESTART_AFTER) return { type: "restart" };
  return { type: "go", index: (i - 1 + n) % n };
}

/** `m:ss`; anything that is not a finite, non-negative number (before metadata loads) shows 0:00. */
export function formatTime(s: number): string {
  const t = Number.isFinite(s) && s > 0 ? Math.floor(s) : 0;
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}
