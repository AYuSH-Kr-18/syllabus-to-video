import React from "react";
import { interpolateColors, staticFile } from "remotion";
import { ramp, settings } from "../lib";

const LOOKS = {
  /** Cream paper, dark outlines, warm colours. */
  storybook: { bg: "#fbf1df", card: "#fffaf0", ink: "#3a2a2a", dim: "#7d675d", red: "#d9644a", redInk: "#b5452d", green: "#1f8a7d", greenInk: "#166c61", yellow: "#f0a93b", yellowInk: "#8a5a08", pale: "#d7e6da", blue: "#51607a", glow: "#ffe3a8", onColor: "#ffffff" },
  /** The same drawings at night: easier on the eyes in a dark room. */
  night: { bg: "#171c2b", card: "#232a3f", ink: "#f2ead9", dim: "#a9a6b5", red: "#d9644a", redInk: "#ff9a80", green: "#2a9d8f", greenInk: "#6fd6c5", yellow: "#f0a93b", yellowInk: "#ffc970", pale: "#33485a", blue: "#7f93b8", glow: "#5a4a22", onColor: "#ffffff" },
};
/** Colours. Give each a meaning at the start of a video and keep it. The *Ink ones are for text; onColor is text on a coloured card. */
export const S = LOOKS[settings.look] ?? LOOKS.storybook;
/** Dark parts of objects and faces, in both looks. */
export const DARK = "#3a2a2a";
/** The outline every drawing shares. */
export const line = { stroke: S.ink, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const Font: React.FC = () => <style>{`@font-face{font-family:Sora;src:url(${staticFile("Sora.ttf")});font-weight:100 800}`}</style>;
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>{children}</svg>;
type TProps = { x: number; y: number; w?: number; size?: number; color?: string; o?: number; bold?: boolean; align?: "left" | "center" | "right"; children: React.ReactNode };
/** Text; with align="center" and a width, x is the left edge of that width. */
export const T: React.FC<TProps> = ({ x, y, w, size = 34, color = S.ink, o = 1, bold, align = "left", children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, fontSize: size, lineHeight: 1.3, color, opacity: o, fontWeight: bold ? 700 : 400, textAlign: align, whiteSpace: w ? undefined : "nowrap" }}>{children}</div>
);
export const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; lit?: number; color?: string; size?: number; bold?: boolean; children?: React.ReactNode }> = ({ x, y, w, h, o = 1, lit = 0, color = S.green, size = 34, bold, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: o, boxSizing: "border-box", borderRadius: 18, border: `4px solid ${S.ink}`, background: interpolateColors(lit, [0, 1], [S.card, color]),
    color: interpolateColors(lit, [0, 1], [S.ink, color === S.yellow ? DARK : S.onColor]), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 10px", fontSize: size, lineHeight: 1.3, fontWeight: bold ? 700 : 400 }}>{children}</div>
);
/** Speech bubble that pops in as v goes from 0 to 1. Its tail is at the bottom left, or bottom right. */
export const Bubble: React.FC<{ x: number; y: number; w?: number; v?: number; right?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, w, v = 1, right, size = 36, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, boxSizing: "border-box", padding: "18px 28px", borderRadius: right ? "30px 30px 6px 30px" : "30px 30px 30px 6px", fontSize: size, lineHeight: 1.3, background: S.card,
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
export type PersonProps = { t: number; x: number; y: number; s?: number; o?: number; who: keyof typeof LOOK; flip?: boolean; prop?: "phone" | "cake" | "letter" | "none"; sad?: boolean };
/** (x, y) is the middle of the head; the body ends 262 * s lower. They breathe a little and blink. */
export const Person: React.FC<PersonProps> = ({ t, x, y, s = 1, o = 1, who, flip, prop = "none", sad }) => {
  if (o <= 0) return null;
  const P = LOOK[who], seed = who.length * 1.7 + (who === "dev" ? 0.9 : 0), b = (t + seed) % 3.9, eye = b < 0.14 ? 0.12 : 1, nod = 2.5 * Math.sin((t + seed) * 1.6);
  const long = P.cut === "long", bun = P.cut === "bun", short = P.cut === "short";
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} opacity={o}>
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
      </>}
    </g>
  );
};
export const Cake: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-44 28 H44 V-8 H-44Z" fill="#fff3df" {...line} /><path d="M-44 -8 H44 V6 Q33 18 22 6 Q11 18 0 6 Q-11 18 -22 6 Q-33 18 -44 6Z" fill={S.red} {...line} /><path d="M0 -10 V-32" stroke={S.yellow} strokeWidth={7} strokeLinecap="round" /></g>
);
export const Letter: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><rect x={-46} y={-30} width={92} height={60} rx={5} fill={S.card} {...line} /><path d="M-46 -26 L0 8 L46 -26" fill="none" {...line} /></g>
);
export const Laptop: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><rect x={-92} y={-118} width={184} height={122} rx={12} fill={S.blue} {...line} /><rect x={-78} y={-104} width={156} height={94} rx={5} fill="#dff3ee" /><path d="M-92 6 H92 L122 36 H-122Z" fill="#8a98b0" {...line} /></g>
);
/** The law, as a small court house. (x, y) is the middle of its base; it is 190 * s high. */
export const Court: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><path d="M-120 -112 L0 -188 L120 -112Z" fill={S.pale} {...line} /><rect x={-104} y={-112} width={208} height={88} fill={S.card} {...line} />
    {[-78, -26, 26, 78].map((c) => <rect key={c} x={c - 12} y={-112} width={24} height={88} fill={S.pale} {...line} />)}<rect x={-126} y={-24} width={252} height={24} fill={S.green} {...line} /></g>
);
/** Line that draws itself as v goes from 0 to 1. */
export const Draw: React.FC<{ d: string; v?: number; color?: string; width?: number; o?: number }> = ({ d, v = 1, color = S.yellow, width = 8, o = 1 }) =>
  v <= 0 ? null : <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeDasharray={1} strokeDashoffset={1 - v} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

