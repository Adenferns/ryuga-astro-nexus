import { useRef } from "react";
import { useClock } from "./useClock";

type P = { still: boolean };
const A = "hsl(40 40% 74%)";
const W = (o: number) => `rgb(255 255 255 / ${o})`;
const mono = { fontFamily: "JetBrains Mono, monospace" } as const;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
const win = (t: number, a: number, b: number) => clamp((t - a) / (b - a)); // 0..1 progress between two moments
const svgProps = { viewBox: "0 0 400 300", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "h-full w-full" } as const;

/* ---------- Soldering: the iron heats a joint, wire feeds in, a bead forms, the iron lifts away ---------- */
export const SolderScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 8, still, 6);
  const approach = ease(win(t, 0, 1.3)) * (1 - ease(win(t, 5.4, 6.6)));
  const heat = win(t, 1.1, 2.4) * (1 - win(t, 5.4, 6.8));
  const feed = win(t, 2.4, 3.2) * (1 - win(t, 4.6, 5.3));
  const bead = ease(win(t, 2.9, 4.8));
  const out = t > 7.2 ? 1 - win(t, 7.2, 8) : 1;
  const tipX = 222 + (1 - approach) * 46, tipY = 198 - (1 - approach) * 46;
  const wireEnd = 70 + (206 - 70) * feed;
  return (
    <div ref={ref} className="h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated soldering: an iron heats a joint, solder feeds in and forms a bead" style={{ opacity: out }}>
        <defs><radialGradient id="sc-heat"><stop offset="0" stopColor={A} stopOpacity="0.6" /><stop offset="1" stopColor={A} stopOpacity="0" /></radialGradient></defs>
        {/* board, pad, component lead */}
        <rect x="40" y="220" width="320" height="20" rx="3" fill={W(0.04)} stroke={W(0.35)} />
        <rect x="168" y="214" width="64" height="6" rx="2" fill={A} fillOpacity="0.55" stroke={A} />
        <path d="M200 110V232" stroke={W(0.85)} strokeWidth="3.4" />
        <path d="M190 222V240M210 222V240" stroke={W(0.16)} />
        {/* heat glow */}
        <circle cx="202" cy="206" r="46" fill="url(#sc-heat)" opacity={heat} stroke="none" />
        {/* the bead of solder */}
        <g transform={`translate(200 220) scale(${0.2 + 0.8 * bead} ${bead}) translate(-200 -220)`} opacity={bead > 0.02 ? 1 : 0}>
          <path d="M168 220Q174 192 200 184Q226 192 232 220Z" fill={A} fillOpacity="0.32" stroke={A} strokeWidth="1.6" />
          <path d="M182 206Q190 194 200 191" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.4" />
        </g>
        {/* solder wire */}
        {feed > 0.01 && <path d={`M70 150L${wireEnd} ${150 + (wireEnd - 70) * 0.41}`} stroke={W(0.75)} strokeWidth="2.6" />}
        {feed > 0.01 && <path d="M70 150L40 138" stroke={W(0.35)} strokeWidth="2.6" />}
        {/* flux smoke */}
        {[0, 1, 2].map((k) => { const ph = (t * 0.55 + k / 3) % 1, a = win(t, 2.3, 3) * (1 - win(t, 6, 7)); return <path key={k} d={`M${194 + k * 9} ${196 - ph * 70}q-6 -10 0 -18t0 -18`} stroke={W(0.5)} opacity={Math.sin(Math.PI * ph) * 0.45 * a} />; })}
        {/* the iron */}
        <g transform={`translate(${tipX} ${tipY}) rotate(-42)`}>
          <path d="M0 0L16 -5.5V5.5Z" fill="#0a0e17" stroke={A} strokeWidth="1.4" />
          <rect x="16" y="-8" width="96" height="16" rx="8" fill="#0a0e17" stroke={W(0.6)} />
          <path d="M44 -8V8M52 -8V8" stroke={W(0.28)} />
          <rect x="112" y="-11" width="70" height="22" rx="11" fill="#0a0e17" stroke={W(0.4)} />
        </g>
        <text x="40" y="272" fontSize="8" letterSpacing="1.6" fill={W(0.55)} style={mono}>{t < 2.4 ? "HEAT" : t < 4.8 ? "FEED" : "FINISH"}</text>
      </svg>
    </div>
  );
};

/* ---------- 3D printing: the hot end lays a vase one layer at a time ---------- */
const LAYERS = 40, LH = 4, BED = 250;
const widthAt = (l: number) => 52 + 40 * Math.sin((Math.PI * (l + 4)) / 44) + 14 * Math.sin(l * 0.55);

