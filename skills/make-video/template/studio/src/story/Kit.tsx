import React from "react";
import { AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Beat, FPS, LEAD, LEAD_FIRST, during, ramp, settings, timeline } from "../lib";
import { Banner, DARK, Draw, Facts, Font, Now, S, Svg, T } from "./Draw";

export type Chapter = [name: string, question: string, group?: string, tag?: string];
export type AllFacts = Record<string, { head: string; text: string; why: string }[]>;
/** Stops on a winding road, up to five in a row and up to four rows. Returns stops, road path, above flags, label width, and font size. */
function road(n: number) {
  const rows = Math.ceil(n / 5), ys = [[560], [390, 720], [320, 580, 840], [290, 495, 700, 905]][rows - 1]; if (!ys) throw new Error("The path holds at most 20 chapters");
  const stops: [number, number][] = [], above: number[] = []; let d = "M230 " + ys[0];
  let maxSize = 1;
  for (let r = 0; r < rows; r++) {
    const size = Math.floor(n / rows) + (r < n % rows ? 1 : 0), ltr = r % 2 === 0, step = size > 1 ? 1460 / (size - 1) : 0;
    maxSize = Math.max(maxSize, size);
    for (let i = 0; i < size; i++) stops.push([ltr ? 230 + i * step : 1690 - i * step, ys[r]]);
    const edge = ltr ? 1690 : 230, out = ltr ? 1860 : 60; d += ` H${edge}`;
    if (r < rows - 1) { d += ` C${out} ${ys[r]} ${out} ${ys[r + 1]} ${edge} ${ys[r + 1]}`; above.push(stops.length - 1); }
  }
  const step = maxSize > 1 ? 1460 / (maxSize - 1) : 460;
  const labelW = Math.min(360, Math.floor(step) - 26);
  const labelSize = rows >= 4 || maxSize >= 5 ? 26 : 30;
  return { stops, d, above, labelW, labelSize };
}