export type Fact = { at: number; head: string; text?: string; why?: string; color?: string };
/** Facts to copy down (the script's WRITE lines). Each keeps its place on the page from the start, so nothing jumps. */
export const Facts: React.FC<{ t: number; x?: number; y?: number; w?: number; facts: Fact[] }> = ({ t, x = 1150, y = 176, w = 690, facts }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", flexDirection: "column", gap: 18 }}>
    {facts.map((f, i) => {
      const v = ramp(t, f.at, f.at + 0.5);
      return (
        <div key={i} style={{ boxSizing: "border-box", padding: "16px 26px 18px", background: S.card, borderRadius: 16, border: `4px solid ${S.ink}`, opacity: v, transform: `translateY(${18 * (1 - v)}px)` }}>
          <div style={{ fontSize: 30, fontWeight: 700, color: f.color ?? S.ink }}>{f.head}</div>
          {f.text && <div style={{ fontSize: 28, lineHeight: 1.32, marginTop: 4 }}>{f.text}</div>}
          {f.why && <div style={{ fontSize: 26, lineHeight: 1.3, marginTop: 6, color: S.dim }}>{f.why}</div>}
        </div>
      );
    })}
  </div>
);

/** The current time in seconds, for things that move by themselves. */
export const Now = React.createContext(0);
export const Who: React.FC<Omit<PersonProps, "t">> = (p) => <Person t={React.useContext(Now)} s={0.9} {...p} />;
export const Ground: React.FC<{ y?: number; x?: number; to?: number }> = ({ y = 900, x = 110, to = 1080 }) => <path d={`M${x} ${y} H${to}`} {...line} strokeWidth={4} />;
export const Cross: React.FC<{ x: number; y: number; v?: number; r?: number }> = ({ x, y, v = 1, r = 40 }) => <Draw d={`M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`} v={v} color={S.red} width={13} />;
export const Tick: React.FC<{ x: number; y: number; v?: number; r?: number }> = ({ x, y, v = 1, r = 36 }) => <Draw d={`M${x - r} ${y} L${x - r * 0.25} ${y + r * 0.7} L${x + r} ${y - r * 0.8}`} v={v} color={S.green} width={13} />;
/** Straight arrow that draws itself. */
export const Arrow: React.FC<{ from: [number, number]; to: [number, number]; v?: number; color?: string; width?: number }> = ({ from: [a, b], to: [x, y], v = 1, color = S.yellow, width = 10 }) => {
  const g = Math.atan2(y - b, x - a), h = (d: number) => `${x - 30 * Math.cos(g + d)} ${y - 30 * Math.sin(g + d)}`;
  return <Draw d={`M${a} ${b} L${x} ${y} M${h(0.6)} L${x} ${y} L${h(-0.6)}`} v={v} color={color} width={width} />;
};
type At = { x: number; y: number; s?: number; o?: number };
const At: React.FC<At & { children: React.ReactNode }> = ({ x, y, s = 1, o = 1, children }) => (o <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>{children}</g>);
/** Sheet of paper with lines; `seal` adds a signature and a stamp. (x, y) is its middle, 200 x 260. */
export const Paper: React.FC<At & { seal?: number; tint?: string }> = ({ seal = 0, tint = S.card, ...p }) => (
  <At {...p}><rect x={-100} y={-130} width={200} height={260} rx={8} fill={tint} {...line} /><path d="M-70 -90 H40 M-70 -54 H70 M-70 -22 H70 M-70 10 H50" stroke={S.dim} strokeWidth={7} strokeLinecap="round" opacity={0.6} />
    <g opacity={seal}><path d="M-72 82 C-56 48 -44 104 -30 74 C-20 56 -10 96 6 76" fill="none" stroke={S.blue} strokeWidth={6} strokeLinecap="round" /><circle cx={56} cy={78} r={26} fill={S.red} {...line} /></g></At>);
