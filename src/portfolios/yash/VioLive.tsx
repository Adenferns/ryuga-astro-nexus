import { useEffect, useRef } from "react";

/* Live visual-odometry simulation: a camera view tracking features on the left, the flown path against
   the estimated path on the right. Everything is generated here; the readout says so. */

const N = 160;
const world = Array.from({ length: N }, (_, i) => {
  const r = (k: number) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1; // fixed pseudo-random layout
  return { x: r(1) * 400, y: r(2) * 400, bad: i % 7 === 0 }; // every 7th point is a moving object: RANSAC rejects it
});
const AMBER = "hsl(40 40% 74%)";

export const VioLive = ({ still }: { still: boolean }) => {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    let W = 0, H = 0, raf = 0, visible = true, t = still ? 18 : 0, last = performance.now();
    const trail: { x: number; y: number; ex: number; ey: number }[] = [];
    let bx = 0, by = 0, lastPush = -1; // accumulated drift of the estimate; time of the last trail sample

    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const pos = (s: number) => ({ x: 200 + 130 * Math.sin(0.33 * s) + 40 * Math.sin(0.9 * s), y: 200 + 100 * Math.sin(0.21 * s + 1) });

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!still) t += dt;
      const p = pos(t), q = pos(t - 0.05);
      bx += (Math.sin(t * 1.7) * 0.05 + 0.04) * dt * 60; by += (Math.cos(t * 1.3) * 0.04 + 0.02) * dt * 60;
      if (t % 9 < dt) { bx *= 0.15; by *= 0.15; } // a loop closure pulls the estimate back
      if (t - lastPush >= 0.09) { lastPush = t; trail.push({ x: p.x, y: p.y, ex: p.x + bx, ey: p.y + by }); if (trail.length > 200) trail.shift(); } // sampled by sim time, so the trail is ~18 s long at any frame rate

      ctx.clearRect(0, 0, W, H);
      const cw = Math.min(W * 0.47, H * 0.9), ch = cw * 0.75, cx = W * 0.03, cy = (H - ch) / 2;

      // camera view
      ctx.save(); ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.clip();
      ctx.fillStyle = "rgb(255 255 255 / 0.03)"; ctx.fillRect(cx, cy, cw, ch);
      let feats = 0, inl = 0;
      for (const w of world) {
        const sx = cx + cw / 2 + (((w.x - p.x + 600) % 400) - 200) * (cw / 190);
        const sy = cy + ch / 2 + (((w.y - p.y + 600) % 400) - 200) * (cw / 190);
        if (sx < cx + 4 || sx > cx + cw - 4 || sy < cy + 4 || sy > cy + ch - 4) continue;
        feats++;
        const fx = (p.x - q.x) * (cw / 190) * 6, fy = (p.y - q.y) * (cw / 190) * 6;
        ctx.strokeStyle = w.bad ? "rgb(255 255 255 / 0.25)" : AMBER; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 1;
        if (w.bad) { ctx.beginPath(); ctx.moveTo(sx - 3, sy - 3); ctx.lineTo(sx + 3, sy + 3); ctx.moveTo(sx + 3, sy - 3); ctx.lineTo(sx - 3, sy + 3); ctx.stroke(); }
        else { inl++; ctx.beginPath(); ctx.arc(sx, sy, 2, 0, 7); ctx.fill(); ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + fx, sy + fy); ctx.stroke(); ctx.globalAlpha = 1; }
      }
      ctx.restore();
      ctx.strokeStyle = "rgb(255 255 255 / 0.22)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.stroke();

      // path panel: fit the whole loop
      const mx = cx + cw + W * 0.05, mw = W - mx - W * 0.03, s = Math.min(mw / 330, (H * 0.8) / 240), ox = mx + mw / 2 - 200 * s, oy = H / 2 - 200 * s;
      const P = (x: number, y: number) => [ox + x * s, oy + y * s] as const;
      const line = (key: "x" | "ex", ykey: "y" | "ey", col: string, w: number) => {
        ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
        trail.forEach((pt, i) => { const [a, b] = P(pt[key], pt[ykey]); if (i) ctx.lineTo(a, b); else ctx.moveTo(a, b); }); ctx.stroke();
      };
      line("x", "y", "rgb(255 255 255 / 0.3)", 1); line("ex", "ey", AMBER, 1.6);
      const e = P(p.x + bx, p.y + by), g = P(p.x, p.y), drift = Math.hypot(bx, by);
      ctx.strokeStyle = "hsl(40 40% 74% / 0.4)"; ctx.beginPath(); ctx.arc(e[0], e[1], 4 + drift * s * 0.6, 0, 7); ctx.stroke();
      ctx.fillStyle = AMBER; ctx.beginPath(); ctx.arc(e[0], e[1], 3.4, 0, 7); ctx.fill();
      ctx.fillStyle = "rgb(255 255 255 / 0.55)"; ctx.beginPath(); ctx.arc(g[0], g[1], 2.2, 0, 7); ctx.fill();

      // readout
      ctx.font = "500 10px 'JetBrains Mono', monospace"; ctx.fillStyle = "rgb(255 255 255 / 0.62)"; ctx.textBaseline = "alphabetic";
      const small = W < 420; // phones: fewer words so the two readouts never meet
      ctx.fillText(small ? `tracked ${feats} · inliers ${inl}` : `tracked ${feats}  inliers ${inl}  rejected ${feats - inl}`, cx, cy + ch + 18);
      ctx.fillText(small ? `drift ${(drift * 0.1).toFixed(2)} m` : `drift ${(drift * 0.1).toFixed(2)} m   est ${((p.x + bx - 200) * 0.1).toFixed(1)}, ${((p.y + by - 200) * 0.1).toFixed(1)} m`, mx, cy + ch + 18);
      ctx.fillStyle = "rgb(255 255 255 / 0.35)"; ctx.fillText("SIMULATION", cx, cy - 10); ctx.fillText("ESTIMATE vs FLOWN", mx, cy - 10);
      if (!still && visible) raf = requestAnimationFrame(frame);
    };

    size();
    const ro = new ResizeObserver(() => { size(); if (still) frame(performance.now()); }); ro.observe(cv);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting; cancelAnimationFrame(raf);
      if (visible) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }); io.observe(cv);
    for (let i = 0; i < 230; i++) { t += 0.04; frame(last + 50); } // pre-run so the path is already drawn on arrival
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [still]);

  return <canvas ref={ref} role="img" aria-label="Simulated visual odometry: tracked features and the estimated flight path" className="h-full w-full" />;
};
