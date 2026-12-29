import React from "react";
import { during } from "../lib";
import { S } from "./Draw";
/** Quiet ring that empties while the viewer thinks. Keep `y <= 855` when subtitles are on. */
export const Think: React.FC<{ t: number; from: number; secs: number; x?: number; y?: number; text: string }> = ({ t, from, secs, x, y, text }) => {
  const left = 1 - Math.min(1, Math.max(0, (t - from) / secs));
  return (
    <div data-ui="think" style={{ position: x !== undefined || y !== undefined ? "absolute" : "relative", left: x, top: y, flexShrink: 0, display: "flex", alignItems: "center", gap: 28, opacity: during(t, from, from + secs - 0.3) }}>
      <svg width={96} height={96}><circle cx={48} cy={48} r={38} fill={S.card} stroke={S.pale} strokeWidth={10} /><circle cx={48} cy={48} r={38} fill="none" stroke={S.green} strokeWidth={10} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - left} transform="rotate(-90 48 48)" /></svg>
      <div style={{ fontSize: 38, fontWeight: 700, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};
