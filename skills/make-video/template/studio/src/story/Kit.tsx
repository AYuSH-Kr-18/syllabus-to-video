import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Beat, FPS, LEAD, LEAD_FIRST, during, ramp, settings, timeline } from "../lib";
import { Draw, Facts, Font, Now, S, Svg, T } from "./Draw";

export type Chapter = [name: string, question: string];
export type AllFacts = Record<string, { head: string; text: string; why: string }[]>;
/** Stops on a winding road, up to five in a row and up to four rows. Returns the stops, the road, and which labels go above. */
function road(n: number) {
  const rows = Math.ceil(n / 5), ys = [[600], [420, 760], [330, 600, 870], [290, 500, 710, 920]][rows - 1]; if (!ys) throw new Error("The path holds at most 20 chapters");
  const stops: [number, number][] = [], above: number[] = []; let d = "M230 " + ys[0];
  for (let r = 0; r < rows; r++) {
    const size = Math.floor(n / rows) + (r < n % rows ? 1 : 0), ltr = r % 2 === 0, step = size > 1 ? 1460 / (size - 1) : 0;
    for (let i = 0; i < size; i++) stops.push([ltr ? 230 + i * step : 1690 - i * step, ys[r]]);
    const edge = ltr ? 1690 : 230, out = ltr ? 1860 : 60; d += ` H${edge}`;
    if (r < rows - 1) { d += ` C${out} ${ys[r]} ${out} ${ys[r + 1]} ${edge} ${ys[r + 1]}`; above.push(stops.length - 1); }
  }
  return { stops, d, above };
}

export type Head = [at: number, title: string];
const VOLUME = { tick: 0.3, confirm: 0.22, whoosh: 0.25, bell: 0.25, low: 0.3 };
const sec = (s: number) => Math.round(s * FPS);
export type Sound = [at: number, file: keyof typeof VOLUME];
const Sfx: React.FC<{ at: number; file: keyof typeof VOLUME }> = ({ at, file }) => settings.sound_effects ? <Sequence from={Math.max(0, sec(at))} durationInFrames={FPS * 2}><Audio src={staticFile(`sfx/${file}.wav`)} volume={VOLUME[file]} /></Sequence> : null;
/** Fades its children in at `from` and out at `to`. */
export const Show: React.FC<{ t: number; from: number; to?: number; children: React.ReactNode }> = ({ t, from, to = 1e6, children }) => {
  const v = during(t, from, to, 0.35);
  return v > 0 ? <div style={{ position: "absolute", inset: 0, opacity: v }}>{children}</div> : null;
};
/** What a scene can use. Numbers are sentences of the scene's first beat, or of the beat named by `id`. */
export type Ctx = { t: number; at: (i: number, id?: string) => number; on: (i: number, delay?: number, id?: string, secs?: number) => number; off: (i: number, delay?: number, id?: string) => number; only: (i: number, j: number, id?: string) => number };
export type Spec = {
  /** Beat -> heading, from that beat on. */ titles: Record<string, string>;
  /** Beat, or "first-last" -> its picture. */ scenes: Record<string, (k: Ctx) => React.ReactNode>;
  /** Beats whose facts share one page on the right. */ pages?: string[][];
  /** Beats whose picture already shows their facts. */ inPicture?: string[];
  /** Beat -> the sentence at which each of its facts appears. */ when?: Record<string, number[]>;
  /** [beat, sentence, sound] */ sounds?: [string, number, Sound[1]][];
};
/** The shared parts of one story-style video. `video` is its folder in public/, `facts` its facts.json, `chapters` its chapter names and questions. */
export function storyKit(video: string, allFacts: AllFacts, CHAPTERS: Chapter[]) {
const { stops: STOPS, d: ROAD, above } = road(CHAPTERS.length);
/** The path of the video. Stops before `current` are done; `current` is lit. */
const Path: React.FC<{ v?: number; current: number; seen?: (i: number) => number }> = ({ v = 1, current, seen = () => 1 }) => (
  <>
    <Svg><Draw d={ROAD} v={v} color={S.yellow} width={14} />
      {STOPS.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={34} opacity={seen(i)} fill={i + 1 === current ? S.red : i + 1 < current ? S.green : S.card} stroke={S.ink} strokeWidth={5} />)}</Svg>
    {STOPS.map(([x, y], i) => (
      <React.Fragment key={i}>
        <T x={x - 40} y={y - 22} w={80} align="center" size={30} bold o={seen(i)} color={i + 1 <= current ? S.onColor : S.ink}>{i + 1 < current ? "✓" : i + 1}</T>
        <T x={x - 200} y={above.includes(i) ? y - 88 : y + 46} w={400} align="center" size={30} bold={i + 1 === current} o={seen(i)}>{CHAPTERS[i][0]}</T>
      </React.Fragment>
    ))}
  </>
);

