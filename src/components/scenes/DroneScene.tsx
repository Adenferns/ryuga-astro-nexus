import { useRef } from "react";
import { useVisible } from "./useVisible";

const A = "hsl(40 40% 74%)";
const W = "rgb(255 255 255 / 0.5)";
const brackets: [number, number, number][] = [[126, 246, 0], [238, 232, 1.4], [184, 268, 2.8]];

// A quadcopter hovering over a grid, its camera cone sweeping the ground and picking out targets.
export const DroneScene = ({ still }: { still: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  return (
    <div ref={ref} data-paused={!visible || undefined} className="sc-root h-full w-full">
      <svg viewBox="0 0 400 300" role="img" aria-label="Animated drone hovering above a grid, its camera scanning the ground" className="h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* ground grid in perspective */}
        {[214, 230, 250, 276].map((y) => <path key={y} d={`M0 ${y}H400`} stroke="rgb(255 255 255 / 0.10)" />)}
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M200 196L${i * 50} 300`} stroke="rgb(255 255 255 / 0.08)" />)}
        {/* camera cone and sweep */}
        <path d="M200 112L96 296H304Z" fill={A} className={still ? "" : "sc-cone"} opacity="0.07" stroke="none" />
        <path d="M200 112L96 296M200 112L304 296" stroke={A} opacity="0.28" strokeDasharray="2 5" />
        {!still && <path d="M120 0H280" stroke={A} strokeWidth="1.4" className="sc-sweep" opacity="0.7" />}
        {brackets.map(([x, y, d]) => (
          <path key={x} d={`M${x} ${y + 8}v-8h8M${x + 28} ${y}h8v8M${x + 36} ${y + 22}v8h-8M${x + 8} ${y + 30}h-8v-8`} stroke={A} strokeWidth="1.3" className={still ? "" : "sc-detect"} style={{ animationDelay: `${d}s` }} />
        ))}
        {/* drone */}
        <g className={still ? "" : "sc-hover"}>
          <path d="M150 90H250" stroke={W} strokeWidth="2" />
          <path d="M172 84H228" stroke="rgb(255 255 255 / 0.28)" strokeWidth="1.6" />
          <path d="M150 90v-8M250 90v-8M172 84v-6M228 84v-6" stroke={W} />
          {[150, 250, 172, 228].map((x, i) => (
            <ellipse key={x} cx={x} cy={i < 2 ? 80 : 76} rx={i < 2 ? 22 : 16} ry="3" fill="rgb(255 255 255 / 0.12)" stroke={W} className={still ? "" : "sc-rotor"} style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${i * 0.03}s` }} />
          ))}
          <rect x="184" y="86" width="32" height="18" rx="6" fill="#0a0e17" stroke={W} strokeWidth="1.4" />
          <circle cx="200" cy="108" r="4" fill="#0a0e17" stroke={A} strokeWidth="1.4" />
          <path d="M190 104v6M210 104v6M186 110h-6M214 110h6" stroke={W} />
        </g>
      </svg>
    </div>
  );
};
