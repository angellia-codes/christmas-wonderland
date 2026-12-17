import { describe, expect, it } from "vitest";
import { backAction, formatTime, nextIndex, TRACKS } from "./music-player-model";

describe("TRACKS", () => {
  it("lists the five songs in order", () => {
    expect(TRACKS.map((t) => t.src)).toEqual([1, 2, 3, 4, 5].map((n) => `/sound/sound_${n}.mp3`));
    expect(TRACKS[0].title).toBe("Track 1");
  });
});

describe("nextIndex", () => {
  it("moves forward and loops from the last song to the first", () => {
    expect(nextIndex(0, 5)).toBe(1);
    expect(nextIndex(4, 5)).toBe(0);
  });
});

describe("backAction", () => {
  it("goes to the previous song near the start, looping from the first to the last", () => {
    expect(backAction(2, 5, 1)).toEqual({ type: "go", index: 1 });
    expect(backAction(0, 5, 0)).toEqual({ type: "go", index: 4 });
    expect(backAction(1, 5, 3)).toEqual({ type: "go", index: 0 });
  });

  it("restarts the song once it is more than 3 s in", () => {
    expect(backAction(2, 5, 3.1)).toEqual({ type: "restart" });
    expect(backAction(0, 5, 90)).toEqual({ type: "restart" });
  });
});

describe("formatTime", () => {
  it("formats minutes and seconds", () => {
    expect(formatTime(0)).toBe("0:00");
    expect(formatTime(65.9)).toBe("1:05");
    expect(formatTime(263.08)).toBe("4:23");
  });

  it("shows 0:00 before the length is known", () => {
    expect(formatTime(NaN)).toBe("0:00");
    expect(formatTime(Infinity)).toBe("0:00");
    expect(formatTime(-2)).toBe("0:00");
  });
});
