import React from "react";
import raw from "../../public/example/timings-1.json";
import { Arrow, Card, Glass, Ground, S, Svg, T, Who, line } from "../story/Draw";
import { scenes } from "./Kit";

const Ice: React.FC<{ x: number; y: number; turn?: number }> = ({ x, y, turn = 0 }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><rect x={-62} y={-62} width={124} height={124} rx={20} fill="#e6f6fb" {...line} /><path d="M-34 -30 L-6 -34 M20 26 L36 8" stroke="#ffffff" strokeWidth={9} strokeLinecap="round" /></g>;
/** One water molecule: a red oxygen with two small hydrogens. */
const Molecule: React.FC<{ x: number; y: number; turn?: number }> = ({ x, y, turn = 0 }) => <g transform={`translate(${x} ${y}) rotate(${turn})`}><circle cx={-20} cy={18} r={12} fill={S.card} {...line} strokeWidth={4} /><circle cx={20} cy={18} r={12} fill={S.card} {...line} strokeWidth={4} /><circle r={23} fill={S.red} {...line} strokeWidth={4} /></g>;
const RING = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)]);
const CROWD = [[-62, -44], [4, -62], [66, -34], [-66, 36], [0, 14], [62, 48]];

export const L1 = scenes(1, raw, {
  titles: { "1.1": "An ordinary glass of water?", "1.2": "Same molecules, more space" },
  pages: [["1.2"]],
  when: { "1.2": [2, 3] },
  sounds: [["1.1", 1, "tick"], ["1.1", 3, "low"], ["1.2", 2, "tick"], ["1.2", 3, "confirm"]],
  scenes: {
    "1.1": ({ t, at, on }) => {
      const fall = on(0, 0.3, undefined, 0.9), sink = on(3, 1.2, undefined, 1.6), bob = 9 * Math.sin((t - at(1)) * 2.2) * on(0, 1.2);
      return <><Svg><Ground y={868} to={1800} /><Who x={300} y={564} s={1.16} who="mira" /><Glass x={820} y={608} s={1.45} tint="#a9d8ea" /><Ice x={820} y={200 + 344 * fall + bob * 0.5} turn={-8 + bob * 0.6} />
        <g opacity={on(3)}><Glass x={1430} y={608} s={1.45} tint="#f3d27a" /><circle cx={1430} cy={470 + 290 * sink} r={56} fill="#d9a531" {...line} /></g></Svg>
        <T x={620} y={892} w={400} align="center" size={42} bold color={S.greenInk} o={on(1)}>ice in water floats</T><T x={1130} y={892} w={600} align="center" size={42} bold color={S.redInk} o={on(3, 2)}>wax in melted wax sinks</T></>;
    },
    "1.2": ({ t, on }) => <><Card x={110} y={330} w={440} h={440} o={1} /><Card x={630} y={330} w={440} h={440} o={on(2)} />
      <Svg>{CROWD.map(([x, y], i) => <Molecule key={i} x={330 + x * 1.32 + 5 * Math.sin(t * 2 + i)} y={550 + y * 1.32 + 5 * Math.cos(t * 1.7 + i * 2)} turn={i * 47} />)}<Arrow from={[562, 550]} to={[618, 550]} v={on(2)} color={S.blue} />
        <g opacity={on(2, 0.4)}>{RING.map(([a, b], i) => <Molecule key={i} x={850 + 140 * a} y={550 + 140 * b} turn={i * 60} />)}<circle cx={850} cy={550} r={74} fill="none" stroke={S.yellow} strokeWidth={8} strokeDasharray="16 14" opacity={on(2, 2.2)} /></g></Svg>
      <T x={110} y={250} w={440} align="center" size={44} bold o={on(1)}>liquid: crowded</T><T x={630} y={250} w={440} align="center" size={44} bold o={on(2)}>ice: locked in rings</T><T x={750} y={528} w={200} align="center" size={34} bold color={S.yellowInk} o={on(2, 2.2)}>a hole</T>
      <T x={110} y={830} w={960} align="center" size={50} bold color={S.greenInk} o={on(3)}>same molecules, more space</T></>,
  },
});
