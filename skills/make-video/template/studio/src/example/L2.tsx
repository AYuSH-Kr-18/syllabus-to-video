import React from "react";
import raw from "../../public/example/timings-2.json";
import { Cloud, Ground, S, Scales, Svg, T, line } from "../story/Draw";
import { Think } from "../story/Think";
import { scenes } from "./Kit";

const Block: React.FC<{ fill: string }> = ({ fill }) => <rect x={-55} y={-104} width={110} height={104} rx={12} fill={fill} {...line} />;
const Fish: React.FC<{ x: number; y: number; flip?: boolean; color?: string }> = ({ x, y, flip, color = S.yellow }) => <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}><path d="M-62 0 L-116 -36 V36Z" fill={color} {...line} /><ellipse rx={74} ry={42} fill={color} {...line} /><circle cx={38} cy={-8} r={7} fill="#3a2a2a" /><path d="M42 16 Q54 20 62 10" fill="none" stroke="#3a2a2a" strokeWidth={5} strokeLinecap="round" /></g>;
/** A lake cut open. `ice` from 0 to 1 spreads the lid from the shores. */
const Lake: React.FC<{ ice?: number; children?: React.ReactNode }> = ({ ice = 0, children }) => <><path d="M110 520 H1080 C1040 760 900 890 595 890 C290 890 150 760 110 520Z" fill="#8cc4da" {...line} />{children}{ice > 0.995 ? <rect data-overlap="ok" x={118} y={506} width={954} height={52} rx={10} fill="#e6f6fb" {...line} /> : ice > 0 && [0, 1].map((r) => <rect key={r} data-overlap="ok" x={r ? 1072 - 478 * ice : 118} y={506} width={478 * ice} height={52} rx={10} fill="#e6f6fb" {...line} />)}</>;

export const L2 = scenes(2, raw, {
  titles: { "2.1": "Lighter for its size", "2.2": "A lid for the lake" },
  pages: [["2.1", "2.2"]],
  when: { "2.1": [0], "2.2": [1] },
  sounds: [["2.1", 1, "confirm"], ["2.1", 3, "low"], ["2.2", 0, "confirm"], ["2.2", 3, "bell"]],
  scenes: {
    "2.1": ({ t, at, on, off }) => <><div style={{ opacity: off(2) }}><Svg><Ground /><Scales x={595} y={690} s={1.1} tilt={on(0, 0.8, undefined, 1.2)} left={<Block fill="#e6f6fb" />} right={<Block fill="#8cc4da" />} /></Svg><T x={250} y={330} w={270} align="center" size={44} bold>ice</T><T x={670} y={330} w={270} align="center" size={44} bold>water</T><T x={110} y={210} w={960} align="center" size={48} bold color={S.greenInk} o={on(1)}>lighter, so it floats</T></div>
      <div style={{ opacity: on(2) }}><Svg><Lake /><Fish x={480} y={720} /></Svg><T x={110} y={240} w={960} align="center" size={50} bold o={on(3)}>ice at the top, or at the bottom?</T><Think t={t} from={at(3) + 3.4} secs={4} x={430} y={370} text="Your guess?" /></div></>,
    "2.2": ({ t, at, on }) => { const swim = (t - at(0)) * 0.5; return <><Svg><Cloud x={300} y={260} s={1.1} o={on(1)} /><Cloud x={860} y={230} s={1.3} o={on(1, 0.4)} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={190 + i * 135} cy={340 + ((t * 60 + i * 47) % 150)} r={8} fill={S.card} {...line} strokeWidth={3} opacity={on(1, 0.8)} />)}
        <Lake ice={on(0, 0, undefined, 1.6)}><Fish x={560 + 190 * Math.sin(swim)} y={636} flip={Math.cos(swim) < 0} /><Fish x={600 - 150 * Math.sin(swim + 1)} y={750} flip={Math.cos(swim + 1) > 0} color={S.red} /></Lake></Svg>
        <T x={380} y={512} w={430} align="center" size={32} bold color="#3a2a2a" o={on(1, 0.7)} overlapOk>a lid of ice</T><T x={485} y={822} w={220} align="center" size={40} bold color="#3a2a2a" o={on(2)}>about 4 °C</T><T x={110} y={900} w={960} align="center" size={40} bold color={S.greenInk} o={on(3)}>all because of a pattern full of holes</T></>; },
  },
});