export const Money: React.FC<At> = (p) => <At {...p}>{[16, 0].map((d) => <rect key={d} x={-80 + d} y={-42 - d} width={160} height={84} rx={8} fill="#b9d8c2" {...line} />)}<circle r={24} fill={S.card} {...line} /><path d="M-9 -10 H9 M-9 -2 H9 M-4 -10 C10 -10 8 2 -6 4 L7 14" stroke={S.ink} strokeWidth={4} fill="none" strokeLinecap="round" /></At>;
export const Bus: React.FC<At & { open?: number }> = ({ open = 1, ...p }) => <At {...p}><rect x={-200} y={-140} width={400} height={240} rx={30} fill={S.red} {...line} />{[-172, -82, 8].map((x) => <rect key={x} x={x} y={-108} width={74} height={84} rx={8} fill="#dff3ee" {...line} />)}
  <rect x={104} y={-108} width={74} height={200} rx={6} fill={DARK} {...line} /><rect x={104} y={-108} width={74 - 56 * open} height={200} rx={6} fill="#dff3ee" {...line} />{[-120, 40].map((x) => <circle key={x} cx={x} cy={104} r={38} fill={S.blue} {...line} strokeWidth={7} />)}</At>;
export const Drum: React.FC<At> = (p) => <At {...p}><path d="M-80 -30 V60 A80 26 0 0 0 80 60 V-30" fill={S.red} {...line} /><ellipse cx={0} cy={-30} rx={80} ry={26} fill={S.card} {...line} /><path d="M-60 -92 L10 -34 M74 -96 L20 -36" {...line} strokeWidth={9} /></At>;
/** Lost-and-found poster, 220 x 280. */
export const Poster: React.FC<At> = (p) => <At {...p}><rect x={-110} y={-140} width={220} height={280} rx={6} fill="#ffe9b8" {...line} /><circle cx={0} cy={-122} r={7} fill={S.red} /></At>;
export const Jacket: React.FC<At> = (p) => <At {...p}><path d="M-40 -90 L-92 -56 L-112 40 L-76 50 L-66 0 V110 H66 V0 L76 50 L112 40 L92 -56 L40 -90 L0 -56Z" fill={S.blue} {...line} /><path d="M0 -56 V110" {...line} strokeWidth={4} /></At>;
export const Candle: React.FC<At & { lit?: number }> = ({ lit = 1, ...p }) => <At {...p}><rect x={-34} y={-20} width={68} height={170} rx={8} fill={S.card} {...line} /><path d="M0 -20 V-44" {...line} /><path d="M0 -130 C34 -92 30 -50 0 -48 C-30 -50 -34 -92 0 -130Z" fill={S.yellow} {...line} opacity={lit} /><path d="M0 -60 C-22 -90 22 -110 0 -140" fill="none" stroke={S.dim} strokeWidth={6} strokeLinecap="round" opacity={(1 - lit) * 0.7} /></At>;
/** Key; `teeth` changes its shape so that it no longer fits. */
export const Key: React.FC<At & { odd?: boolean; color?: string }> = ({ odd, color = S.yellow, ...p }) => <At {...p}><path d={odd ? "M-30 -14 H150 V40 H124 V14 H96 V52 H70 V14 H-30Z" : "M-30 -14 H150 V40 H124 V14 H96 V34 H70 V14 H-30Z"} fill={color} {...line} /><circle cx={-70} cy={0} r={50} fill={color} {...line} /><circle cx={-78} cy={0} r={17} fill={S.bg} {...line} /></At>;
export const Lock: React.FC<At & { open?: number }> = ({ open = 0, ...p }) => <At {...p}><path d={`M-52 -30 V-80 A52 52 0 0 1 52 -80 V${-30 - 0}`} fill="none" {...line} strokeWidth={20} transform={`translate(0 ${-34 * open})`} /><rect x={-86} y={-34} width={172} height={140} rx={16} fill={S.yellow} {...line} /><circle cx={0} cy={24} r={15} fill={DARK} /><path d="M0 24 V60" stroke={S.ink} strokeWidth={12} strokeLinecap="round" /></At>;
export const Parcel: React.FC<At> = (p) => <At {...p}><rect x={-70} y={-50} width={140} height={100} rx={6} fill="#cfa06c" {...line} /><path d="M-14 -50 V50 M14 -50 V50" {...line} strokeWidth={3} /></At>;
export const PostBox: React.FC<At> = (p) => <At {...p}><rect x={-14} y={60} width={28} height={110} fill={DARK} /><path d="M-70 70 V-40 A70 60 0 0 1 70 -40 V70Z" fill={S.red} {...line} /><rect x={-42} y={-32} width={84} height={16} rx={6} fill={DARK} /></At>;
export const Clock: React.FC<At & { turn?: number }> = ({ turn = 0, ...p }) => <At {...p}><circle r={70} fill={S.card} {...line} /><path d="M0 0 V-46" {...line} strokeWidth={7} transform={`rotate(${turn * 360})`} /><path d="M0 0 H30" {...line} strokeWidth={7} transform={`rotate(${turn * 30})`} /></At>;
/** Scales. tilt: -1 left side down, 0 level, 1 right side down. Pans hang at x -190 and 190; children go on them. */
export const Scales: React.FC<At & { tilt?: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ tilt = 0, left, right, ...p }) => {
  const dy = 60 * tilt;
  return <At {...p}><path d="M0 -190 V190 M-90 190 H90" {...line} strokeWidth={14} /><path d={`M-190 ${-150 - dy} L190 ${-150 + dy}`} {...line} strokeWidth={12} /><circle cx={0} cy={-150} r={16} fill={S.yellow} {...line} />
    {[[-190, -dy, left], [190, dy, right]].map(([x, d, kid]) => <g key={x as number} transform={`translate(${x} ${d})`}><path d="M0 -150 L-90 60 M0 -150 L90 60" {...line} strokeWidth={4} /><path d="M-110 60 H110 C100 104 -100 104 -110 60Z" fill={S.yellow} {...line} /><g transform="translate(0 40)">{kid as React.ReactNode}</g></g>)}</At>;
};
export const Gate: React.FC<At & { paint?: number }> = ({ paint = 1, ...p }) => <At {...p}>{[-120, -72, -24, 24, 72, 120].map((x, i) => <path key={x} d={`M${x - 18} 120 V-70 L${x} -100 L${x + 18} -70 V120Z`} fill={paint * 6 > i + 0.5 ? "#7fb8d8" : "#d9c7a8"} {...line} />)}<path d="M-150 -30 H150 M-150 70 H150" {...line} strokeWidth={12} /></At>;
export const Purse: React.FC<At> = (p) => <At {...p}><path d="M-70 -20 H70 L84 60 H-84Z" fill="#a8577a" {...line} /><path d="M-36 -20 C-36 -80 36 -80 36 -20" fill="none" {...line} strokeWidth={8} /><circle cx={0} cy={0} r={10} fill={S.yellow} {...line} /></At>;
export const Gift: React.FC<At> = (p) => <At {...p}><rect x={-80} y={-40} width={160} height={120} rx={6} fill={S.red} {...line} /><rect x={-92} y={-66} width={184} height={36} rx={6} fill={S.red} {...line} /><path d="M0 -66 V80" stroke={S.yellow} strokeWidth={20} /><path d="M0 -66 C-60 -130 -70 -60 0 -66 C60 -130 70 -60 0 -66Z" fill={S.yellow} {...line} /></At>;
export const Car: React.FC<At> = (p) => <At {...p}><path d="M-190 40 V-10 L-130 -24 L-84 -88 H60 L116 -24 L186 -8 V40Z" fill="#7fb8d8" {...line} /><path d="M-70 -72 H-10 V-26 H-104Z M8 -72 H52 L90 -26 H8Z" fill="#dff3ee" {...line} strokeWidth={4} />{[-104, 104].map((x) => <circle key={x} cx={x} cy={42} r={36} fill={DARK} stroke={S.dim} strokeWidth={8} />)}</At>;
export const Flame: React.FC<At> = (p) => <At {...p}><path d="M0 -120 C20 -70 76 -50 62 20 C54 62 -54 62 -62 20 C-70 -20 -34 -30 -30 -66 C-14 -50 -6 -80 0 -120Z" fill={S.red} {...line} /><path d="M4 -40 C12 -16 36 -4 26 28 C18 50 -20 50 -26 26 C-28 4 -4 -8 4 -40Z" fill={S.yellow} /></At>;
export const Battery: React.FC<At & { full?: number }> = ({ full = 0, ...p }) => <At {...p}><rect x={-70} y={-34} width={140} height={68} rx={10} fill={S.card} {...line} /><rect x={72} y={-14} width={14} height={28} rx={4} fill={DARK} /><rect x={-58} y={-22} width={12 + 104 * full} height={44} rx={5} fill={full > 0.5 ? S.green : S.red} /></At>;
export const DoorWay: React.FC<At & { open?: number; color?: string }> = ({ open = 0, color = S.yellow, ...p }) => <At {...p}><rect x={-90} y={-160} width={180} height={320} fill={DARK} {...line} /><path d={`M-90 -160 L${90 - 110 * open} ${-160 + 26 * open} V${160 + 26 * open} L-90 160Z`} fill={color} {...line} /><circle cx={64 - 104 * open} cy={8 + 14 * open} r={9} fill={DARK} /></At>;
export const Moon: React.FC<At> = (p) => <At {...p}><circle r={110} fill="#f3e3a6" {...line} /><circle cx={-34} cy={-30} r={22} fill="#e2cd84" /><circle cx={40} cy={16} r={30} fill="#e2cd84" /><circle cx={-24} cy={50} r={14} fill="#e2cd84" /></At>;
export const Sun: React.FC<At> = (p) => <At {...p}>{[...Array(8)].map((_, i) => <path key={i} d="M0 -62 V-82" stroke={S.yellow} strokeWidth={9} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}<circle r={44} fill={S.yellow} {...line} /></At>;
export const Cloud: React.FC<At> = (p) => <At {...p}><path d="M-70 34 C-116 34 -112 -20 -68 -20 C-60 -70 18 -74 30 -30 C80 -40 100 34 52 34Z" fill="#c9cfda" {...line} /></At>;
export const Glass: React.FC<At & { tint?: string; full?: number }> = ({ tint = "#cfe9f2", ...p }) => <At {...p}><path d="M-94 -76 L-74 150 H74 L94 -76Z" fill={tint} /><path d="M-104 -150 L-74 150 H74 L104 -150" fill="none" {...line} strokeWidth={7} /></At>;
export const Pill: React.FC<At> = (p) => <At {...p}><rect x={-46} y={-60} width={92} height={120} rx={12} fill={S.card} {...line} /><rect x={-52} y={-84} width={104} height={28} rx={8} fill={S.red} {...line} /><path d="M0 -24 V32 M-28 4 H28" stroke={S.red} strokeWidth={14} strokeLinecap="round" /></At>;
export const Bowl: React.FC<At> = (p) => <At {...p}><path d="M-70 -10 C-50 -60 50 -60 70 -10" fill="#f6e7c8" {...line} /><path d="M-90 -10 H90 C80 70 -80 70 -90 -10Z" fill={S.blue} {...line} /></At>;
export const Bat: React.FC<At> = (p) => <At {...p}><g transform="rotate(32)"><rect x={-26} y={-60} width={52} height={170} rx={16} fill="#dcb67c" {...line} /><rect x={-9} y={-130} width={18} height={74} rx={6} fill={DARK} /></g><circle cx={76} cy={86} r={26} fill={S.red} {...line} /></At>;
export const Chair: React.FC<At> = (p) => <At {...p}><path d="M-34 -80 V60 M-34 0 H36 V60" fill="none" {...line} strokeWidth={13} stroke="#9a6a3f" /></At>;
export const Mic: React.FC<At> = (p) => <At {...p}><path d="M0 0 V170 M-46 170 H46" {...line} strokeWidth={10} /><rect x={-26} y={-76} width={52} height={90} rx={26} fill={S.dim} {...line} /></At>;
export const Hourglass: React.FC<At & { gone?: number }> = ({ gone = 0.5, ...p }) => <At {...p}><path d="M-60 -110 H60 C60 -40 14 -20 14 0 C14 20 60 40 60 110 H-60 C-60 40 -14 20 -14 0 C-14 -20 -60 -40 -60 -110Z" fill="#dff3ee" {...line} /><path d={`M${-40 + 26 * gone} ${-60 + 40 * gone} H${40 - 26 * gone} L0 -4Z`} fill={S.yellow} /><path d={`M-52 104 H52 L0 ${100 - 64 * gone}Z`} fill={S.yellow} /><path d="M-76 -112 H76 M-76 112 H76" {...line} strokeWidth={12} /></At>;
export const TrainTicket: React.FC<At & { child?: boolean }> = ({ child, ...p }) => <At {...p}><rect x={-160} y={-80} width={320} height={160} rx={child ? 26 : 12} fill={child ? "#fff" : "#cfe6d6"} {...line} strokeDasharray={child ? "26 9" : undefined} stroke={child ? S.red : S.ink} />
  {child ? <path d="M-110 30 H20 V-30 H-40 V0 H-110Z M-90 40 a14 14 0 1 0 1 0 M0 40 a14 14 0 1 0 1 0" fill="none" stroke={S.blue} strokeWidth={8} strokeLinecap="round" /> : <><path d="M80 -80 V80" stroke={S.ink} strokeWidth={4} strokeDasharray="10 10" /><path d="M-130 -34 H40 M-130 0 H20 M-130 34 H50" stroke={S.dim} strokeWidth={8} strokeLinecap="round" /></>}</At>;
/** Row of days with a dot on each; x of day i is x + i * gap. */
export const Days: React.FC<{ x: number; y: number; gap: number; days: string[]; v?: number }> = ({ x, y, gap, days, v = 1 }) => <><Svg><Draw d={`M${x - 70} ${y} H${x + gap * (days.length - 1) + 70}`} v={v} color={S.ink} width={7} />{days.map((d, i) => <circle key={d} cx={x + i * gap} cy={y} r={16} fill={S.card} {...line} opacity={v} />)}</Svg>{days.map((d, i) => <T key={d} x={x + i * gap - 150} y={y + 30} w={300} align="center" bold o={v}>{d}</T>)}</>;
/** A numbered list with boxes. seen(i), done(i), lit(i) and bad(i) go from 0 to 1. Fits eight items. */
export const Checklist: React.FC<{ items: string[]; x?: number; y?: number; w?: number; seen?: (i: number) => number; done?: (i: number) => number; lit?: (i: number) => number; bad?: (i: number) => number }> = ({ items, x = 110, y = 190, w = 960, seen = () => 1, done = () => 0, lit = () => 0, bad = () => 0 }) => (
  <>{items.map((s, i) => <React.Fragment key={s}><div style={{ position: "absolute", left: x, top: y + i * 98, width: w, height: 84, boxSizing: "border-box", border: `4px solid ${S.ink}`, borderRadius: 16, background: interpolateColors(lit(i), [0, 1], [S.card, S.glow]), display: "flex", alignItems: "center", gap: 26, paddingLeft: 24, fontSize: 38 }}>
    <div style={{ width: 48, height: 48, border: `4px solid ${S.ink}`, borderRadius: 10, boxSizing: "border-box", background: S.bg }} /><span style={{ opacity: seen(i), fontWeight: 600 }}>{`${i + 1}. ${s}`}</span></div>
    <Svg><Tick x={x + 52} y={y + 40 + i * 98} r={24} v={done(i)} /><Cross x={x + 52} y={y + 42 + i * 98} r={18} v={bad(i)} /></Svg></React.Fragment>)}</>
);
