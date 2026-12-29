import React from "react";
import { interpolateColors, staticFile } from "remotion";
import { ramp, settings } from "../lib";

const LOOKS = {
  /** Cream paper, dark outlines, warm colours. */
  storybook: { bg: "#fbf1df", card: "#fffaf0", ink: "#3a2a2a", dim: "#7d675d", red: "#d9644a", redInk: "#b5452d", green: "#1f8a7d", greenInk: "#166c61", yellow: "#f0a93b", yellowInk: "#8a5a08", pale: "#d7e6da", blue: "#51607a", glow: "#ffe3a8", onColor: "#ffffff" },
  /** The same drawings at night: easier on the eyes in a dark room. */
  night: { bg: "#171c2b", card: "#232a3f", ink: "#f2ead9", dim: "#a9a6b5", red: "#d9644a", redInk: "#ff9a80", green: "#2a9d8f", greenInk: "#6fd6c5", yellow: "#f0a93b", yellowInk: "#ffc970", pale: "#33485a", blue: "#7f93b8", glow: "#5a4a22", onColor: "#ffffff" },
  /** Deep charcoal architecture studio: crisp dark contrast with amber focus & teal accents. */
  slate: { bg: "#14161b", card: "#1c2028", ink: "#eeeae0", dim: "#8d95a5", red: "#e06253", redInk: "#ff9d8f", green: "#2ab39b", greenInk: "#66dfc9", yellow: "#e8a838", yellowInk: "#ffd175", pale: "#28303e", blue: "#6693cc", glow: "#4a3c1f", onColor: "#ffffff" },
};
/** Colours. Give each a meaning at the start of a video and keep it. The *Ink ones are for text; onColor is text on a coloured card. */
export const S = LOOKS[settings.look] ?? LOOKS.storybook;
/** Dark parts of objects and faces, in both looks. */
export const DARK = "#3a2a2a";
/** The outline every drawing shares. */
export const line = { stroke: S.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type Box = { x: number; y: number; w: number; h: number };
export type Side = "top" | "right" | "bottom" | "left";
/** Top-left rectangle helper for positioning, captions, and connect(). */
export const box = (x: number, y: number, w: number, h: number): Box => ({ x, y, w, h });
/** Center-origin rectangle helper. */
export const cbox = (cx: number, cy: number, w: number, h: number): Box => ({ x: cx - w / 2, y: cy - h / 2, w, h });
const NORMAL: Record<Side, [number, number]> = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };
/** Point along one side of a box (`at` in 0..1, default 0.5). */
export const port = (b: Box, side: Side, at = 0.5): [number, number] =>
  side === "top" ? [b.x + b.w * at, b.y] : side === "bottom" ? [b.x + b.w * at, b.y + b.h] : side === "left" ? [b.x, b.y + b.h * at] : [b.x + b.w, b.y + b.h * at];
/** Connect two boxes (or points) cleanly outside their borders by `pad` px so arrows never overlap or hide behind cards. */
export function connect(
  from: Box | [number, number],
  fromSide: Side | null,
  to: Box | [number, number],
  toSide: Side | null,
  opts: { pad?: number; fromPad?: number; toPad?: number; fromAt?: number; toAt?: number } = {}
): { from: [number, number]; to: [number, number] } {
  const fp = opts.fromPad ?? opts.pad ?? 14, tp = opts.toPad ?? opts.pad ?? 14;
  const p0 = Array.isArray(from) ? from : port(from, fromSide ?? "right", opts.fromAt ?? 0.5);
  const p1 = Array.isArray(to) ? to : port(to, toSide ?? "left", opts.toAt ?? 0.5);
  const n0 = !Array.isArray(from) && fromSide ? NORMAL[fromSide] : [0, 0];
  const n1 = !Array.isArray(to) && toSide ? NORMAL[toSide] : [0, 0];
  return { from: [p0[0] + n0[0] * fp, p0[1] + n0[1] * fp], to: [p1[0] + n1[0] * tp, p1[1] + n1[1] * tp] };
}
/** Y coordinate for a Person standing squarely on `groundY` (default 900). */
export const onGround = (s = 1, groundY = 900) => groundY - 262 * s;

/** Exact outer bounding boxes for SVG props so captions and connectors never collide with them. */
export const bounds = {
  person: (x: number, y: number, s = 1, prop: PersonProps["prop"] = "none") =>
    box(x - 116 * s, y - 88 * s, (prop === "laptop" ? 396 : prop && prop !== "none" ? 290 : 232) * s, 352 * s),
  paper: (x: number, y: number, s = 1) => cbox(x, y, 204 * s, 264 * s),
  lock: (x: number, y: number, s = 1, open = 0) => box(x - 88 * s, y - (136 + 34 * open) * s, 176 * s, (244 + 34 * open) * s),
  laptop: (x: number, y: number, s = 1) => box(x - 124 * s, y - 120 * s, 248 * s, 158 * s),
  server: (x: number, y: number, s = 1) => cbox(x, y, 184 * s, 214 * s),
  db: (x: number, y: number, s = 1) => cbox(x, y, 176 * s, 192 * s),
  packet: (x: number, y: number, s = 1) => cbox(x, y, 120 * s, 68 * s),
  container: (x: number, y: number, s = 1) => cbox(x, y, 244 * s, 144 * s),
  court: (x: number, y: number, s = 1) => box(x - 128 * s, y - 190 * s, 256 * s, 192 * s),
  glass: (x: number, y: number, s = 1) => cbox(x, y, 212 * s, 304 * s),
  scales: (x: number, y: number, s = 1) => cbox(x, y, 604 * s, 384 * s),
  clock: (x: number, y: number, s = 1) => cbox(x, y, 144 * s, 144 * s),
  door: (x: number, y: number, s = 1) => cbox(x, y, 184 * s, 324 * s),
  bot: (x: number, y: number, s = 1, hasLabel = false) => box(x - 88 * s, y - (hasLabel ? 156 : 128) * s, 176 * s, (hasLabel ? 272 : 244) * s),
};