export const PrintScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 14, still, 11);
  const prog = clamp(t / 10) * LAYERS, cur = Math.min(LAYERS - 1, Math.floor(prog)), frac = prog - cur;
  const done = prog >= LAYERS;
  const sweep = 0.5 - 0.5 * Math.cos(frac * Math.PI * 2); // left-right-left across one layer
  const w = widthAt(cur), nx = 200 - w / 2 + w * sweep, ny = BED - (cur + 1) * LH - 2;
  const out = t > 12.4 ? 1 - win(t, 12.4, 14) : 1;
  return (
    <div ref={ref} className="h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated 3D printer building a vase layer by layer" style={{ opacity: out }}>
        <rect x="90" y={BED} width="220" height="10" rx="3" fill={W(0.05)} stroke={W(0.4)} />
        <path d="M70 36V262M330 36V262M62 44H338" stroke={W(0.22)} strokeWidth="1.4" />
        {Array.from({ length: Math.min(LAYERS, cur + (done ? 0 : 0)) }, (_, l) => {
          const ww = widthAt(l);
          return <rect key={l} x={200 - ww / 2} y={BED - (l + 1) * LH} width={ww} height={LH - 0.6} fill={A} fillOpacity="0.2" stroke={A} strokeOpacity="0.55" strokeWidth="0.6" />;
        })}
        {!done && <rect x={200 - w / 2} y={BED - (cur + 1) * LH} width={Math.max(0, w * sweep)} height={LH - 0.6} fill={A} fillOpacity="0.5" stroke={A} strokeWidth="0.6" />}
        {/* gantry carriage and hot end */}
        {!done && (
          <g>
            <path d={`M${nx} 44V${ny - 22}`} stroke={W(0.3)} strokeDasharray="2 3" />
            <rect x={nx - 12} y={44 - 6} width="24" height="12" rx="3" fill="#0a0e17" stroke={W(0.6)} />
            <rect x={nx - 9} y={ny - 22} width="18" height="16" rx="3" fill="#0a0e17" stroke={W(0.7)} />
            <path d={`M${nx - 6} ${ny - 6}L${nx - 1.5} ${ny + 1}H${nx + 1.5}L${nx + 6} ${ny - 6}Z`} fill="#0a0e17" stroke={A} strokeWidth="1.3" />
            <circle cx={nx} cy={ny + 2} r="2" fill={A} stroke="none" />
          </g>
        )}
        <text x="90" y="284" fontSize="8" letterSpacing="1.6" fill={W(0.55)} style={mono}>LAYER {String(Math.min(LAYERS, cur + (done ? 0 : 1))).padStart(2, "0")} / {LAYERS}</text>
        <text x="310" y="284" textAnchor="end" fontSize="8" letterSpacing="1.4" fill={done ? A : W(0.4)} style={mono}>{done ? "DONE" : "PRINTING"}</text>
      </svg>
    </div>
  );
};

/* ---------- Design: a sketch is drawn, dimensioned, then extruded into a part ---------- */
const outline = "M60 210V90H112V160H236V210Z";
const verts: [number, number][] = [[60, 210], [60, 90], [112, 90], [112, 160], [236, 160], [236, 210]];
const DX = 30, DY = -22;

export const CadScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 13, still, 9);
  const draw = ease(win(t, 0.3, 3.6)), dims = win(t, 3.8, 4.8), ext = ease(win(t, 5.4, 7.4));
  const out = t > 11.2 ? 1 - win(t, 11.2, 13) : 1;
  const phase = t < 3.7 ? "SKETCH" : t < 5.4 ? "DIMENSION" : "EXTRUDE";
  return (
    <div ref={ref} className="h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated design: a bracket sketch is dimensioned and extruded" style={{ opacity: out }}>
        <defs><pattern id="sc-cad-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.9" fill={W(0.12)} /></pattern></defs>
        <rect x="14" y="14" width="372" height="272" rx="8" fill="url(#sc-cad-dots)" stroke={W(0.16)} />
        {/* extrusion: back face, depth edges, shaded front */}
        <g opacity={ext}>
          <path d={outline} transform={`translate(${DX * ext} ${DY * ext})`} stroke={W(0.4)} />
          {verts.map(([x, y], i) => <path key={i} d={`M${x} ${y}L${x + DX * ext} ${y + DY * ext}`} stroke={W(0.28)} />)}
          <path d={outline} fill={A} fillOpacity="0.07" stroke="none" />
        </g>
        <path d={outline} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} stroke={A} strokeWidth="1.8" />
        <circle cx="86" cy="116" r="11" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ease(win(t, 2.6, 3.8))} stroke={A} strokeWidth="1.6" />
        {/* dimensions */}
        <g opacity={dims} stroke={W(0.55)} strokeWidth="1">
          <path d="M60 228H236M60 222V234M236 222V234" /><path d="M42 90V210M36 90H48M36 210H48" />
          <path d="M92 108L70 80" strokeDasharray="2 3" />
          <text x="148" y="244" textAnchor="middle" fontSize="9" fill={W(0.85)} stroke="none" style={mono}>176.0</text>
          <text x="30" y="154" textAnchor="middle" fontSize="9" fill={W(0.85)} stroke="none" style={mono} transform="rotate(-90 30 154)">120.0</text>
          <text x="52" y="76" fontSize="9" fill={A} stroke="none" style={mono}>Ø 22</text>
        </g>
        <path d="M30 262h26M30 262v-24" stroke={W(0.35)} /><text x="60" y="266" fontSize="7" fill={W(0.4)} style={mono}>X</text><text x="26" y="232" fontSize="7" fill={W(0.4)} style={mono}>Z</text>
        <text x="374" y="272" textAnchor="end" fontSize="8" letterSpacing="1.8" fill={A} style={mono}>{phase}</text>
      </svg>
    </div>
  );
};