/** Groups consecutive chapters sharing a driving question `group` into causal map rows. */
function groupRows(chapters: Chapter[]) {
  const rows: { title: string; items: { idx: number; name: string; tag?: string }[] }[] = [];
  for (let i = 0; i < chapters.length; i++) {
    const [name, , group = "Chapters", tag] = chapters[i];
    if (!rows.length || rows[rows.length - 1].title !== group) rows.push({ title: group, items: [] });
    rows[rows.length - 1].items.push({ idx: i + 1, name, tag });
  }
  return rows;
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
  /** Beat -> heading, from that beat on. */
  titles: Record<string, string>;
  /** Beat, or "first-last" -> its picture. */
  scenes: Record<string, (k: Ctx) => React.ReactNode>;
  /** Beats whose facts share one page on the right (split-layout cheat cards). */
  pages?: string[][];
  /** Beats whose WRITE facts render as a bottom Synthesis Banner so the diagram keeps the full 1920px canvas. */
  banners?: string[];
  /** Beats whose picture already shows their facts. */
  inPicture?: string[];
  /** Beat -> the sentence at which each of its facts appears. */
  when?: Record<string, number[]>;
  /** [beat, sentence, sound] */
  sounds?: [string, number, Sound[1]][];
};
/** The shared parts of one story-style video. `video` is its folder in public/, `facts` its facts.json, `chapters` its chapter names and questions. */
export function storyKit(video: string, allFacts: AllFacts, CHAPTERS: Chapter[]) {
const hasGroups = CHAPTERS.some((c) => Boolean(c[2]));
const { stops: STOPS, d: ROAD, above, labelW, labelSize } = road(Math.min(20, CHAPTERS.length));
const ROWS = groupRows(CHAPTERS);

/** Causal Question Map when chapters have `group` questions (Ausubel Advance Organizer), else classic winding road. */
const Path: React.FC<{ v?: number; current: number; seen?: (i: number) => number; y?: number }> = ({ v = 1, current, seen = () => 1, y = 205 }) => {
  if (hasGroups) {
    const tight = ROWS.length >= 4;
    return (
      <div data-ui="layout" style={{ position: "absolute", left: 110, top: y, width: 1700, opacity: v, display: "flex", flexDirection: "column", gap: tight ? 14 : 22 }}>
        {ROWS.map((row, ri) => {
          const rowActive = current === 0 || row.items.some((it) => it.idx === current);
          return (
            <div key={ri} data-ui="card" style={{ padding: tight ? "12px 18px" : "16px 22px", borderRadius: 16, border: `3px solid ${rowActive && current > 0 ? S.yellow : S.ink}`, background: S.card, opacity: rowActive || row.items.every((it) => it.idx < current) ? 1 : 0.55 }}>
              <div style={{ fontSize: tight ? 22 : 25, fontWeight: 700, color: rowActive ? S.yellowInk : S.dim, marginBottom: tight ? 10 : 12 }}>{row.title}</div>
              <div style={{ display: "flex", flexDirection: "row", alignItems: "stretch", gap: 10 }}>
                {row.items.map((it, ii) => {
                  const done = current > 0 && it.idx < current, active = it.idx === current;
                  return (
                    <React.Fragment key={it.idx}>
                      {ii > 0 && <div style={{ flexShrink: 0, alignSelf: "center", fontSize: 24, fontWeight: 700, color: done || active ? S.yellowInk : S.dim, opacity: seen(it.idx - 1) }}>→</div>}
                      <div data-ui="path-label" style={{ flex: 1, minWidth: 0, opacity: seen(it.idx - 1) * (current === 0 || done || active ? 1 : 0.55), padding: tight ? "10px 12px" : "12px 16px", borderRadius: 12, border: `3px solid ${active ? S.yellow : done ? S.green : S.ink}`, background: active ? S.glow : S.bg, display: "flex", flexDirection: "column", gap: 4 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span style={{ width: 32, height: 32, borderRadius: 16, flexShrink: 0, background: active ? S.red : done ? S.green : S.pale, color: active || done ? S.onColor : S.ink, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700 }}>{done ? "✓" : it.idx}</span>
                          <span style={{ fontSize: tight ? 21 : 24, fontWeight: active ? 700 : 600, color: S.ink, lineHeight: 1.2 }}>{it.name}</span>
                        </div>
                        {it.tag && <div style={{ fontSize: tight ? 17 : 19, color: active ? S.yellowInk : S.dim, paddingLeft: 42 }}>{it.tag}</div>}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <>
      <Svg><Draw data-ui="decor" d={ROAD} v={v} color={S.yellow} width={14} />
        {STOPS.map(([sx, sy], i) => <circle key={i} data-ui="path-stop" cx={sx} cy={sy} r={34} opacity={seen(i)} fill={i + 1 === current ? S.red : i + 1 < current ? S.green : S.card} stroke={S.ink} strokeWidth={5} />)}</Svg>
      {STOPS.map(([sx, sy], i) => (
        <React.Fragment key={i}>
          <div style={{ position: "absolute", left: sx - 40, top: sy - 22, width: 80, fontSize: 30, lineHeight: 1.3, fontWeight: 700, textAlign: "center", opacity: seen(i), color: i + 1 <= current ? S.onColor : S.ink }}>{i + 1 < current ? "✓" : i + 1}</div>
          {above.includes(i) ? (
            <div data-ui="layout" style={{ position: "absolute", left: sx - labelW / 2, top: sy - 134, width: labelW, height: 88, display: "flex", alignItems: "flex-end", justifyContent: "center", textAlign: "center", opacity: seen(i) }}>
              <span data-ui="path-label" style={{ fontSize: labelSize, lineHeight: 1.25, fontWeight: i + 1 === current ? 700 : 400 }}>{CHAPTERS[i][0]}</span>
            </div>
          ) : (
            <div data-ui="path-label" style={{ position: "absolute", left: sx - labelW / 2, top: sy + 46, width: labelW, fontSize: labelSize, lineHeight: 1.25, textAlign: "center", opacity: seen(i), fontWeight: i + 1 === current ? 700 : 400 }}>{CHAPTERS[i][0]}</div>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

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
        <div style={{ opacity: 1 - map }}>
          {head && <div data-ui="header" style={{ position: "absolute", left: 110, top: 54, width: 1700, fontSize: head[1].length > 48 ? 46 : 56, lineHeight: 1.2, fontWeight: 700, opacity: ramp(t, head[0], head[0] + 0.3) }}>{head[1]}</div>}
          <Body t={t} />
        </div>
        {map > 0 && <div data-ui="chapter-map" style={{ position: "absolute", inset: 0, opacity: map }}>
          <div data-ui="header" style={{ position: "absolute", left: 110, top: 54, width: 1700 }}>
            <div style={{ fontSize: 56, lineHeight: 1.2, fontWeight: 700 }}>{`${n}. ${CHAPTERS[n - 1][0]}`}</div>
            <div style={{ fontSize: 36, lineHeight: 1.25, marginTop: 10, color: S.dim }}>{CHAPTERS[n - 1][1]}</div>
          </div>
          <Path current={n} />
        </div>}
      </AbsoluteFill>
    );
  };
  return { Comp, tl };
}

/** A chapter made of one picture per beat, with optional right-column `pages` or full-canvas bottom `banners`. */
function scenes(n: number, raw: Omit<Beat, "start">[], { titles, scenes: pictures, pages = [], banners = [], inPicture = [], when = {}, sounds = [] }: Spec) {
  const all = allFacts;
  const shown = [...pages.flat(), ...banners, ...inPicture]; for (const b of raw) if (all[b.id] && !shown.includes(b.id)) throw new Error(`Facts of ${b.id} are on no page or banner`);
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
        {banners.map((id) => {
          const fs = all[id] ?? [];
          if (!fs.length) return null;
          const cues = raw.find((b) => b.id === id)!.cues;
          const defaultIdx = Math.floor(Math.max(0, cues.length - 1) / 2);
          const showAt = cue(id, when[id]?.[0] ?? defaultIdx);
          const summary = fs.map((f) => [f.text, f.why].filter(Boolean).join(" — ")).join("  ·  ");
          return <Show key={`ban-${id}`} t={t} from={start(id) - 0.1} to={until(id)}><Banner o={ramp(t, showAt, showAt + 0.45)} lead={`${fs[0].head}:`}>{summary}</Banner></Show>;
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
