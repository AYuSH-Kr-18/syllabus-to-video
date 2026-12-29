import { Easing, interpolate } from "remotion";
import raw from "../../settings.json";

/** The user's choices, from settings.json at the top of the project. */
export const settings = raw as {
  look: "storybook" | "night" | "slate";
  mode?: "story" | "coding" | "hardware" | "finance" | "math";
  goal?: "deep-mastery" | "exam" | "curiosity";
  sound_effects: boolean;
};
export const FPS = 30;
export type Beat = { id: string; seconds: number; pause: number; cues: number[]; text: string; start: number };
export const LEAD = 3.4; // seconds the chapter map is shown before the voice starts; tools/assemble.py and stills.py use the same numbers
export const LEAD_FIRST = 0.8; // the same for chapter 1, which has no map
export const GAP = 0.6; // silence between beats

/** Lays the beats end to end after `lead` seconds. cue("5.2", 1) is when its second sentence starts. */
export function timeline(raw: Omit<Beat, "start">[], lead: number, tail: number) {
  let at = lead;
  const beats: Beat[] = raw.map((b) => {
    const start = at;
    at += b.seconds + b.pause + GAP;
    return { ...b, start };
  });
  const get = (id: string) => {
    const b = beats.find((x) => x.id === id);
    if (!b) throw new Error(`No beat ${id}`);
    return b;
  };
  return {
    beats, duration: at + tail, start: (id: string) => get(id).start, end: (id: string) => get(id).start + get(id).seconds,
    cue: (id: string, i: number) => {
      const b = get(id);
      if (b.cues[i] === undefined) throw new Error(`No sentence ${i} in beat ${id}`);
      return b.start + b.cues[i];
    },
  };
}

/** Eased 0 to 1 between two times. */
export const ramp = (t: number, from: number, to: number) =>
  interpolate(t, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
/** Fades in at `from` and out at `to`. */
export const during = (t: number, from: number, to: number, fade = 0.35) => Math.min(ramp(t, from, from + fade), 1 - ramp(t, to, to + fade));
