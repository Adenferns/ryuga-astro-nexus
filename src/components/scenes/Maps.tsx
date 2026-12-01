import { useRef } from "react";
import { useClock } from "./useClock";
import { useVisible } from "./useVisible";

type P = { still: boolean };
const A = "hsl(40 40% 74%)";
const W = (o: number) => `rgb(255 255 255 / ${o})`;
const mono = { fontFamily: "JetBrains Mono, monospace" } as const;
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const svgProps = { viewBox: "0 0 400 300", fill: "none", strokeLinecap: "round", strokeLinejoin: "round", className: "h-full w-full" } as const;

/** Walks a polyline; p in 0..1 gives the point, the heading (degrees from north) and the vertices passed. */
const walk = (v: [number, number][], p: number) => {
  const lens = v.slice(1).map((q, i) => Math.hypot(q[0] - v[i][0], q[1] - v[i][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  let d = clamp(p) * total, i = 0;
  while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
  const f = lens[i] ? d / lens[i] : 0, [a, b] = [v[i], v[i + 1]];
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, seg: i, hdg: (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI };
};

/* ---------- AgriVision: a drone sweeps the crop rows, weeds are found, then become a spray map ---------- */
const lane: [number, number][] = [[60, 52], [60, 244], [116, 244], [116, 52], [172, 52], [172, 244], [228, 244], [228, 52], [284, 52], [284, 244], [340, 244]];
const weeds: [number, number][] = [[68, 96], [54, 188], [112, 140], [124, 210], [166, 82], [180, 172], [222, 120], [236, 224], [278, 70], [290, 160], [330, 232], [196, 236]];
const sweptAt = (x: number, y: number) => { // how far along the flight path this weed is passed
  let best = 0, bd = 1e9;
  for (let s = 0; s <= 200; s++) { const q = walk(lane, s / 200), dd = Math.hypot(q.x - x, q.y - y); if (dd < bd) { bd = dd; best = s / 200; } }
  return best;
};
const weedAt = weeds.map(([x, y]) => sweptAt(x, y));

export const FieldScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 13, still, 10.5);
  const p = clamp(t / 8.6);
  const me = walk(lane, p);
  const trail = lane.slice(0, me.seg + 1).map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("") + `L${me.x} ${me.y}`;
  const zones = new Set(weeds.map(([x, y]) => `${Math.floor(x / 20)},${Math.floor(y / 20)}`));
  const spray = clamp((t - 9) / 0.8) * (t > 12 ? clamp((13 - t) / 1) : 1);
  return (
    <div ref={ref} className="h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated crop field: a drone sweeps the rows, detects weeds and produces a spray map">
        <rect x="40" y="34" width="320" height="226" rx="6" stroke={W(0.2)} />
        {Array.from({ length: 23 }, (_, i) => <path key={i} d={`M${48 + i * 14} 40V254`} stroke={W(0.07)} />)}
        {[...zones].map((z) => { const [cx, cy] = z.split(",").map(Number); return <rect key={z} x={cx * 20} y={cy * 20} width="20" height="20" fill={A} stroke={A} fillOpacity={0.22 * spray} strokeOpacity={0.6 * spray} />; })}
        <path d={trail} stroke={A} strokeWidth="1.4" opacity="0.55" strokeDasharray="1 4" />
        {weeds.map(([x, y], i) => {
          const seen = p >= weedAt[i], fresh = p - weedAt[i];
          return seen ? (
            <g key={i}>
              <path d={`M${x - 3} ${y - 3}l6 6M${x + 3} ${y - 3}l-6 6`} stroke={A} strokeWidth="1.4" />
              {fresh < 0.04 && <rect x={x - 9} y={y - 9} width="18" height="18" stroke={A} opacity={1 - fresh / 0.04} />}
            </g>
          ) : null;
        })}
        {/* the drone: a small cross frame with four rotors */}
        <g transform={`translate(${me.x} ${me.y})`} opacity={t > 8.8 ? clamp((9.4 - t) / 0.6) : 1}>
          <path d="M-8 -8L8 8M8 -8L-8 8" stroke={W(0.8)} />
          {[[-8, -8], [8, -8], [-8, 8], [8, 8]].map(([dx, dy]) => <circle key={`${dx}${dy}`} cx={dx} cy={dy} r="4" stroke={A} />)}
          <rect x="-3" y="-3" width="6" height="6" rx="1.5" fill="#0a0e17" stroke={W(0.8)} />
        </g>
        <text x="40" y="278" fontSize="8" letterSpacing="1.4" fill={W(0.55)} style={mono}>{spray > 0.2 ? "SPRAY ZONES" : "SCANNING ROWS"}</text>
        <text x="360" y="278" textAnchor="end" fontSize="8" letterSpacing="1.2" fill={A} style={mono}>{weeds.filter((_, i) => p >= weedAt[i]).length} / {weeds.length} WEEDS</text>
      </svg>
    </div>
  );
};

/* ---------- Ground control station: waypoints, a flight path and an artificial horizon ---------- */
const wps: [number, number][] = [[44, 220], [96, 116], [160, 168], [226, 70], [256, 206]];
const pad3 = (n: number) => String(Math.round(n)).padStart(3, "0");

export const GcsScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 15, still, 9);
  const p = clamp(t / 12);
  const me = walk(wps, p);
  const trail = wps.slice(0, me.seg + 1).map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("") + `L${me.x} ${me.y}`;
  const roll = Math.sin(t * 0.9) * 14, pitch = Math.cos(t * 0.65) * 7;
  const hdg = (me.hdg + 360) % 360;
  return (
    <div ref={ref} className="h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated ground control display: a drone flies a waypoint route beside an artificial horizon">
        <defs><clipPath id="sc-gcs-adi"><circle cx="336" cy="86" r="38" /></clipPath></defs>
        <rect x="14" y="14" width="258" height="272" rx="8" stroke={W(0.2)} />
        {[60, 106, 152, 198, 244].map((v) => <path key={v} d={`M${v} 14V286M14 ${v + 8}H272`} stroke={W(0.05)} />)}
        <path d="M30 250C60 200 110 230 140 190S210 130 262 170M30 70C70 40 120 70 150 50S220 20 262 60M60 150C90 120 130 140 160 112" stroke={W(0.09)} />
        <path d={wps.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")} stroke={W(0.22)} strokeDasharray="3 5" />
        <path d={trail} stroke={A} strokeWidth="1.8" />
        {wps.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="6" fill={me.seg >= i ? A : "#0a0e17"} stroke={A} />
            <text x={x + 10} y={y - 8} fontSize="7.5" letterSpacing="1" fill={W(0.6)} style={mono}>WP{i + 1}</text>
          </g>
        ))}
        <g transform={`translate(${me.x} ${me.y}) rotate(${me.hdg})`}><path d="M0 -9L6 7L0 4L-6 7Z" fill="#0a0e17" stroke={W(0.9)} strokeWidth="1.3" /></g>
        <text x="24" y="30" fontSize="8" letterSpacing="1.4" fill={W(0.45)} style={mono}>SIM · ROUTE</text>
        {/* artificial horizon */}
        <circle cx="336" cy="86" r="38" stroke={W(0.35)} />
        <g clipPath="url(#sc-gcs-adi)"><g transform={`rotate(${roll} 336 86) translate(0 ${pitch})`}>
          <rect x="280" y="20" width="112" height="66" fill={W(0.05)} /><rect x="280" y="86" width="112" height="66" fill={W(0.14)} />
          <path d="M280 86H392" stroke={A} strokeWidth="1.4" />
          {[-12, 12].map((o) => <path key={o} d={`M322 ${86 + o}H350`} stroke={W(0.4)} />)}
        </g></g>
        <path d="M318 86H330L336 92L342 86H354" stroke={W(0.9)} strokeWidth="1.4" />
        {[["HDG", `${pad3(hdg)}°`], ["ALT", `${Math.round(60 + p * 70)} m`], ["SPD", `${(9 + Math.sin(t) * 1.5).toFixed(1)} m/s`], ["WP", `${Math.min(wps.length, me.seg + 2)} / ${wps.length}`]].map(([k, v], i) => (
          <g key={k} transform={`translate(292 ${150 + i * 28})`}>
            <text fontSize="7.5" letterSpacing="1.4" fill={W(0.45)} style={mono}>{k}</text>
            <text y="13" fontSize="11" fill={W(0.9)} style={mono}>{v}</text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/* ---------- Crew: four people, three companies, one hub ---------- */
const nodes = [
  { n: "Aden", c: "Endure Technologies", x: 66, y: 74 }, { n: "Snidon", c: "Endure Technologies", x: 66, y: 226 },
  { n: "Yash", c: "Savir Power & Automation", x: 334, y: 74 }, { n: "Alister", c: "Delga.ai · San Francisco", x: 334, y: 226 },
];
const links = nodes.map((nd) => `M${nd.x} ${nd.y}L200 150`);
const flows: [string, number, number, boolean][] = [[links[0], 4.2, 0, false], [links[1], 5.1, 1.1, true], [links[2], 4.6, 0.6, false], [links[3], 5.6, 1.9, true], ["M66 74L66 226", 6.4, 0.3, false], [links[2], 5.4, 2.8, true], [links[0], 5, 2.2, true]];

export const MeshScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  return (
    <div ref={ref} data-paused={!visible || undefined} className="sc-root h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated network: four crew members connected through a central hub">
        {[44, 84].map((r, i) => <circle key={r} cx="200" cy="150" r={r} stroke={W(0.07)} className={still ? "" : "sc-breathe"} style={{ animationDelay: `${i * 1.6}s` }} />)}
        {links.map((d) => <path key={d} d={d} stroke={W(0.18)} />)}
        <path d="M66 74L66 226" stroke={A} opacity="0.4" strokeDasharray="2 5" />
        {!still && flows.map(([d, dur, delay, rev], i) => (
          <circle key={i} r="2.8" fill={A} className="sc-flow" style={{ offsetPath: `path("${d}")`, animationDuration: `${dur}s`, animationDelay: `${delay}s`, animationDirection: rev ? "reverse" : "normal" }} />
        ))}
        <circle cx="200" cy="150" r="26" fill="#0a0e17" stroke={A} />
        <text x="200" y="154" textAnchor="middle" fontSize="11" letterSpacing="1.6" fill={A} style={{ fontFamily: "Instrument Serif, serif", fontStyle: "italic" }}>Ryuga</text>
        {nodes.map((nd) => (
          <g key={nd.n}>
            <circle cx={nd.x} cy={nd.y} r="20" fill="#0a0e17" stroke={W(0.55)} />
            <text x={nd.x} y={nd.y + 6} textAnchor="middle" fontSize="17" fill={W(0.92)} style={{ fontFamily: "Instrument Serif, serif" }}>{nd.n[0]}</text>
            <text x={nd.x} y={nd.y + 36} textAnchor="middle" fontSize="9" letterSpacing="1" fill={W(0.85)} style={mono}>{nd.n.toUpperCase()}</text>
            <text x={nd.x} y={nd.y + 47} textAnchor="middle" fontSize="6.4" letterSpacing="0.6" fill={W(0.45)} style={mono}>{nd.c}</text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/* ---------- 404: a radar that cannot find the page ---------- */
const blips: [number, number][] = [[262, 98], [140, 190], [232, 206]];
const blipDelay = ([x, y]: [number, number]) => ((Math.atan2(x - 200, -(y - 150)) * 180) / Math.PI + 360) % 360 / 360 * 6;

export const RadarScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  return (
    <div ref={ref} data-paused={!visible || undefined} className="sc-root h-full w-full">
      <svg {...svgProps} role="img" aria-label="Animated radar sweeping with no contact">
        {[40, 80, 120].map((r) => <circle key={r} cx="200" cy="150" r={r} stroke={W(0.14)} />)}
        <path d="M200 26V274M76 150H324" stroke={W(0.1)} />
        <path d="M200 150L318 82M200 150L82 82M200 150L318 218M200 150L82 218" stroke={W(0.05)} />
        <g className={still ? "" : "sc-radar"}>
          <path d="M200 150L200 30A120 120 0 0 1 266 50Z" fill={A} opacity="0.14" />
          <path d="M200 150V30" stroke={A} strokeWidth="1.4" />
        </g>
        {blips.map((b) => <circle key={b.join()} cx={b[0]} cy={b[1]} r="3.4" fill={A} className={still ? "" : "sc-blip"} style={{ animationDelay: `${blipDelay(b)}s`, opacity: still ? 0.5 : 0 }} />)}
        <text x="24" y="34" fontSize="9" letterSpacing="1.6" fill={W(0.6)} style={mono}>ERR 404</text>
        <text x="376" y="284" textAnchor="end" fontSize="9" letterSpacing="2" fill={A} className={still ? "" : "sc-blink"} style={mono}>NO CONTACT</text>
      </svg>
    </div>
  );
};

/* ---------- Gallery: a camera iris that opens and closes, with a focus lock and a frame counter ---------- */
export const ApertureScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const t = useClock(ref, 60, still, 4);
  const o = 0.5 + 0.5 * Math.sin(t * 0.95);
  const r = 30 + 46 * o;
  const rot = t * 7;
  const hex = Array.from({ length: 6 }, (_, i) => { const a = ((rot + i * 60) * Math.PI) / 180; return [150 + Math.sin(a) * r, 150 - Math.cos(a) * r] as const; });
  const lock = (t % 3.2) / 3.2;
  const box = 34 - 12 * Math.min(1, lock * 2.4);
  return (
    <div ref={ref} className="h-full w-full">
      <svg viewBox="-20 -26 340 360" fill="none" strokeLinecap="round" strokeLinejoin="round" className="h-full w-full" role="img" aria-label="Animated camera aperture opening and closing with a focus lock">
        <defs>
          <linearGradient id="sc-cam-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.07" /><stop offset="1" stopColor="#fff" stopOpacity="0.015" /></linearGradient>
        </defs>
        {/* camera body: rounded box, prism hump, shutter button, bezel and corner screws */}
        <path d="M104 26L114 8H186L196 26" stroke={W(0.3)} fill="url(#sc-cam-body)" />
        <rect x="222" y="13" width="36" height="13" rx="5" stroke={W(0.3)} />
        <rect x="10" y="26" width="280" height="266" rx="44" fill="url(#sc-cam-body)" stroke={W(0.34)} strokeWidth="1.4" />
        <rect x="18" y="34" width="264" height="250" rx="37" stroke={W(0.1)} />
        {[[34, 50], [266, 50], [34, 268], [266, 268]].map(([x, y]) => <g key={`${x}${y}`} stroke={W(0.3)}><circle cx={x} cy={y} r="3.2" /><path d={`M${x - 1.6} ${y}h3.2`} strokeWidth="0.8" /></g>)}
        {/* the lens, scaled to sit inside the body */}
        <g transform="translate(150 158) scale(0.82) translate(-150 -150)">
          <circle cx="150" cy="150" r="132" stroke={W(0.3)} strokeWidth="1.4" /><circle cx="150" cy="150" r="124" stroke={W(0.1)} />
          {[...Array(48)].map((_, i) => { const a = (i * 7.5 * Math.PI) / 180; return <path key={i} d={`M${150 + Math.sin(a) * 128} ${150 - Math.cos(a) * 128}l${Math.sin(a) * 4} ${-Math.cos(a) * 4}`} stroke={W(0.16)} />; })}
          {hex.map(([x, y], i) => { const a = ((rot + i * 60 + 62) * Math.PI) / 180; return <path key={i} d={`M${x} ${y}L${150 + Math.sin(a) * 120} ${150 - Math.cos(a) * 120}`} stroke={W(0.55)} />; })}
          <path d={`M${hex.map(([x, y]) => `${x} ${y}`).join("L")}Z`} stroke={A} strokeWidth="1.6" fill={A} fillOpacity="0.05" />
          <g transform="translate(150 150)" stroke={lock > 0.42 ? A : W(0.6)}><path d={`M${-box} ${-box + 8}v-8h8M${box - 8} ${-box}h8v8M${box} ${box - 8}v8h-8M${-box + 8} ${box}h-8v-8`} strokeWidth="1.4" /></g>
        </g>
        <text x="10" y="-6" fontSize="8.5" letterSpacing="1.8" fill={W(0.6)} style={mono}>FRAME {String(Math.floor(t * 1.6) % 30 + 1).padStart(2, "0")} / 30</text>
        <text x="150" y="318" textAnchor="middle" fontSize="8.5" letterSpacing="1.8" fill={W(0.7)} style={mono}>f/{(1.8 + (1 - o) * 13).toFixed(1)}  ·  1/250</text>
        <circle cx="283" cy="-9" r="3" fill={A} opacity={lock > 0.42 ? 1 : 0.25} stroke="none" /><text x="274" y="-6" textAnchor="end" fontSize="8.5" letterSpacing="1.8" fill={W(0.45)} style={mono}>AF</text>
      </svg>
    </div>
  );
};
