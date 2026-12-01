import { useEffect, useRef, useState } from "react";
import { useVisible } from "./useVisible";

const T = 12; // seconds per launch
const stars = Array.from({ length: 34 }, (_, i) => {
  const r = (k: number) => ((Math.sin(i * 91.7 + k * 17.3) * 43758.5453) % 1 + 1) % 1;
  return { x: r(1) * 300, y: r(2) * 420, s: 0.6 + r(3) * 1.2 };
});
const A = "hsl(40 40% 74%)";
const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Launch sequence on a loop: countdown, ignition, liftoff, ascent. Every number is simulated. */
export const RocketScene = ({ still }: { still: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const [t, setT] = useState(still ? 7.5 : 0);

  useEffect(() => {
    if (still || !visible) return;
    let raf = 0;
    const start = performance.now() - t * 1000;
    const tick = (now: number) => { setT(((now - start) / 1000) % T); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still, visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const lift = clamp((t - 2) / 4); // 0..1 over the liftoff
  const ground = lift * lift * 460;
  const rocketY = 250 - 90 * (1 - Math.pow(1 - lift, 2));
  const dt = Math.max(0, t - 2.5);
  const dist = 480 * (dt - (1 - Math.exp(-dt))); // stars stream faster as the rocket accelerates
  const shake = t > 2 && t < 3.6 ? Math.sin(t * 90) * 1.3 : 0;
  const flame = (t < 2 ? 12 : 34 + lift * 26) + Math.sin(t * 60) * 4;
  const fade = t > 11 ? 1 - (t - 11) : t < 0.5 ? t * 2 : 1;
  const alt = Math.pow(Math.max(0, t - 2), 2) * 0.38;
  const clock = t < 2 ? `T-0:0${Math.ceil(2 - t)}` : `T+0:${String(Math.floor(t - 2)).padStart(2, "0")}`;

  return (
    <div ref={ref} className="relative h-full w-full">
      <svg viewBox="0 0 300 420" role="img" aria-label="Animated rocket launch with simulated telemetry" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: fade }}>
        {stars.map((s, i) => <circle key={i} cx={s.x} cy={(s.y + dist * s.s * 0.5) % 420} r={s.s} fill="rgb(255 255 255 / 0.7)" stroke="none" opacity={0.35 + s.s * 0.25} />)}
        {dt > 0.4 && <path d={`M150 ${rocketY + 70}V${rocketY + 70 + flame * 3}`} stroke="url(#sc-trail)" strokeWidth="6" opacity={clamp(dt / 2) * 0.5} />}
        <defs>
          <linearGradient id="sc-trail" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={A} /><stop offset="1" stopColor={A} stopOpacity="0" /></linearGradient>
        </defs>
        {/* ground and pad drop away */}
        <g transform={`translate(0 ${ground})`}>
          <path d="M0 330H300" stroke="rgb(255 255 255 / 0.3)" />
          <path d="M118 330v-26M182 330v-26M118 304h64" stroke="rgb(255 255 255 / 0.35)" />
          {[40, 70, 230, 262].map((x) => <path key={x} d={`M${x} 330l-12 16M${x} 330l12 16`} stroke="rgb(255 255 255 / 0.12)" />)}
        </g>
        {/* rocket */}
        <g transform={`translate(${shake} ${rocketY - 250})`}>
          <path d={`M150 ${296 + 0}v${flame * 0.0}`} />
          <path d={`M138 252Q150 ${252 + flame} 162 252Z`} fill={A} opacity="0.85" stroke="none" />
          <path d={`M143 252Q150 ${252 + flame * 0.55} 157 252Z`} fill="#fff" opacity="0.9" stroke="none" />
          <path d="M150 150C164 170 168 200 168 252H132C132 200 136 170 150 150Z" fill="#0c111b" stroke="rgb(255 255 255 / 0.7)" strokeWidth="1.4" />
          <circle cx="150" cy="194" r="8" stroke={A} strokeWidth="1.4" />
          <path d="M132 232L114 262L132 252M168 232L186 262L168 252" fill="#0c111b" stroke="rgb(255 255 255 / 0.7)" strokeWidth="1.4" />
          <path d="M132 218H168" stroke="rgb(255 255 255 / 0.3)" />
        </g>
      </svg>
      <p className="pointer-events-none absolute left-1 top-1 font-mono text-[0.68rem] tracking-[0.18em] text-muted-foreground">
        {clock} <span className="ml-3 text-foreground tabular-nums">ALT {alt.toFixed(1)} km</span>
      </p>
    </div>
  );
};