export const Font: React.FC = () => <style>{`@font-face{font-family:Sora;src:url(${staticFile("Sora.ttf")});font-weight:100 800}`}</style>;
/** SVG canvas layer. Use `layer="over"` (or `<Overlay>`) for connectors and callouts drawn above HTML cards. */
export const Svg: React.FC<{ layer?: "under" | "over"; children: React.ReactNode }> = ({ layer = "under", children }) => (
  <svg width={1920} height={1080} data-ui={`svg-${layer}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", zIndex: layer === "over" ? 10 : 0, pointerEvents: layer === "over" ? "none" : undefined }}>{children}</svg>
);
export const Overlay: React.FC<{ children: React.ReactNode }> = ({ children }) => <Svg layer="over">{children}</Svg>;

type TProps = { x?: number; y?: number; w?: number; size?: number; color?: string; o?: number; bold?: boolean; align?: "left" | "center" | "right"; overlapOk?: boolean; children: React.ReactNode };
/** Text; with align="center" and a width, x is the left edge of that width. Omit x/y inside Stack or Row. */
export const T: React.FC<TProps> = ({ x, y, w, size = 34, color = S.ink, o = 1, bold, align = "left", overlapOk, children }) => (
  <div data-ui="text" data-overlap={overlapOk ? "ok" : undefined} style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, flexShrink: 0, fontSize: size, lineHeight: 1.3, color, opacity: o, fontWeight: bold ? 700 : 400, textAlign: align, whiteSpace: w ? undefined : "nowrap" }}>{children}</div>
);

/** Place a centered label cleanly outside a Box (`target`) with guaranteed `gap` px clearance. */
export const Caption: React.FC<{ target: Box; side?: "bottom" | "top"; gap?: number; w?: number; size?: number; color?: string; o?: number; bold?: boolean; children: React.ReactNode }> = ({ target, side = "bottom", gap = 16, w, size = 28, color = S.ink, o = 1, bold, children }) => {
  const width = w ?? Math.max(target.w, 260), x = target.x + (target.w - width) / 2;
  if (side === "bottom") return <T x={x} y={target.y + target.h + gap} w={width} align="center" size={size} color={color} o={o} bold={bold}>{children}</T>;
  return (
    <div data-ui="layout" style={{ position: "absolute", left: x, top: Math.max(160, target.y - gap - 140), width, height: 140, display: "flex", alignItems: "flex-end", justifyContent: "center", textAlign: "center", opacity: o }}>
      <span data-ui="text" style={{ fontSize: size, lineHeight: 1.3, color, fontWeight: bold ? 700 : 400 }}>{children}</span>
    </div>
  );
};

/** Vertical flex stack so boxes and captions never overlap even when heights grow. */
export const Stack: React.FC<{ x?: number; y?: number; w?: number; gap?: number; align?: "stretch" | "start" | "center" | "end"; o?: number; children: React.ReactNode }> = ({ x, y, w, gap = 20, align = "stretch", o = 1, children }) => (
  <div data-ui="layout" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, opacity: o, flexShrink: 0, display: "flex", flexDirection: "column", gap, alignItems: align }}>{children}</div>
);
/** Horizontal flex row so side-by-side boxes never collide. */
export const Row: React.FC<{ x?: number; y?: number; w?: number; gap?: number; align?: "stretch" | "start" | "center" | "end"; justify?: "start" | "center" | "between" | "around"; o?: number; children: React.ReactNode }> = ({ x, y, w, gap = 24, align = "center", justify = "start", o = 1, children }) => (
  <div data-ui="layout" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, opacity: o, flexShrink: 0, display: "flex", flexDirection: "row", gap, alignItems: align, justifyContent: justify === "between" ? "space-between" : justify === "around" ? "space-around" : justify === "center" ? "center" : "flex-start" }}>{children}</div>
);

export const Card: React.FC<{ x?: number; y?: number; w: number; h?: number; o?: number; lit?: number; color?: string; size?: number; bold?: boolean; overlapOk?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, lit = 0, color = S.green, size = 34, bold, overlapOk, children }) => (
  <div data-ui="card" data-container={children === undefined ? "true" : undefined} data-overlap={overlapOk ? "ok" : undefined} style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, minHeight: h ? undefined : 76, flexShrink: 0, opacity: o, boxSizing: "border-box", borderRadius: 18, border: `4px solid ${S.ink}`, background: interpolateColors(lit, [0, 1], [S.card, color]),
    color: interpolateColors(lit, [0, 1], [S.ink, color === S.yellow ? DARK : S.onColor]), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: h ? "8px 16px" : "16px 20px", overflow: "hidden", fontSize: size, lineHeight: 1.3, fontWeight: bold ? 700 : 400 }}>{children}</div>
);

/** Flowchart decision diamond with top-left `(x, y, w, h)` so `connect()` attaches cleanly to its points. */
export const Diamond: React.FC<{ x?: number; y?: number; w?: number; h?: number; o?: number; color?: string; size?: number; bold?: boolean; children?: React.ReactNode }> = ({ x, y, w = 280, h = 180, o = 1, color = S.card, size = 30, bold = true, children }) => (
  <div data-ui="diamond" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, opacity: o, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", boxSizing: "border-box", padding: `0 ${Math.round(w * 0.22)}px`, fontSize: size, lineHeight: 1.25, fontWeight: bold ? 700 : 400, color: S.ink }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, overflow: "visible" }}><polygon points={`${w / 2},4 ${w - 4},${h / 2} ${w / 2},${h - 4} 4,${h / 2}`} fill={color} {...line} /></svg>
    <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
  </div>
);

/** Speech bubble that pops in as v goes from 0 to 1. Its tail is at the bottom left, or bottom right. */
export const Bubble: React.FC<{ x?: number; y?: number; w?: number; v?: number; right?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, w, v = 1, right, size = 36, children }) => (
  <div data-ui="bubble" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, flexShrink: 0, boxSizing: "border-box", padding: "18px 28px", borderRadius: right ? "30px 30px 6px 30px" : "30px 30px 30px 6px", fontSize: size, lineHeight: 1.3, background: S.card,
    border: `4px solid ${S.ink}`, opacity: v, transform: `scale(${0.8 + 0.2 * v})`, transformOrigin: right ? "bottom right" : "bottom left", whiteSpace: w ? undefined : "nowrap" }}>{children}</div>
);

type Hair = "long" | "bun" | "short";
/** The cast: mira, dev, lin... Add people here, and keep one person for one role in a video. */
const LOOK = {
  mira: { skin: "#c98a5e", hair: "#3b2326", top: S.red, cut: "long" }, dev: { skin: "#b87a4f", hair: "#221a1e", top: S.green, cut: "short" }, lin: { skin: "#dba478", hair: "#6b3f2a", top: S.yellow, cut: "bun" },
  theo: { skin: "#e6b993", hair: "#5a4636", top: S.blue, cut: "short" }, nora: { skin: "#ecc3a0", hair: "#8a4b2c", top: "#8d6a9f", cut: "long" },
  kai: { skin: "#a86b43", hair: "#2a2020", top: "#a9936f", cut: "short" }, ida: { skin: "#efc8a6", hair: "#a5672f", top: "#6f8f63", cut: "bun" }, max: { skin: "#d3a07a", hair: "#8d8780", top: "#40495c", cut: "short" },
  ana: { skin: "#c08457", hair: "#4a3a3c", top: "#8d6a9f", cut: "bun" }, leo: { skin: "#c58d63", hair: "#3a2c28", top: "#7d8fb0", cut: "short" }, zoe: { skin: "#b97d55", hair: "#2d2024", top: "#c98aa0", cut: "long" },
} satisfies Record<string, { skin: string; hair: string; top: string; cut: Hair }>;
export type PersonProps = { t: number; x: number; y: number; s?: number; o?: number; who: keyof typeof LOOK; flip?: boolean; prop?: "phone" | "cake" | "letter" | "laptop" | "none"; sad?: boolean };
/** (x, y) is the middle of the head; the body ends 262 * s lower (`onGround(s)`). They breathe a little and blink. */
export const Person: React.FC<PersonProps> = ({ t, x, y, s = 1, o = 1, who, flip, prop = "none", sad }) => {
  if (o <= 0) return null;
  const P = LOOK[who], seed = who.length * 1.7 + (who === "dev" ? 0.9 : 0), b = (t + seed) % 3.9, eye = b < 0.14 ? 0.12 : 1, nod = 2.5 * Math.sin((t + seed) * 1.6);
  const long = P.cut === "long", bun = P.cut === "bun", short = P.cut === "short";
  return (
    <g data-ui="prop" data-name={`person:${who}`} transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
      <g transform={`translate(0 ${nod})`}>
        {long && <path d="M-74 0 C-84 -92 84 -92 74 0 C78 50 98 92 84 128 C50 142 -50 142 -84 128 C-98 92 -78 50 -74 0Z" fill={P.hair} {...line} />}
        {bun && <><circle cx={0} cy={-78} r={32} fill={P.hair} {...line} /><path d="M-70 10 C-82 -90 82 -90 70 10Z" fill={P.hair} {...line} /></>}
      </g>
      <path d="M-20 44 V96 H20 V44Z" fill={P.skin} {...line} />
      <path d="M-112 262 C-116 150 -92 98 -30 88 Q0 116 30 88 C92 98 116 150 112 262Z" fill={P.top} {...line} />
      {short && <path d="M-30 90 L-8 126 L0 112 L8 126 L30 90" fill="none" stroke="#fffaf0" strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />}
      <g transform={`translate(0 ${nod})`}>
        <ellipse cx={0} cy={0} rx={60} ry={64} fill={P.skin} {...line} />
        {long && <path d="M-61 -4 C-60 -78 60 -78 61 -4 C44 -14 22 -30 12 -46 C-6 -22 -36 -8 -61 -4Z" fill={P.hair} {...line} />}
        {short && <path d="M-62 -10 C-74 -64 -40 -92 0 -86 C44 -96 74 -60 62 -10 C54 -30 46 -38 34 -40 C6 -34 -28 -34 -44 -42 C-54 -34 -58 -24 -62 -10Z" fill={P.hair} {...line} />}
        {bun && <path d="M-60 -6 C-54 -72 54 -72 60 -6 C40 -34 -40 -34 -60 -6Z" fill={P.hair} {...line} />}
        {[-20, 24].map((ex) => <ellipse key={ex} cx={ex} cy={6} rx={6} ry={6 * eye} fill={DARK} />)}
        <path d={sad ? "M-14 38 Q2 26 18 38" : "M-16 28 Q2 48 20 28"} fill="none" stroke={DARK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={-36} cy={24} r={10} fill="#e8604c" opacity={0.28} /><circle cx={40} cy={24} r={10} fill="#e8604c" opacity={0.28} />
        {who === "dev" && <g fill="none" stroke={DARK} strokeWidth={4}><circle cx={-20} cy={6} r={17} /><circle cx={24} cy={6} r={17} /><path d="M-3 6 H7" /></g>}
        {(who === "theo" || who === "max") && <path d="M-16 24 Q2 12 20 24" fill="none" stroke={P.hair} strokeWidth={9} strokeLinecap="round" />}
      </g>
      {prop !== "none" && <>
        <path d="M78 150 Q128 214 132 142" fill="none" {...line} strokeWidth={40} /><path d="M78 150 Q128 214 132 142" fill="none" stroke={P.top} strokeWidth={30} strokeLinecap="round" />
        <circle cx={132} cy={132} r={18} fill={P.skin} {...line} />
        {prop === "phone" && <g transform="translate(140 98) rotate(12)"><rect x={-20} y={-40} width={40} height={74} rx={9} fill="#2b2433" {...line} /><rect x={-13} y={-31} width={26} height={54} rx={3} fill={S.yellow} /></g>}
        {prop === "cake" && <Cake x={140} y={92} />}
        {prop === "letter" && <Letter x={146} y={98} />}
        {prop === "laptop" && <g transform="translate(204 206) scale(0.62)"><rect x={-92} y={-118} width={184} height={122} rx={12} fill={S.blue} {...line} /><rect x={-78} y={-104} width={156} height={94} rx={5} fill="#dff3ee" /><path d="M-92 6 H92 L122 36 H-122Z" fill="#8a98b0" {...line} /></g>}
      </>}
    </g>
  );
};
export const Cake: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g data-ui="prop" data-name="cake" transform={`translate(${x} ${y}) scale(${s})`}><path d="M-44 28 H44 V-8 H-44Z" fill="#fff3df" {...line} /><path d="M-44 -8 H44 V6 Q33 18 22 6 Q11 18 0 6 Q-11 18 -22 6 Q-33 18 -44 6Z" fill={S.red} {...line} /><path d="M0 -10 V-32" stroke={S.yellow} strokeWidth={7} strokeLinecap="round" /></g>
);
export const Letter: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  o <= 0 ? null : <g data-ui="prop" data-name="letter" transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><rect x={-46} y={-30} width={92} height={60} rx={5} fill={S.card} {...line} /><path d="M-46 -26 L0 8 L46 -26" fill="none" {...line} /></g>
);
export const Laptop: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  o <= 0 ? null : <g data-ui="prop" data-name="laptop" transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><rect x={-92} y={-118} width={184} height={122} rx={12} fill={S.blue} {...line} /><rect x={-78} y={-104} width={156} height={94} rx={5} fill="#dff3ee" /><path d="M-92 6 H92 L122 36 H-122Z" fill="#8a98b0" {...line} /></g>
);
/** The law, as a small court house. (x, y) is the middle of its base; it is 190 * s high. */
export const Court: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  o <= 0 ? null : <g data-ui="prop" data-name="court" transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-120 -112 L0 -188 L120 -112Z" fill={S.pale} {...line} /><rect x={-104} y={-112} width={208} height={88} fill={S.card} {...line} />
    {[-78, -26, 26, 78].map((c) => <rect key={c} x={c - 12} y={-112} width={24} height={88} fill={S.pale} {...line} />)}<rect x={-126} y={-24} width={252} height={24} fill={S.green} {...line} /></g>
);

type DrawProps = { d: string; v?: number; color?: string; width?: number; o?: number; "data-ui"?: string; "data-from"?: string; "data-to"?: string; "data-width"?: number };
/** Line that draws itself as v goes from 0 to 1. */
export const Draw: React.FC<DrawProps> = ({ d, v = 1, color = S.yellow, width = 8, o = 1, ...rest }) =>
  v <= 0 || o <= 0 ? null : <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeDasharray={1} strokeDashoffset={1 - v} strokeLinecap="round" strokeLinejoin="round" opacity={o} {...rest} />;

export type Fact = { at: number; head: string; text?: string; why?: string; color?: string };
/** Facts to copy down (the script's WRITE lines). Each keeps its place on the page from the start, so nothing jumps. */
export const Facts: React.FC<{ t: number; x?: number; y?: number; w?: number; facts: Fact[] }> = ({ t, x = 1150, y = 176, w = 690, facts }) => {
  const tight = facts.length >= 4;
  return (
    <div data-ui="facts" style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", gap: tight ? 12 : 18 }}>
      {facts.map((f, i) => {
        const v = ramp(t, f.at, f.at + 0.5);
        return (
          <div key={i} data-ui="fact-card" style={{ boxSizing: "border-box", padding: tight ? "12px 20px 14px" : "16px 26px 18px", background: S.card, borderRadius: 16, border: `4px solid ${S.ink}`, opacity: v, transform: `translateY(${18 * (1 - v)}px)` }}>
            <div style={{ fontSize: tight ? 27 : 30, fontWeight: 700, color: f.color ?? S.ink }}>{f.head}</div>
            {f.text && <div style={{ fontSize: tight ? 25 : 28, lineHeight: 1.28, marginTop: 4 }}>{f.text}</div>}
            {f.why && <div style={{ fontSize: tight ? 23 : 26, lineHeight: 1.26, marginTop: 5, color: S.dim }}>{f.why}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** The current time in seconds, for things that move by themselves. */
export const Now = React.createContext(0);
export const Who: React.FC<Omit<PersonProps, "t">> = (p) => <Person t={React.useContext(Now)} s={0.9} {...p} />;
export const Ground: React.FC<{ y?: number; x?: number; to?: number }> = ({ y = 900, x = 110, to = 1080 }) => <path data-ui="decor" d={`M${x} ${y} H${to}`} {...line} strokeWidth={4} />;
export const Cross: React.FC<{ x: number; y: number; v?: number; r?: number }> = ({ x, y, v = 1, r = 40 }) => <Draw data-ui="mark" d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`} v={v} color={S.red} width={13} />;
export const Tick: React.FC<{ x: number; y: number; v?: number; r?: number }> = ({ x, y, v = 1, r = 36 }) => <Draw data-ui="mark" d={`M${x - r} ${y} L${x - r * 0.25} ${y + r * 0.7} L${x + r} ${y - r * 0.8}`} v={v} color={S.green} width={13} />;

/** Straight arrow that draws itself. Tip is inset by half-stroke so it never pokes past `to`. */
export const Arrow: React.FC<{ from: [number, number]; to: [number, number]; v?: number; color?: string; width?: number; pad?: number | [number, number] }> = ({ from: [a, b], to: [x, y], v = 1, color = S.yellow, width = 10, pad = 0 }) => {
  const dx = x - a, dy = y - b, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const [p0, p1] = Array.isArray(pad) ? pad : [pad, pad];
  const cap = Math.min(width * 0.55, Math.max(0, L - p0 - p1 - 24) * 0.25);
  const sx = a + ux * p0, sy = b + uy * p0, ex = x - ux * (p1 + cap), ey = y - uy * (p1 + cap);
  const span = Math.hypot(ex - sx, ey - sy);
  if (span < 8 || v <= 0) return null;
  const g = Math.atan2(ey - sy, ex - sx), head = Math.min(30, span * 0.45);
  const h = (d: number) => `${(ex - head * Math.cos(g + d)).toFixed(1)} ${(ey - head * Math.sin(g + d)).toFixed(1)}`;
  return <Draw d={`M${sx.toFixed(1)} ${sy.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} M${h(0.6)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${h(-0.6)}`} v={v} color={color} width={width} data-ui="arrow" data-from={`${(a + ux * p0).toFixed(1)},${(b + uy * p0).toFixed(1)}`} data-to={`${(x - ux * p1).toFixed(1)},${(y - uy * p1).toFixed(1)}`} data-width={width} />;
};

/** Connect two boxes (or points) cleanly outside their edges. Use inside `<Svg>` or `<Overlay>`. */
export const Connect: React.FC<{ from: Box | [number, number]; fromSide?: Side; to: Box | [number, number]; toSide?: Side; pad?: number; fromPad?: number; toPad?: number; fromAt?: number; toAt?: number; v?: number; color?: string; width?: number }> = ({ from, fromSide, to, toSide, pad, fromPad, toPad, fromAt, toAt, v = 1, color = S.yellow, width = 10 }) => {
  const c = connect(from, fromSide ?? null, to, toSide ?? null, { pad, fromPad, toPad, fromAt, toAt });
  return <Arrow from={c.from} to={c.to} v={v} color={color} width={width} />;
};
/** Inline arrow for <Row> or <Stack> so connectors sit in flex flow and never overlap adjacent cards. */
export const FlowArrow: React.FC<{ dir?: Side | "up" | "down"; length?: number; v?: number; color?: string; width?: number }> = ({ dir = "right", length = 72, v = 1, color = S.yellow, width = 10 }) => {
  const d = dir === "up" ? "top" : dir === "down" ? "bottom" : dir;
  const horiz = d === "right" || d === "left", w = horiz ? length : 48, h = horiz ? 48 : length, p = 6;
  const from: [number, number] = d === "right" ? [p, h / 2] : d === "left" ? [w - p, h / 2] : d === "bottom" ? [w / 2, p] : [w / 2, h - p];
  const to: [number, number] = d === "right" ? [w - p, h / 2] : d === "left" ? [p, h / 2] : d === "bottom" ? [w / 2, h - p] : [w / 2, p];
  return (
    <div data-ui="layout" style={{ width: w, height: h, flexShrink: 0, opacity: v > 0 ? 1 : 0 }}>
      <svg width={w} height={h} style={{ overflow: "visible" }}><Arrow from={from} to={to} v={v} color={color} width={width} /></svg>
    </div>
  );
};
/** Places an SVG prop inside a <Row> or <Stack>. Pass `bounds.*(0, 0, s)` as `area` for automatic sizing. */
export const SvgBox: React.FC<{ area?: Box; w?: number; h?: number; ox?: number; oy?: number; o?: number; children: React.ReactNode }> = ({ area, w, h, ox, oy, o = 1, children }) => {
  const bw = w ?? Math.ceil(area?.w ?? 160), bh = h ?? Math.ceil(area?.h ?? 160);
  const tx = ox ?? (area ? -area.x : bw / 2), ty = oy ?? (area ? -area.y : bh / 2);
  return (
    <div data-ui="layout" style={{ width: bw, height: bh, flexShrink: 0, opacity: o }}>
      <svg width={bw} height={bh} style={{ overflow: "visible" }}><g transform={`translate(${tx} ${ty})`}>{children}</g></svg>
    </div>
  );
};

type At = { x: number; y: number; s?: number; o?: number; name?: string; overlapOk?: boolean };
const At: React.FC<At & { children: React.ReactNode }> = ({ x, y, s = 1, o = 1, name, overlapOk, children }) => (o <= 0 ? null : <g data-ui="prop" data-name={name} data-overlap={overlapOk ? "ok" : undefined} transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>{children}</g>);
/** Sheet of paper with lines; `seal` adds a signature and a stamp. (x, y) is its middle, 200 x 260. */
export const Paper: React.FC<At & { seal?: number; tint?: string }> = ({ seal = 0, tint = S.card, ...p }) => (
  <At name="paper" {...p}><rect x={-100} y={-130} width={200} height={260} rx={8} fill={tint} {...line} /><path d="M-70 -90 H40 M-70 -54 H70 M-70 -22 H70 M-70 10 H50" stroke={S.dim} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
    {seal > 0 && <g opacity={seal}><path d="M-72 82 C-56 48 -44 104 -30 74 C-20 56 -10 96 6 76" fill="none" stroke={S.blue} strokeWidth={6} strokeLinecap="round" /><circle cx={56} cy={78} r={26} fill={S.red} {...line} /></g>}</At>);
export const Money: React.FC<At> = (p) => <At name="money" {...p}>{[16, 0].map((d) => <rect key={d} x={-80 + d} y={-42 - d} width={160} height={84} rx={8} fill="#b9d8c2" {...line} />)}<circle r={24} fill={S.card} {...line} /><path d="M-9 -10 H9 M-9 -2 H9 M-4 -10 C10 -10 8 2 -6 4 L7 14" stroke={S.ink} strokeWidth={4} fill="none" strokeLinecap="round" /></At>;
export const Bus: React.FC<At & { open?: number }> = ({ open = 1, ...p }) => <At name="bus" {...p}><rect x={-200} y={-140} width={400} height={240} rx={30} fill={S.red} {...line} />{[-172, -82, 8].map((x) => <rect key={x} x={x} y={-108} width={74} height={84} rx={8} fill="#dff3ee" {...line} />)}
  <rect x={104} y={-108} width={74} height={200} rx={6} fill={DARK} {...line} /><rect x={104} y={-108} width={74 - 56 * open} height={200} rx={6} fill="#dff3ee" {...line} />{[-120, 40].map((x) => <circle key={x} cx={x} cy={104} r={38} fill={S.blue} {...line} strokeWidth={7} />)}</At>;
export const Drum: React.FC<At> = (p) => <At name="drum" {...p}><path d="M-80 -30 V60 A80 26 0 0 0 80 60 V-30" fill={S.red} {...line} /><ellipse cx={0} cy={-30} rx={80} ry={26} fill={S.card} {...line} /><path d="M-60 -92 L10 -34 M74 -96 L20 -36" {...line} strokeWidth={9} /></At>;
/** Lost-and-found poster, 220 x 280. */
export const Poster: React.FC<At> = (p) => <At name="poster" {...p}><rect x={-110} y={-140} width={220} height={280} rx={6} fill="#ffe9b8" {...line} /><circle cx={0} cy={-122} r={7} fill={S.red} /></At>;
export const Jacket: React.FC<At> = (p) => <At name="jacket" {...p}><path d="M-40 -90 L-92 -56 L-112 40 L-76 50 L-66 0 V110 H66 V0 L76 50 L112 40 L92 -56 L40 -90 L0 -56Z" fill={S.blue} {...line} /><path d="M0 -56 V110" {...line} strokeWidth={4} /></At>;
export const Candle: React.FC<At & { lit?: number }> = ({ lit = 1, ...p }) => <At name="candle" {...p}><rect x={-34} y={-20} width={68} height={170} rx={8} fill={S.card} {...line} /><path d="M0 -20 V-44" {...line} /><path d="M0 -130 C34 -92 30 -50 0 -48 C-30 -50 -34 -92 0 -130Z" fill={S.yellow} {...line} opacity={lit} /><path d="M0 -60 C-22 -90 22 -110 0 -140" fill="none" stroke={S.dim} strokeWidth={6} strokeLinecap="round" opacity={(1 - lit) * 0.7} /></At>;
/** Key; `odd` changes its shape so that it no longer fits. */
export const Key: React.FC<At & { odd?: boolean; color?: string }> = ({ odd, color = S.yellow, ...p }) => <At name="key" {...p}><path d={odd ? "M-30 -14 H150 V40 H124 V14 H96 V52 H70 V14 H-30Z" : "M-30 -14 H150 V40 H124 V14 H96 V34 H70 V14 H-30Z"} fill={color} {...line} /><circle cx={-70} cy={0} r={50} fill={color} {...line} /><circle cx={-78} cy={0} r={17} fill={S.bg} {...line} /></At>;
export const Lock: React.FC<At & { open?: number }> = ({ open = 0, ...p }) => <At name="lock" {...p}><path d={`M-52 -30 V-80 A52 52 0 0 1 52 -80 V-30`} fill="none" {...line} strokeWidth={20} transform={`translate(0 ${-34 * open})`} /><rect x={-86} y={-34} width={172} height={140} rx={16} fill={S.yellow} {...line} /><circle cx={0} cy={24} r={15} fill={DARK} /><path d="M0 24 V60" stroke={S.ink} strokeWidth={12} strokeLinecap="round" /></At>;
export const Parcel: React.FC<At> = (p) => <At name="parcel" {...p}><rect x={-70} y={-50} width={140} height={100} rx={6} fill="#cfa06c" {...line} /><path d="M-14 -50 V50 M14 -50 V50" {...line} strokeWidth={3} /></At>;
export const PostBox: React.FC<At> = (p) => <At name="postbox" {...p}><rect x={-14} y={60} width={28} height={110} fill={DARK} /><path d="M-70 70 V-40 A70 60 0 0 1 70 -40 V70Z" fill={S.red} {...line} /><rect x={-42} y={-32} width={84} height={16} rx={6} fill={DARK} /></At>;
export const Clock: React.FC<At & { turn?: number }> = ({ turn = 0, ...p }) => <At name="clock" {...p}><circle r={70} fill={S.card} {...line} /><path d="M0 0 V-46" {...line} strokeWidth={7} transform={`rotate(${turn * 360})`} /><path d="M0 0 H30" {...line} strokeWidth={7} transform={`rotate(${turn * 30})`} /></At>;
/** Scales. tilt: -1 left side down, 0 level, 1 right side down. Pans hang at x -190 and 190; children go on them. */
export const Scales: React.FC<At & { tilt?: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ tilt = 0, left, right, ...p }) => {
  const dy = 60 * tilt;
  return <At name="scales" {...p}><path d="M0 -190 V190 M-90 190 H90" {...line} strokeWidth={14} /><path d={`M-190 ${-150 - dy} L190 ${-150 + dy}`} {...line} strokeWidth={12} /><circle cx={0} cy={-150} r={16} fill={S.yellow} {...line} />
    {[[-190, -dy, left], [190, dy, right]].map(([x, d, kid]) => <g key={x as number} transform={`translate(${x} ${d})`}><path d="M0 -150 L-90 60 M0 -150 L90 60" {...line} strokeWidth={4} /><path d="M-110 60 H110 C100 104 -100 104 -110 60Z" fill={S.yellow} {...line} /><g transform="translate(0 40)">{kid as React.ReactNode}</g></g>)}</At>;
};
export const Gate: React.FC<At & { paint?: number }> = ({ paint = 1, ...p }) => <At name="gate" {...p}>{[-120, -72, -24, 24, 72, 120].map((x, i) => <path key={x} d={`M${x - 18} 120 V-70 L${x} -100 L${x + 18} -70 V120Z`} fill={paint * 6 > i + 0.5 ? "#7fb8d8" : "#d9c7a8"} {...line} />)}<path d="M-150 -30 H150 M-150 70 H150" {...line} strokeWidth={12} /></At>;
export const Purse: React.FC<At> = (p) => <At name="purse" {...p}><path d="M-70 -20 H70 L84 60 H-84Z" fill="#a8577a" {...line} /><path d="M-36 -20 C-36 -80 36 -80 36 -20" fill="none" {...line} strokeWidth={8} /><circle cx={0} cy={0} r={10} fill={S.yellow} {...line} /></At>;
export const Gift: React.FC<At> = (p) => <At name="gift" {...p}><rect x={-80} y={-40} width={160} height={120} rx={6} fill={S.red} {...line} /><rect x={-92} y={-66} width={184} height={36} rx={6} fill={S.red} {...line} /><path d="M0 -66 V80" stroke={S.yellow} strokeWidth={20} /><path d="M0 -66 C-60 -130 -70 -60 0 -66 C60 -130 70 -60 0 -66Z" fill={S.yellow} {...line} /></At>;
export const Car: React.FC<At> = (p) => <At name="car" {...p}><path d="M-190 40 V-10 L-130 -24 L-84 -88 H60 L116 -24 L186 -8 V40Z" fill="#7fb8d8" {...line} /><path d="M-70 -72 H-10 V-26 H-104Z M8 -72 H52 L90 -26 H8Z" fill="#dff3ee" {...line} strokeWidth={4} />{[-104, 104].map((x) => <circle key={x} cx={x} cy={42} r={36} fill={DARK} stroke={S.dim} strokeWidth={8} />)}</At>;
export const Flame: React.FC<At> = (p) => <At name="flame" {...p}><path d="M0 -120 C20 -70 76 -50 62 20 C54 62 -54 62 -62 20 C-70 -20 -34 -30 -30 -66 C-14 -50 -6 -80 0 -120Z" fill={S.red} {...line} /><path d="M4 -40 C12 -16 36 -4 26 28 C18 50 -20 50 -26 26 C-28 4 -4 -8 4 -40Z" fill={S.yellow} /></At>;
export const Battery: React.FC<At & { full?: number }> = ({ full = 0, ...p }) => <At name="battery" {...p}><rect x={-70} y={-34} width={140} height={68} rx={10} fill={S.card} {...line} /><rect x={72} y={-14} width={14} height={28} rx={4} fill={DARK} /><rect x={-58} y={-22} width={12 + 104 * full} height={44} rx={5} fill={full > 0.5 ? S.green : S.red} /></At>;
export const DoorWay: React.FC<At & { open?: number; color?: string }> = ({ open = 0, color = S.yellow, ...p }) => <At name="door" {...p}><rect x={-90} y={-160} width={180} height={320} fill={DARK} {...line} /><path d={`M-90 -160 L${90 - 110 * open} ${-160 + 26 * open} V${160 + 26 * open} L-90 160Z`} fill={color} {...line} /><circle cx={64 - 104 * open} cy={8 + 14 * open} r={9} fill={DARK} /></At>;
export const Moon: React.FC<At> = (p) => <At name="moon" {...p}><circle r={110} fill="#f3e3a6" {...line} /><circle cx={-34} cy={-30} r={22} fill="#e2cd84" /><circle cx={40} cy={16} r={30} fill="#e2cd84" /><circle cx={-24} cy={50} r={14} fill="#e2cd84" /></At>;
export const Sun: React.FC<At> = (p) => <At name="sun" {...p}>{[...Array(8)].map((_, i) => <path key={i} d="M0 -62 V-82" stroke={S.yellow} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}<circle r={44} fill={S.yellow} {...line} /></At>;
export const Cloud: React.FC<At> = (p) => <At name="cloud" {...p}><path d="M-70 34 C-116 34 -112 -20 -68 -20 C-60 -70 18 -74 30 -30 C80 -40 100 34 52 34Z" fill="#c9cfda" {...line} /></At>;
export const Glass: React.FC<At & { tint?: string; full?: number }> = ({ tint = "#cfe9f2", ...p }) => <At name="glass" {...p}><path d="M-94 -76 L-74 150 H74 L94 -76Z" fill={tint} /><path d="M-104 -150 L-74 150 H74 L104 -150" fill="none" {...line} strokeWidth={7} /></At>;
export const Pill: React.FC<At> = (p) => <At name="pill" {...p}><rect x={-46} y={-60} width={92} height={120} rx={12} fill={S.card} {...line} /><rect x={-52} y={-84} width={104} height={28} rx={8} fill={S.red} {...line} /><path d="M0 -24 V32 M-28 4 H28" stroke={S.red} strokeWidth={14} strokeLinecap="round" /></At>;
export const Bowl: React.FC<At> = (p) => <At name="bowl" {...p}><path d="M-70 -10 C-50 -60 50 -60 70 -10" fill="#f6e7c8" {...line} /><path d="M-90 -10 H90 C80 70 -80 70 -90 -10Z" fill={S.blue} {...line} /></At>;
export const Bat: React.FC<At> = (p) => <At name="bat" {...p}><g transform="rotate(32)"><rect x={-26} y={-60} width={52} height={170} rx={16} fill="#dcb67c" {...line} /><rect x={-9} y={-130} width={18} height={74} rx={6} fill={DARK} /></g><circle cx={76} cy={86} r={26} fill={S.red} {...line} /></At>;
export const Chair: React.FC<At> = (p) => <At name="chair" {...p}><path d="M-34 -80 V60 M-34 0 H36 V60" fill="none" {...line} strokeWidth={13} stroke="#9a6a3f" /></At>;
export const Mic: React.FC<At> = (p) => <At name="mic" {...p}><path d="M0 0 V170 M-46 170 H46" {...line} strokeWidth={10} /><rect x={-26} y={-76} width={52} height={90} rx={26} fill={S.dim} {...line} /></At>;
export const Hourglass: React.FC<At & { gone?: number }> = ({ gone = 0.5, ...p }) => <At name="hourglass" {...p}><path d="M-60 -110 H60 C60 -40 14 -20 14 0 C14 20 60 40 60 110 H-60 C-60 40 -14 20 -14 0 C-14 -20 -60 -40 -60 -110Z" fill="#dff3ee" {...line} /><path d={`M${-40 + 26 * gone} ${-60 + 40 * gone} H${40 - 26 * gone} L0 -4Z`} fill={S.yellow} /><path d={`M-52 104 H52 L0 ${100 - 64 * gone}Z`} fill={S.yellow} /><path d="M-76 -112 H76 M-76 112 H76" {...line} strokeWidth={12} /></At>;
export const TrainTicket: React.FC<At & { child?: boolean }> = ({ child, ...p }) => <At name="ticket" {...p}><rect x={-160} y={-80} width={320} height={160} rx={child ? 26 : 12} fill={child ? "#fff" : "#cfe6d6"} {...line} strokeDasharray={child ? "26 9" : undefined} stroke={child ? S.red : S.ink} />
  {child ? <path d="M-110 30 H20 V-30 H-40 V0 H-110Z M-90 40 a14 14 0 1 0 1 0 M0 40 a14 14 0 1 0 1 0" fill="none" stroke={S.blue} strokeWidth={8} strokeLinecap="round" /> : <><path d="M80 -80 V80" stroke={S.ink} strokeWidth={4} strokeDasharray="10 10" /><path d="M-130 -34 H40 M-130 0 H20 M-130 34 H50" stroke={S.dim} strokeWidth={8} strokeLinecap="round" /></>}</At>;

/** Server rack icon centered at (x, y), 180 x 210 * s. `status` sets bay LED color. */
export const Server: React.FC<At & { status?: "ok" | "err" | "warn"; tint?: string }> = ({ status = "ok", tint = S.blue, ...p }) => {
  const led = status === "err" ? S.red : status === "warn" ? S.yellow : S.green;
  return (
    <At name="server" {...p}>
      <rect x={-90} y={-105} width={180} height={210} rx={14} fill={tint} {...line} />
      {[-65, -10, 45].map((by, i) => (
        <g key={i} transform={`translate(0 ${by})`}>
          <rect x={-72} y={-22} width={144} height={44} rx={8} fill={S.card} {...line} strokeWidth={4} />
          <circle cx={-48} cy={0} r={8} fill={led} />
          <path d="M-24 -6 H54 M-24 8 H36" stroke={S.dim} strokeWidth={5} strokeLinecap="round" />
        </g>
      ))}
    </At>
  );
};
/** Database cylinder centered at (x, y), 172 x 188 * s. */
export const DbCylinder: React.FC<At & { tint?: string }> = ({ tint = S.blue, ...p }) => (
  <At name="db" {...p}>
    <path d="M-86 -66 V66 A86 28 0 0 0 86 66 V-66" fill={tint} {...line} />
    <ellipse cx={0} cy={-66} rx={86} ry={28} fill={S.pale} {...line} />
    <path d="M-86 -20 A86 28 0 0 0 86 -20 M-86 24 A86 28 0 0 0 86 24" fill="none" stroke={S.ink} strokeWidth={4} opacity={0.65} />
  </At>
);
/** Rounded HTTP/data packet icon centered at (x, y), 116 x 64 * s. */
export const Packet: React.FC<At & { color?: string; label?: string }> = ({ color = S.yellow, label, ...p }) => (
  <At name="packet" {...p}>
    <rect x={-58} y={-32} width={116} height={64} rx={12} fill={color} {...line} strokeWidth={4} />
    {label && <text x={0} y={10} textAnchor="middle" fontSize={26} fontWeight={700} fill={color === S.yellow ? DARK : S.onColor}>{label}</text>}
  </At>
);
/** Ribbed shipping container centered at (x, y), 240 x 140 * s. */
export const ContainerBox: React.FC<At & { color?: string; label?: string }> = ({ color = S.blue, label, ...p }) => (
  <At name="container" {...p}>
    <rect x={-120} y={-70} width={240} height={140} rx={10} fill={color} {...line} />
    {[-84, -42, 0, 42, 84].map((rx) => <path key={rx} d={`M${rx} -54 V54`} stroke={S.ink} strokeWidth={4} opacity={0.45} />)}
    {label && <><rect x={-100} y={-22} width={200} height={44} rx={8} fill={S.card} {...line} strokeWidth={3} /><text x={0} y={9} textAnchor="middle" fontSize={22} fontWeight={700} fill={S.ink}>{label}</text></>}
  </At>
);

/** Robot / runtime engine icon centered at (x, y), ~172 x 240 * s. */
export const EngineBot: React.FC<At & { color?: string; label?: string }> = ({ color = S.blue, label, ...p }) => (
  <At name="bot" {...p}>
    <path d="M0 -84 V-108" {...line} /><circle cx={0} cy={-116} r={9} fill={S.yellow} {...line} strokeWidth={4} />
    <rect x={-46} y={-84} width={92} height={62} rx={14} fill={color} {...line} />
    <circle cx={-18} cy={-54} r={7} fill={S.card} /><circle cx={18} cy={-54} r={7} fill={S.card} />
    <rect x={-56} y={-14} width={112} height={92} rx={14} fill={S.pale} {...line} />
    <rect x={-34} y={8} width={68} height={36} rx={6} fill={S.card} {...line} strokeWidth={3} />
    <path d="M-24 80 V112 M24 80 V112 M-58 14 H-84 M58 14 H84" {...line} strokeWidth={9} />
    {label && <><rect x={-86} y={-152} width={172} height={36} rx={8} fill={S.card} {...line} strokeWidth={3} /><text x={0} y={-127} textAnchor="middle" fontSize={20} fontWeight={700} fill={S.ink}>{label}</text></>}
  </At>
);

export type CodeLine = { text: string; color?: string; o?: number; active?: boolean; dim?: boolean };
/** Terminal window with header dots and monospace command lines. Omit `h` to auto-size tightly to its lines. */
export const Terminal: React.FC<{ x?: number; y?: number; w: number; h?: number; o?: number; title?: string; fontSize?: number; lines: CodeLine[] }> = ({ x, y, w, h, o = 1, title = "terminal", fontSize = 24, lines }) => (
  <div data-ui="terminal" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, flexShrink: 0, opacity: o, boxSizing: "border-box", borderRadius: 16, border: `4px solid ${S.ink}`, background: "#111622", overflow: "hidden", display: "flex", flexDirection: "column" }}>
    <div style={{ height: 44, flexShrink: 0, background: S.pale, borderBottom: `3px solid ${S.ink}`, display: "flex", alignItems: "center", gap: 10, padding: "0 18px" }}>
      {[S.red, S.yellow, S.green].map((c, i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
      <span style={{ marginLeft: 10, fontSize: 22, fontWeight: 700, color: S.ink }}>{title}</span>
    </div>
    <div style={{ padding: "14px 18px", fontFamily: "monospace", fontSize, lineHeight: 1.42, color: "#f2ead9", display: "flex", flexDirection: "column", gap: 5 }}>
      {lines.map((l, i) => <div key={i} style={{ opacity: (l.o ?? 1) * (l.dim ? 0.42 : 1), color: l.color ?? "#f2ead9", whiteSpace: "pre", padding: l.active ? "2px 8px" : undefined, marginLeft: l.active ? -8 : undefined, borderRadius: l.active ? 6 : undefined, borderLeft: l.active ? `4px solid ${S.yellow}` : undefined, background: l.active ? "rgba(240, 169, 59, 0.16)" : undefined, fontWeight: l.active ? 700 : undefined }}>{l.text}</div>)}
    </div>
  </div>
);
/** Framed code or JSON snippet box with an optional accent strip. Omit `h` to auto-size tightly to its lines. */
export const CodeBox: React.FC<{ x?: number; y?: number; w: number; h?: number; o?: number; title?: string; accent?: string; fontSize?: number; lines: CodeLine[] }> = ({ x, y, w, h, o = 1, title, accent = S.blue, fontSize = 23, lines }) => (
  <div data-ui="code" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, flexShrink: 0, opacity: o, boxSizing: "border-box", borderRadius: 16, border: `4px solid ${S.ink}`, background: S.card, overflow: "hidden", display: "flex", flexDirection: "column" }}>
    {title && <div style={{ padding: "10px 18px", borderBottom: `3px solid ${S.ink}`, background: accent, color: accent === S.yellow ? DARK : S.onColor, fontSize: 24, fontWeight: 700 }}>{title}</div>}
    <div style={{ padding: "14px 18px", fontFamily: "monospace", fontSize, lineHeight: 1.42, color: S.ink, display: "flex", flexDirection: "column", gap: 4 }}>
      {lines.map((l, i) => <div key={i} style={{ opacity: (l.o ?? 1) * (l.dim ? 0.42 : 1), color: l.color ?? S.ink, whiteSpace: "pre", padding: l.active ? "2px 8px" : undefined, marginLeft: l.active ? -8 : undefined, borderRadius: l.active ? 6 : undefined, borderLeft: l.active ? `4px solid ${S.yellow}` : undefined, background: l.active ? S.glow : undefined, fontWeight: l.active ? 700 : undefined }}>{l.text}</div>)}
    </div>
  </div>
);
/** Horizontal meter/gauge bar for CPU %, latency, or memory cap. */
export const MeterBar: React.FC<{ x?: number; y?: number; w: number; h?: number; label: string; value: number; readout?: string; color?: string; o?: number }> = ({ x, y, w, h = 44, label, value, readout, color = S.green, o = 1 }) => (
  <div data-ui="meter" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, flexShrink: 0, opacity: o }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 700, marginBottom: 8 }}><span>{label}</span><span>{readout ?? `${Math.round(value * 100)}%`}</span></div>
    <div style={{ width: w, height: h, borderRadius: 12, border: `4px solid ${S.ink}`, background: S.card, overflow: "hidden", boxSizing: "border-box" }}>
      <div style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: "100%", background: color }} />
    </div>
  </div>
);
/** Crisp synthesis takeaway bar placed near the bottom (`y=875`, clear of subtitles) so diagrams keep the full canvas. */
export const Banner: React.FC<{ x?: number; y?: number; w?: number; o?: number; lead?: string; color?: string; children: React.ReactNode }> = ({ x = 110, y = 870, w = 1700, o = 1, lead = "Key idea:", color = S.yellowInk, children }) => (
  <div data-ui="card" style={{ position: "absolute", left: x, top: y, width: w, opacity: o, boxSizing: "border-box", padding: "12px 24px", borderRadius: 14, border: `3px solid ${S.ink}`, background: S.card, fontSize: 26, lineHeight: 1.3, textAlign: "center", overflow: "hidden" }}>
    {lead && <span style={{ fontWeight: 700, color, marginRight: 10 }}>{lead}</span>}<span>{children}</span>
  </div>
);
export type TokenItem = { label: string; sub?: string; color?: string; active?: number; bad?: boolean; o?: number };
/** Row of token/byte chips with optional IDs or weights underneath. */
export const TokenRow: React.FC<{ x?: number; y?: number; gap?: number; size?: number; o?: number; items: TokenItem[] }> = ({ x, y, gap = 10, size = 26, o = 1, items }) => (
  <div data-ui="layout" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, opacity: o, flexShrink: 0, display: "flex", flexDirection: "row", flexWrap: "wrap", gap, alignItems: "flex-start" }}>
    {items.map((it, i) => {
      const border = it.bad ? S.red : (it.active ?? 0) > 0.5 ? S.yellow : S.ink;
      const bg = it.color ?? ((it.active ?? 0) > 0.5 ? S.glow : S.card);
      return (
        <div key={i} data-ui="card" style={{ opacity: it.o ?? 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
          <div style={{ padding: "8px 14px", borderRadius: 10, border: `3px solid ${border}`, background: bg, fontSize: size, fontWeight: 700, fontFamily: "monospace", color: S.ink, whiteSpace: "nowrap" }}>{it.label}</div>
          {it.sub && <div style={{ fontSize: Math.max(18, size - 7), color: it.bad ? S.redInk : S.yellowInk, fontWeight: 700, fontFamily: "monospace", whiteSpace: "nowrap" }}>{it.sub}</div>}
        </div>
      );
    })}
  </div>
);
/** Memory blocks, KV cache, or shard grid with active/dim states. */
export const BlockGrid: React.FC<{ x?: number; y?: number; cols: number; cells: { label?: string; color?: string; dim?: boolean; active?: boolean }[]; cellW?: number; cellH?: number; gap?: number; title?: string; w?: number; o?: number }> = ({ x, y, cols, cells, cellW = 46, cellH = 38, gap = 6, title, w, o = 1 }) => {
  const boxW = w ?? cols * cellW + Math.max(0, cols - 1) * gap + 36;
  return (
    <div data-ui="card" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: boxW, opacity: o, flexShrink: 0, boxSizing: "border-box", padding: "12px 16px", borderRadius: 14, border: `3px solid ${S.ink}`, background: S.card, overflow: "hidden" }}>
      {title && <div style={{ fontSize: 22, fontWeight: 700, color: S.dim, marginBottom: 10 }}>{title}</div>}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${cellW}px)`, gap }}>
        {cells.map((c, i) => (
          <div key={i} style={{ width: cellW, height: cellH, borderRadius: 7, border: `2px solid ${c.active ? S.yellow : S.ink}`, background: c.color ?? S.pale, opacity: c.dim ? 0.3 : 1, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, fontFamily: "monospace", color: S.ink }}>{c.label}</div>
        ))}
      </div>
    </div>
  );
};
/** Side-by-side comparison or taxonomy column card, with `active`, `dim`, and `mystery` (`?`) states. */
export const ColumnCard: React.FC<{ x?: number; y?: number; w: number; h?: number; title: string; badge?: string; active?: boolean; dim?: boolean; mystery?: boolean; color?: string; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, title, badge, active, dim, mystery, color = S.yellow, o = 1, children }) => (
  <div data-ui="card" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, minHeight: h ? undefined : 220, flexShrink: 0, opacity: (dim ? 0.55 : 1) * o, boxSizing: "border-box", borderRadius: 16, border: `4px solid ${active ? color : S.ink}`, background: active ? S.glow : S.card, padding: "16px 18px", display: "flex", flexDirection: "column", justifyContent: mystery ? "center" : "space-between", alignItems: mystery ? "center" : "stretch", gap: 10, overflow: "hidden" }}>
    {mystery ? (
      <div style={{ fontSize: 64, fontWeight: 700, color: S.dim }}>?</div>
    ) : (
      <>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {badge && <div style={{ alignSelf: "flex-start", padding: "3px 10px", borderRadius: 8, background: color, color: color === S.yellow ? DARK : S.onColor, fontSize: 20, fontWeight: 700 }}>{badge}</div>}
          <div style={{ fontSize: 26, fontWeight: 700, color: active ? S.yellowInk : S.ink, lineHeight: 1.25 }}>{title}</div>
        </div>
        {children && <div style={{ fontSize: 22, lineHeight: 1.35, color: S.dim }}>{children}</div>}
      </>
    )}
  </div>
);
/** Quantitative readout card for live latency, throughput, bytes, or step counters. */
export const MetricBox: React.FC<{ x?: number; y?: number; w?: number; label: string; value: string; color?: string; o?: number }> = ({ x, y, w = 260, label, value, color = S.yellowInk, o = 1 }) => (
  <div data-ui="card" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, flexShrink: 0, opacity: o, boxSizing: "border-box", padding: "12px 18px", borderRadius: 14, border: `3px solid ${S.ink}`, background: S.card, overflow: "hidden" }}>
    <div style={{ fontSize: 20, color: S.dim, fontWeight: 600 }}>{label}</div>
    <div style={{ fontSize: 34, fontWeight: 700, color, fontFamily: "monospace", marginTop: 4 }}>{value}</div>
  </div>
);
/** Framed zoom-in detail box for explaining one piece without losing the main architecture diagram. */
export const Callout: React.FC<{ x?: number; y?: number; w: number; h?: number; title: string; color?: string; o?: number; overlapOk?: boolean; children: React.ReactNode }> = ({ x, y, w, h, title, color = S.yellow, o = 1, overlapOk, children }) => (
  <div data-ui="card" data-overlap={overlapOk ? "ok" : undefined} style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, flexShrink: 0, opacity: o, boxSizing: "border-box", borderRadius: 16, border: `4px solid ${color}`, background: S.bg, boxShadow: "0 12px 32px rgba(0,0,0,0.35)", overflow: "hidden" }}>
    <div style={{ padding: "8px 18px", borderBottom: `3px solid ${color}`, background: S.card, fontSize: 22, fontWeight: 700, color: color === S.yellow ? S.yellowInk : S.ink }}>{title}</div>
    <div style={{ padding: "14px 18px", fontSize: 24, lineHeight: 1.35 }}>{children}</div>
  </div>
);

export type TableRow = { cells: (string | number)[]; active?: boolean; bad?: boolean; dim?: boolean; bold?: boolean; o?: number };
/** Structured ledger, comparison matrix, truth table, or complexity breakdown. Omit `h` to auto-size to rows. */
export const TableBox: React.FC<{ x?: number; y?: number; w: number; h?: number; o?: number; title?: string; accent?: string; headers: string[]; cols?: number[]; align?: ("left" | "center" | "right")[]; rows: TableRow[]; fontSize?: number }> = ({
  x, y, w, h, o = 1, title, accent = S.blue, headers, cols, align, rows, fontSize = 23,
}) => {
  const tpl = (cols ?? headers.map((_, i) => (i === 0 ? 1.5 : 1))).map((c) => `${c}fr`).join(" ");
  const cellAlign = (i: number) => align?.[i] ?? (i === 0 ? "left" : "right");
  return (
    <div data-ui="card" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, flexShrink: 0, opacity: o, boxSizing: "border-box", borderRadius: 16, border: `4px solid ${S.ink}`, background: S.card, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {title && <div style={{ padding: "10px 18px", borderBottom: `3px solid ${S.ink}`, background: accent, color: accent === S.yellow ? DARK : S.onColor, fontSize: 24, fontWeight: 700 }}>{title}</div>}
      <div style={{ display: "grid", gridTemplateColumns: tpl, gap: 12, padding: "10px 18px", background: S.pale, borderBottom: `3px solid ${S.ink}`, fontSize: Math.max(19, fontSize - 2), fontWeight: 700, color: S.ink }}>
        {headers.map((hd, i) => <div key={i} style={{ minWidth: 0, textAlign: cellAlign(i) }}>{hd}</div>)}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {rows.map((r, ri) => (
          <div key={ri} style={{
            display: "grid", gridTemplateColumns: tpl, gap: 12, padding: "10px 18px",
            opacity: (r.o ?? 1) * (r.dim ? 0.42 : 1),
            borderTop: ri > 0 ? `2px solid ${r.bold ? S.ink : S.pale}` : undefined,
            borderLeft: r.active ? `6px solid ${S.yellow}` : r.bad ? `6px solid ${S.red}` : undefined,
            paddingLeft: r.active || r.bad ? 12 : 18,
            background: r.active ? S.glow : r.bad ? "rgba(217, 100, 74, 0.14)" : undefined,
            color: r.bad ? S.redInk : r.active ? S.yellowInk : S.ink,
            fontSize, lineHeight: 1.3, fontWeight: r.bold || r.active ? 700 : 400,
          }}>
            {r.cells.map((c, ci) => <div key={ci} style={{ minWidth: 0, textAlign: cellAlign(ci), fontFamily: ci > 0 && typeof c === "number" ? "monospace" : undefined }}>{c}</div>)}
          </div>
        ))}
      </div>
    </div>
  );
};

export type ChartSeries = { label: string; points: [number, number][]; kind?: "line" | "bar" | "area"; color?: string; dash?: boolean; width?: number; progress?: number; o?: number };
export type ChartPoint = { x: number; y: number; label?: string; color?: string; o?: number };
const fmtCompact = (v: number) => (Math.abs(v) >= 1000 ? `${+(v / 1000).toFixed(1)}k` : `${+v.toFixed(2)}`);
function niceTicks(min: number, max: number, count = 4): number[] {
  const span = max - min, raw = span / count;
  const pow = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-9)))), norm = raw / pow;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * pow;
  const start = Math.ceil(min / step - 1e-6) * step, out: number[] = [];
  for (let v = start; v <= max + step * 1e-6 && out.length < 8; v += step) out.push(+v.toFixed(6));
  return out.length >= 2 ? out : [min, max];
}
/** Quantitative 2D line, area, or grouped bar chart with axes, zero line, legend, and marker pills. */
export const Chart2D: React.FC<{
  x?: number; y?: number; w: number; h: number; o?: number; title?: string; accent?: string;
  xLabel?: string; yLabel?: string; xRange?: [number, number]; yRange?: [number, number];
  xTicks?: (number | string)[]; yTicks?: number[]; formatX?: (v: number) => string; formatY?: (v: number) => string;
  zeroLine?: boolean; series: ChartSeries[]; markers?: ChartPoint[];
}> = ({
  x, y, w, h, o = 1, title, accent = S.blue, xLabel, yLabel, xRange, yRange, xTicks, yTicks,
  formatX = fmtCompact, formatY = fmtCompact, zeroLine = false, series, markers = [],
}) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const showLegend = series.length > 1;
  const twoRowTop = Boolean(title && showLegend && title.length > 24);
  const topBarH = twoRowTop ? 82 : title || showLegend ? 48 : 0;
  const pw = Math.max(120, w - 8), ph = Math.max(120, h - 8 - topBarH);
  const pl = yLabel ? 98 : 82, pr = 26, pt = 20, pb = xLabel ? 64 : 42;
  const iw = Math.max(20, pw - pl - pr), ih = Math.max(20, ph - pt - pb);

  const barSeries = series.filter((s) => s.kind === "bar");
  const allPts = [...series.flatMap((s) => s.points), ...markers.map((m) => [m.x, m.y] as [number, number])];
  const rawXs = allPts.map((p) => p[0]), rawYs = allPts.map((p) => p[1]);
  let xMin = xRange ? xRange[0] : (rawXs.length ? Math.min(...rawXs) : 0);
  let xMax = xRange ? xRange[1] : (rawXs.length ? Math.max(...rawXs) : 1);
  const uniqueBarXs = [...new Set(barSeries.flatMap((s) => s.points.map((p) => p[0])))].sort((a, b) => a - b);
  if (!xRange) {
    if (barSeries.length) {
      const gap = uniqueBarXs.length > 1 ? Math.min(...uniqueBarXs.slice(1).map((vx, i) => vx - uniqueBarXs[i])) : 1;
      xMin -= gap * 0.55;
      xMax += gap * 0.55;
    } else if (xMax > xMin) {
      const xPad = (xMax - xMin) * 0.04;
      xMin -= xPad;
      xMax += xPad;
    }
  }
  if (xMax <= xMin) { xMin -= 0.5; xMax += 0.5; }

  let yMin = yRange ? yRange[0] : (rawYs.length ? Math.min(...rawYs, ...(barSeries.length ? [0] : [])) : 0);
  let yMax = yRange ? yRange[1] : (rawYs.length ? Math.max(...rawYs, ...(barSeries.length ? [0] : [])) : 1);
  if (yMax <= yMin) { yMin -= 1; yMax += 1; }
  if (!yRange) {
    const yPad = (yMax - yMin) * 0.08;
    yMax += yPad;
    if (yMin < 0 || !barSeries.length) yMin -= yPad * 0.5;
  }

  const uniqueAllXs = [...new Set(rawXs)].sort((a, b) => a - b);
  const sx = (xv: number) => pl + ((xv - xMin) / (xMax - xMin)) * iw;
  const sy = (yv: number) => pt + ih - ((yv - yMin) / (yMax - yMin)) * ih;
  const zeroY = Math.max(pt, Math.min(pt + ih, sy(0)));
  const yTickVals = yTicks ?? niceTicks(yMin, yMax);
  const autoXs = (uniqueBarXs.length ? uniqueBarXs : uniqueAllXs).slice(0, 7);
  const xTickList = xTicks ?? autoXs;
  const palette = [S.yellow, S.green, S.blue, S.red];
  const barGroupW = barSeries.length ? Math.min(96, (iw / Math.max(uniqueBarXs.length + 1, 2)) * 0.72) : 0;
  const singleBarW = barSeries.length ? Math.max(10, (barGroupW - Math.max(0, barSeries.length - 1) * 4) / barSeries.length) : 0;

  return (
    <div data-ui="card" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, width: w, height: h, flexShrink: 0, opacity: o, boxSizing: "border-box", borderRadius: 16, border: `4px solid ${S.ink}`, background: S.card, overflow: "hidden", display: "flex", flexDirection: "column" }}>
      {topBarH > 0 && (
        <div style={{ height: topBarH, flexShrink: 0, padding: twoRowTop ? "6px 18px" : "0 18px", borderBottom: `3px solid ${S.ink}`, background: title ? accent : S.pale, color: title && accent !== S.yellow ? S.onColor : S.ink, display: "flex", flexDirection: twoRowTop ? "column" : "row", alignItems: twoRowTop ? "flex-start" : "center", justifyContent: twoRowTop ? "center" : "space-between", gap: twoRowTop ? 6 : 14 }}>
          {title && <div style={{ fontSize: 23, fontWeight: 700, whiteSpace: "nowrap" }}>{title}</div>}
          {showLegend && (
            <div style={{ display: "flex", gap: 12, alignItems: "center", padding: title ? "3px 10px" : undefined, borderRadius: 8, background: title ? S.card : undefined }}>
              {series.map((s, si) => (
                <div key={si} style={{ display: "flex", alignItems: "center", gap: 6, opacity: s.o ?? 1, fontSize: 17, fontWeight: 700, color: S.ink, whiteSpace: "nowrap" }}>
                  <span style={{ width: 13, height: 13, borderRadius: 4, flexShrink: 0, background: s.color ?? palette[si % palette.length], border: `2px solid ${S.ink}` }} />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <svg width={pw} height={ph} viewBox={`0 0 ${pw} ${ph}`} style={{ display: "block" }}>
        <defs>
          {series.map((s, si) => (
            <clipPath key={si} id={`${uid}-clip-${si}`}>
              <rect x={pl - 6} y={0} width={(iw + 12) * Math.max(0, Math.min(1, s.progress ?? 1))} height={ph} />
            </clipPath>
          ))}
        </defs>
        {yTickVals.map((v, i) => {
          const yy = sy(v);
          return (
            <g key={i}>
              <line x1={pl} y1={yy} x2={pw - pr} y2={yy} stroke={S.dim} strokeWidth={1.5} opacity={0.22} />
              <text x={pl - 10} y={yy + 6} textAnchor="end" fontSize={18} fontFamily="monospace" fill={S.dim}>{formatY(v)}</text>
            </g>
          );
        })}
        {(zeroLine || (yMin < 0 && yMax > 0)) && <line x1={pl} y1={zeroY} x2={pw - pr} y2={zeroY} stroke={S.dim} strokeWidth={2.5} strokeDasharray="8 6" />}
        <line x1={pl} y1={pt} x2={pl} y2={pt + ih} stroke={S.ink} strokeWidth={3} />
        <line x1={pl} y1={pt + ih} x2={pw - pr} y2={pt + ih} stroke={S.ink} strokeWidth={3} />
        {xTickList.map((tk, i) => {
          const xv = typeof tk === "number" ? tk : (uniqueBarXs[i] ?? (xTickList.length === uniqueAllXs.length ? uniqueAllXs[i] : xMin + ((i + 0.5) / Math.max(1, xTickList.length)) * (xMax - xMin)));
          const tx = sx(xv);
          if (tx < pl - 4 || tx > pw - pr + 4) return null;
          return <text key={i} x={tx} y={pt + ih + 26} textAnchor="middle" fontSize={18} fontFamily={typeof tk === "number" ? "monospace" : "Sora"} fill={S.dim}>{typeof tk === "number" ? formatX(tk) : tk}</text>;
        })}
        {xLabel && <text x={pl + iw / 2} y={ph - 10} textAnchor="middle" fontSize={20} fontWeight={700} fill={S.ink}>{xLabel}</text>}
        {yLabel && <text x={22} y={pt + ih / 2} textAnchor="middle" fontSize={20} fontWeight={700} fill={S.ink} transform={`rotate(-90 22 ${pt + ih / 2})`}>{yLabel}</text>}
        {series.map((s, si) => {
          const col = s.color ?? palette[si % palette.length], so = s.o ?? 1, kind = s.kind ?? "line", prog = Math.max(0, Math.min(1, s.progress ?? 1));
          if (so <= 0.02 || !s.points.length) return null;
          if (kind === "bar") {
            const bi = barSeries.indexOf(s);
            return (
              <g key={si} opacity={so}>
                {s.points.map(([xv, yv], pi) => {
                  const bx = sx(xv) - barGroupW / 2 + bi * (singleBarW + 4);
                  const tyFull = sy(yv);
                  const ty = zeroY + (tyFull - zeroY) * prog;
                  const bh = Math.max(2, Math.abs(zeroY - ty));
                  return <rect key={pi} x={bx} y={Math.min(zeroY, ty)} width={singleBarW} height={bh} rx={4} fill={col} stroke={S.ink} strokeWidth={2.5} />;
                })}
              </g>
            );
          }
          const d = s.points.map(([xv, yv], pi) => `${pi === 0 ? "M" : "L"}${sx(xv).toFixed(1)} ${sy(yv).toFixed(1)}`).join(" ");
          const areaD = `${d} L${sx(s.points[s.points.length - 1][0]).toFixed(1)} ${zeroY.toFixed(1)} L${sx(s.points[0][0]).toFixed(1)} ${zeroY.toFixed(1)} Z`;
          return (
            <g key={si} opacity={so} clipPath={`url(#${uid}-clip-${si})`}>
              {kind === "area" && <path d={areaD} fill={col} opacity={0.22} />}
              <path d={d} fill="none" stroke={col} strokeWidth={s.width ?? 4.5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={s.dash ? "10 8" : undefined} />
              {s.points.length <= 14 && s.points.map(([xv, yv], pi) => <circle key={pi} cx={sx(xv)} cy={sy(yv)} r={5} fill={col} stroke={S.ink} strokeWidth={2} />)}
            </g>
          );
        })}
        {markers.map((m, mi) => {
          const mo = m.o ?? 1;
          if (mo <= 0.02) return null;
          const mx = sx(m.x), my = sy(m.y), mc = m.color ?? S.yellow;
          const lw = m.label ? Math.max(76, m.label.length * 11 + 22) : 0;
          const lx = Math.max(pl + 6, Math.min(pw - pr - lw - 6, mx - lw / 2));
          const ly = my > pt + 46 ? my - 40 : my + 14;
          return (
            <g key={mi} opacity={mo}>
              <circle cx={mx} cy={my} r={8} fill={mc} stroke={S.ink} strokeWidth={3} />
              {m.label && (
                <>
                  <rect x={lx} y={ly} width={lw} height={28} rx={8} fill={S.bg} stroke={mc} strokeWidth={2.5} />
                  <text x={lx + lw / 2} y={ly + 19} textAnchor="middle" fontSize={17} fontWeight={700} fill={S.ink}>{m.label}</text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** Row of days with a dot on each; x of day i is x + i * gap. */
export const Days: React.FC<{ x: number; y: number; gap: number; days: string[]; v?: number }> = ({ x, y, gap, days, v = 1 }) => <><Svg><Draw d={`M${x - 70} ${y} H${x + gap * (days.length - 1) + 70}`} v={v} color={S.ink} width={7} />{days.map((d, i) => <circle key={d} data-ui="prop" data-name="day-dot" cx={x + i * gap} cy={y} r={16} fill={S.card} {...line} opacity={v} />)}</Svg>{days.map((d, i) => <T key={d} x={x + i * gap - 150} y={y + 30} w={300} align="center" bold o={v}>{d}</T>)}</>;
/** A numbered list with boxes. seen(i), done(i), lit(i) and bad(i) go from 0 to 1. Fits up to seven items cleanly above the subtitle zone. */
export const Checklist: React.FC<{ items: string[]; x?: number; y?: number; w?: number; step?: number; seen?: (i: number) => number; done?: (i: number) => number; lit?: (i: number) => number; bad?: (i: number) => number }> = ({ items, x = 110, y = 190, w = 960, step = 98, seen = () => 1, done = () => 0, lit = () => 0, bad = () => 0 }) => (
  <>{items.map((s, i) => <React.Fragment key={s}><div data-ui="checklist-row" style={{ position: "absolute", left: x, top: y + i * step, width: w, height: 84, boxSizing: "border-box", border: `4px solid ${S.ink}`, borderRadius: 16, background: interpolateColors(lit(i), [0, 1], [S.card, S.glow]), display: "flex", alignItems: "center", gap: 26, paddingLeft: 24, paddingRight: 18, overflow: "hidden", fontSize: 38 }}>
    <div style={{ width: 48, height: 48, flexShrink: 0, border: `4px solid ${S.ink}`, borderRadius: 10, boxSizing: "border-box", background: S.bg }} /><span style={{ opacity: seen(i), fontWeight: 600 }}>{`${i + 1}. ${s}`}</span></div>
    <Overlay><Tick x={x + 52} y={y + 40 + i * step} r={24} v={done(i)} /><Cross x={x + 52} y={y + 42 + i * step} r={18} v={bad(i)} /></Overlay></React.Fragment>)}</>
);