/** Wraps a chapter's drawing with its voice, sounds, heading and, from chapter 2 on, the path at the start. */
function chapter(n: number, raw: Omit<Beat, "start">[], build: (tl: ReturnType<typeof timeline>) => { heads: Head[]; sounds: Sound[]; Body: React.FC<{ t: number }> }) {
  const lead = n === 1 ? LEAD_FIRST : LEAD, tl = timeline(raw, lead, 1.2), { heads, sounds, Body } = build(tl);
  const Comp: React.FC = () => {
    const t = useCurrentFrame() / FPS, map = n > 1 ? 1 - ramp(t, lead - 0.5, lead) : 0, head = [...heads].reverse().find((h) => t >= h[0]);
    return (
      <AbsoluteFill style={{ background: S.bg, color: S.ink, fontFamily: "Sora" }}><Font />
        {tl.beats.map((b) => <Sequence key={b.id} from={sec(b.start)}><Audio src={staticFile(`${video}/${b.id}.wav`)} /></Sequence>)}
        {n > 1 && <Sfx at={0.15} file="whoosh" />}
        {sounds.map(([at, file], i) => <Sfx key={i} at={at} file={file} />)}
        <div style={{ opacity: 1 - map }}>{head && <T x={110} y={58} size={56} bold o={ramp(t, head[0], head[0] + 0.3)}>{head[1]}</T>}<Body t={t} /></div>
        {map > 0 && <div style={{ position: "absolute", inset: 0, opacity: map }}><T x={110} y={58} size={56} bold>{`${n}. ${CHAPTERS[n - 1][0]}`}</T><T x={110} y={140} size={38} color={S.dim}>{CHAPTERS[n - 1][1]}</T><Path current={n} /></div>}
      </AbsoluteFill>
    );
  };
  return { Comp, tl };
}

/** A chapter made of one picture per beat, with the script's WRITE facts beside it. */
function scenes(n: number, raw: Omit<Beat, "start">[], { titles, scenes: pictures, pages = [], inPicture = [], when = {}, sounds = [] }: Spec) {
  const all = allFacts;
  const shown = [...pages.flat(), ...inPicture]; for (const b of raw) if (all[b.id] && !shown.includes(b.id)) throw new Error(`Facts of ${b.id} are on no page`);
  const drawn = Object.keys(pictures).flatMap((k) => { const [a, z] = k.split("-"), i = raw.findIndex((b) => b.id === a), j = raw.findIndex((b) => b.id === (z ?? a)); return raw.slice(i, j + 1).map((b) => b.id); });
  for (const b of raw) if (!drawn.includes(b.id)) throw new Error(`No picture for ${b.id}`);
  return chapter(n, raw, ({ beats, cue, start }) => {
    const until = (id: string) => { const i = beats.findIndex((b) => b.id === id); return i < beats.length - 1 ? beats[i + 1].start - 0.2 : 1e6; };
    const Body: React.FC<{ t: number }> = ({ t }) => (
      <Now.Provider value={t}>
        {Object.entries(pictures).map(([key, draw]) => {
          const [a, z = a] = key.split("-"), from = start(a) - 0.1, to = until(z);
          if (t < from || t > to + 0.4) return null;
          const at = (i: number, id = a) => cue(id, i), on = (i: number, delay = 0, id = a, secs = 0.45) => ramp(t, at(i, id) + delay, at(i, id) + delay + secs);
          return <Show key={key} t={t} from={from} to={to}>{draw({ t, at, on, off: (i, delay, id) => 1 - on(i, delay, id, 0.3), only: (i, j, id = a) => during(t, at(i, id), at(j, id) - 0.3, 0.3) })}</Show>;
        })}
        {pages.map((p) => {
          const facts = p.flatMap((id) => (all[id] ?? []).map((f, i, fs) => ({ ...f, at: cue(id, when[id]?.[i] ?? Math.min(raw.find((b) => b.id === id)!.cues.length - 1, Math.floor(((i + 0.6) / fs.length) * raw.find((b) => b.id === id)!.cues.length))) })));
          return <Show key={p[0]} t={t} from={start(p[0]) - 0.1} to={until(p[p.length - 1])}><Facts t={t} facts={facts} /></Show>;
        })}
      </Now.Provider>
    );
    return { heads: Object.entries(titles).map(([id, title]) => [start(id), title] as Head), sounds: sounds.map(([id, i, f]) => [cue(id, i), f] as Sound), Body };
  });
}
return { STOPS, Path, chapter, scenes };
}

/** Registers the chapters for rendering, as chapters({ ch1: L1, ch2: L2 }). */
export const chapters = (list: Record<string, ReturnType<ReturnType<typeof storyKit>["scenes"]>>): React.FC => () => (
  <>{Object.entries(list).map(([id, { Comp, tl }]) => <Composition key={id} id={id} component={Comp} width={1920} height={1080} fps={FPS} durationInFrames={Math.ceil(tl.duration * FPS)} />)}</>
);
