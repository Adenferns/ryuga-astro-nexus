import { useRef } from "react";
import { useClock } from "./useClock";
import { useVisible } from "./useVisible";

type P = { still: boolean };
const A = "hsl(40 40% 74%)";
const W = (o: number) => `rgb(255 255 255 / ${o})`;
const mono = { fontFamily: "JetBrains Mono, monospace" } as const;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const svgProps = { viewBox: "0 0 400 300", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "h-full w-full" } as const;

/* ---------- ECG classifier: a slow heart trace and five classes that take turns lighting ---------- */
// One PQRST beat, 80 units wide, starting at x0 on the baseline y=150.
const beatAt = (x: number) =>
  `H${x + 8}Q${x + 14} 138 ${x + 20} 150H${x + 30}L${x + 33} 156L${x + 37} 82L${x + 41} 172L${x + 45} 150H${x + 54}Q${x + 64} 124 ${x + 74} 150H${x + 80}`;
const traceD = "M0 150" + Array.from({ length: 8 }, (_, i) => beatAt(i * 80)).join("");
const classes = ["NORM", "MI", "STTC", "CD", "HYP"];

export const EcgScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  return (
    <div ref={ref} data-paused={!visible || undefined} className="sc-root h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated ECG trace with five diagnostic classes taking turns">
        <defs>
          <pattern id="sc-ecg-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" stroke={W(0.05)} /></pattern>
          <linearGradient id="sc-ecg-fade" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.12" stopColor="#fff" /><stop offset="0.82" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <mask id="sc-ecg-mask"><rect width="400" height="300" fill="url(#sc-ecg-fade)" /></mask>
        </defs>
        <rect x="14" y="30" width="372" height="190" fill="url(#sc-ecg-grid)" stroke={W(0.12)} rx="6" />
        <path d="M14 150H386" stroke={W(0.08)} />
        <g mask="url(#sc-ecg-mask)"><g className={still ? "" : "sc-ecg"}><path d={traceD} stroke={A} strokeWidth="1.7" /></g></g>
        <text x="24" y="46" fontSize="8" letterSpacing="1.4" fill={W(0.5)} style={mono}>LEAD II · 25 mm/s</text>
        {classes.map((c, i) => (
          <g key={c} transform={`translate(${24 + i * 72} 244)`}>
            <rect width="62" height="26" rx="13" stroke={W(0.25)} />
            {!still && <rect width="62" height="26" rx="13" fill={A} className="sc-cycle" style={{ animationDelay: `${i * 1.2}s` }} />}
            <text x="31" y="17" textAnchor="middle" fontSize="8.5" letterSpacing="1.2" fill={W(0.75)} style={mono}>{c}</text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/* ---------- Smart Shopper: a price falls, crosses the target, and an alert goes out ---------- */
const pts: [number, number][] = [[40, 70], [72, 84], [104, 76], [136, 98], [168, 92], [200, 118], [232, 112], [264, 140], [296, 150], [328, 178], [360, 192]];
const target = 165;
const xc = (() => { const [a, b] = [pts[8], pts[9]]; return a[0] + ((target - a[1]) / (b[1] - a[1])) * (b[0] - a[0]); })();

export const PriceScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 9, still, 7);
  const p = clamp(t / 5.4) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(p)), f = p - i;
  const head: [number, number] = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
  const d = pts.slice(0, i + 1).map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`).join("") + `L${head[0]} ${head[1]}`;
  const crossed = head[0] >= xc;
  const ping = clamp((t - (xc - 40) / 320 * 5.4) / 1.1);
  const out = t > 7.6 ? clamp((9 - t) / 1.4) : 1;
  return (
    <div ref={ref} className="h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated price chart falling through a target and triggering an alert" style={{ opacity: out }}>
        <path d="M40 40V240H370" stroke={W(0.25)} />
        {[100, 160, 220].map((y) => <path key={y} d={`M40 ${y}H370`} stroke={W(0.06)} />)}
        <path d={`M40 ${target}H370`} stroke={A} strokeDasharray="3 5" opacity="0.55" />
        <text x="372" y={target - 5} textAnchor="end" fontSize="8" letterSpacing="1.2" fill={A} style={mono}>TARGET</text>
        <text x="40" y="30" fontSize="8" letterSpacing="1.4" fill={W(0.5)} style={mono}>PRICE HISTORY</text>
        <path d={`${d}L${head[0]} 240L40 240Z`} fill={A} opacity="0.06" stroke="none" />
        <path d={d} stroke={A} strokeWidth="1.8" />
        <circle cx={head[0]} cy={head[1]} r="3.4" fill={A} stroke="none" />
        {crossed && ping < 1 && <circle cx={xc} cy={target} r={4 + ping * 26} stroke={A} opacity={1 - ping} />}
        {crossed && (
          <g opacity={clamp(ping * 2)} transform={`translate(${xc - 66} ${target - 52})`}>
            <rect width="92" height="24" rx="12" fill="#0a0e17" stroke={A} />
            <path d="M14 8h12v8h-12zM14 8l6 5 6-5" stroke={A} strokeWidth="1.2" />
            <text x="34" y="16" fontSize="8" letterSpacing="1" fill={W(0.85)} style={mono}>ALERT SENT</text>
          </g>
        )}
      </svg>
    </div>
  );
};

/* ---------- AeroVision dashboard: the socket drops, polling takes over, reconnect backs off ---------- */
const LANE_WS = 96, LANE_POLL = 196;
export const LinkScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 12, still, 9.8);
  const cx = 30 + clamp(t / 9.6) * 340;
  const out = t > 10.4 ? clamp((12 - t) / 1.6) : 1;
  const seen = (x: number) => cx >= x;
  const polls = Array.from({ length: 8 }, (_, i) => 180 + i * 24);
  return (
    <div ref={ref} className="h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated connection: a WebSocket drops, polling takes over, and reconnect attempts back off" style={{ opacity: out }}>
        <text x="30" y={LANE_WS - 26} fontSize="8" letterSpacing="1.4" fill={W(0.5)} style={mono}>WEBSOCKET</text>
        <text x="30" y={LANE_POLL - 26} fontSize="8" letterSpacing="1.4" fill={W(0.5)} style={mono}>HTTP POLLING</text>
        <path d={`M30 ${LANE_WS}H370M30 ${LANE_POLL}H370`} stroke={W(0.08)} />
        {/* live socket, then the break, then it resumes */}
        <path d={`M30 ${LANE_WS}H${Math.min(cx, 170)}`} stroke={A} strokeWidth="2.2" />
        {seen(170) && <path d={`M164 ${LANE_WS - 6}l12 12M176 ${LANE_WS - 6}l-12 12`} stroke={W(0.9)} />}
        {seen(170) && <text x="170" y={LANE_WS - 16} textAnchor="middle" fontSize="7.5" letterSpacing="1" fill={W(0.7)} style={mono}>CLOSED</text>}
        {[[200, "+1s"], [236, "+2s"], [304, "+4s"]].map(([x, l]) => seen(x as number) && (
          <g key={l as string}>
            <circle cx={x as number} cy={LANE_WS} r="5" stroke={W(0.55)} fill="#0a0e17" />
            <path d={`M${(x as number) - 2.4} ${LANE_WS - 2.4}l4.8 4.8M${(x as number) + 2.4} ${LANE_WS - 2.4}l-4.8 4.8`} stroke={W(0.55)} strokeWidth="1" />
            <text x={x as number} y={LANE_WS + 20} textAnchor="middle" fontSize="7.5" fill={W(0.55)} style={mono}>{l as string}</text>
          </g>
        ))}
        {seen(350) && <><path d={`M350 ${LANE_WS}H${Math.min(cx, 370)}`} stroke={A} strokeWidth="2.2" /><circle cx="350" cy={LANE_WS} r="5" fill={A} /><text x="350" y={LANE_WS - 16} textAnchor="middle" fontSize="7.5" letterSpacing="1" fill={A} style={mono}>OPEN</text></>}
        {/* polling keeps the data flowing in the meantime */}
        {polls.filter(seen).map((x) => <path key={x} d={`M${x} ${LANE_POLL - 9}V${LANE_POLL + 9}`} stroke={A} strokeWidth="1.6" />)}
        {seen(186) && <text x="180" y={LANE_POLL + 28} fontSize="7.5" letterSpacing="1" fill={W(0.55)} style={mono}>FALLBACK</text>}
        <path d={`M${cx} 56V236`} stroke={A} opacity="0.35" />
      </svg>
    </div>
  );
};

/* ---------- Logic analyzer: I2C, UART and SPI scrolling past a trigger ---------- */
const wave = (bits: [0 | 1, number][], y: number, h = 18) => {
  let x = 0, d = `M0 ${bits[0][0] ? y : y + h}`;
  bits.forEach(([b, w], i) => { const yy = b ? y : y + h; if (i) d += `V${yy}`; d += `H${x + w}`; x += w; });
  return d;
};
const rep = (s: [0 | 1, number][], n = 1): [0 | 1, number][] => Array.from({ length: n }, () => s).flat();
const clock = (n: number, w: number): [0 | 1, number][] => rep([[1, w / 2], [0, w / 2]], n);
const lanes = [
  { name: "SCL", y: 40, bits: [[1, 24], ...clock(9, 16), [1, 48], ...clock(9, 16), [1, 40]] as [0 | 1, number][] },
  { name: "SDA", y: 100, bits: [[1, 20], [0, 4], [0, 16], [1, 16], [0, 16], [1, 16], [1, 16], [0, 16], [0, 16], [1, 16], [0, 16], [1, 48], [0, 16], [1, 16], [1, 16], [0, 16], [1, 16], [0, 16], [0, 16], [1, 16], [1, 16], [0, 16], [1, 40]] as [0 | 1, number][] },
  { name: "TX", y: 160, bits: [[1, 30], [0, 12], [1, 12], [0, 12], [1, 12], [0, 12], [0, 12], [1, 12], [0, 12], [1, 12], [1, 40], [0, 12], [0, 12], [1, 12], [1, 12], [0, 12], [1, 12], [0, 12], [0, 12], [1, 12], [1, 62]] as [0 | 1, number][] },
  { name: "SCLK", y: 220, bits: [[0, 30], ...clock(8, 10), [0, 60], ...clock(8, 10), [0, 110]] as [0 | 1, number][] },
];
const decode: [number, number, string][] = [[40, 92, "0x3C"], [250, 92, "0x68"], [60, 152, "0x41"], [268, 152, "0x7E"]];

export const BusScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const frame = (dx: number) => (
    <g transform={`translate(${dx} 0)`}>
      {lanes.map((l) => <path key={l.name} d={wave(l.bits, l.y)} stroke={l.name === "SDA" || l.name === "TX" ? A : W(0.6)} strokeWidth="1.5" />)}
      {decode.map(([x, y, s]) => <text key={s} x={x} y={y} fontSize="7.5" letterSpacing="1" fill={A} style={mono}>{s}</text>)}
    </g>
  );
  return (
    <div ref={ref} data-paused={!visible || undefined} className="sc-root h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated logic analyzer showing I2C, UART and SPI signals">
        <defs>
          <linearGradient id="sc-bus-fade" x1="0" x2="1"><stop offset="0.14" stopColor="#fff" stopOpacity="0" /><stop offset="0.24" stopColor="#fff" /><stop offset="0.94" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <mask id="sc-bus-mask"><rect width="400" height="300" fill="url(#sc-bus-fade)" /></mask>
        </defs>
        {lanes.map((l) => <path key={l.name} d={`M14 ${l.y + 9}H386`} stroke={W(0.05)} strokeDasharray="2 6" />)}
        <g mask="url(#sc-bus-mask)"><g className={still ? "" : "sc-bus"}>{frame(0)}{frame(400)}</g></g>
        {lanes.map((l) => <text key={l.name} x="18" y={l.y + 13} fontSize="9" letterSpacing="1.4" fill={W(0.7)} style={mono}>{l.name}</text>)}
        <path d="M110 22V262" stroke={A} strokeDasharray="2 4" opacity="0.5" />
        <text x="114" y="276" fontSize="7.5" letterSpacing="1.2" fill={A} style={mono}>TRIG</text>
      </svg>
    </div>
  );
};
