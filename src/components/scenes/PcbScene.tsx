import { useRef } from "react";
import { useVisible } from "./useVisible";

// Traces route out of the MCU one after another, then a signal runs along each. Everything loops every 9 s.
const traces = [
  "M150 128H112L92 108V62H44", "M150 144H60", "M150 160H112L92 180V224H44", "M150 176H84L68 192V250",
  "M250 128H288L308 108V62H356", "M250 144H340", "M250 160H288L308 180V224H356", "M250 176H316L332 192V250",
  "M200 110V70H230L246 54V36", "M200 190V230H170L154 246V266",
];
const ends: [number, number][] = [[44, 62], [60, 144], [44, 224], [68, 250], [356, 62], [340, 144], [356, 224], [332, 250], [246, 36], [154, 266]];
const vias: [number, number][] = [[92, 108], [92, 180], [308, 108], [308, 180], [230, 70], [170, 230]];
const labels: [number, number, string][] = [[34, 52, "SDA"], [34, 134, "SCL"], [34, 214, "3V3"], [58, 270, "GND"], [346, 52, "TX"], [346, 134, "RX"], [346, 214, "IO4"], [320, 270, "EN"]];

export const PcbScene = ({ still, label = "ESP32-S3" }: { still: boolean; label?: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  return (
    <div ref={ref} data-paused={!visible || undefined} className="sc-root h-full w-full">
      <svg viewBox="0 0 400 300" role="img" aria-label="Animated circuit board: traces route out of a microcontroller and signals run along them" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <rect x="14" y="14" width="372" height="272" rx="10" stroke="rgb(255 255 255 / 0.22)" />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={i % 2 ? 376 : 24} cy={i < 2 ? 24 : 276} r="3" stroke="rgb(255 255 255 / 0.25)" />)}
        {/* chip */}
        <rect x="150" y="110" width="100" height="80" rx="4" fill="rgb(255 255 255 / 0.035)" stroke="rgb(255 255 255 / 0.55)" />
        <circle cx="160" cy="120" r="2" fill="hsl(40 40% 74%)" stroke="none" />
        {[128, 144, 160, 176].map((y) => <path key={y} d={`M144 ${y}h6M250 ${y}h6`} stroke="rgb(255 255 255 / 0.55)" />)}
        {[0, 1].map((i) => <path key={i} d={`M${i ? 214 : 186} 104v6M${i ? 214 : 186} 190v6`} stroke="rgb(255 255 255 / 0.55)" />)}
        <text x="200" y="154" textAnchor="middle" fontSize="9" letterSpacing="1.2" fill="rgb(255 255 255 / 0.6)" stroke="none" fontFamily="JetBrains Mono, monospace">{label}</text>
        {/* traces: drawn in sequence */}
        {traces.map((d, i) => (
          <g key={d}>
            <path d={d} stroke="rgb(255 255 255 / 0.10)" strokeWidth="1.2" />
            <path d={d} pathLength={1} className={still ? "" : "sc-route"} style={{ animationDelay: `${i * 0.32}s` }} stroke="hsl(40 40% 74%)" strokeWidth="1.6" />
            <circle cx={ends[i][0]} cy={ends[i][1]} r="4.2" stroke="rgb(255 255 255 / 0.4)" />
            {!still && <circle r="2.6" fill="hsl(40 40% 74%)" stroke="none" className="sc-pulse" style={{ offsetPath: `path("${d}")`, animationDelay: `${i * 0.32}s` }} />}
          </g>
        ))}
        {vias.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.4" fill="#0a0e17" stroke="hsl(40 40% 74%)" strokeWidth="1" />)}
        {labels.map(([x, y, t]) => <text key={t} x={x} y={y} fontSize="7.5" letterSpacing="1" fill="rgb(255 255 255 / 0.4)" stroke="none" fontFamily="JetBrains Mono, monospace">{t}</text>)}
      </svg>
    </div>
  );
};
