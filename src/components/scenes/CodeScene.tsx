import { useEffect, useRef, useState } from "react";
import { useVisible } from "./useVisible";

// [kind, text]: c = command (typed), o = output (appears whole), w = highlighted output
type Line = ["c" | "o" | "w", string];
const fallback: Line[] = [
  ["c", "curl -X POST :8080/logs -d '{\"service\":\"auth\",\"level\":\"error\"}'"],
  ["o", "{\"queued\":true,\"stream\":\"logs\"}"],
  ["c", "python detect.py --streams 4 --gpu"],
  ["o", "rtsp://cam-01  decoded  30 fps"],
  ["o", "rtsp://cam-02  decoded  30 fps"],
  ["w", "person  box 412,188,96,210"],
  ["c", "ssh pi@drone \"mavlink status\""],
  ["o", "heartbeat ok   gps lost   vio ok"],
  ["w", "estimator: position held"],
];
// One short script per project, taken from what its README says it does.
const scripts: Record<string, Line[]> = {
  logforge: [
    ["c", "docker-compose up --build"], ["o", "collector    listening :8080"], ["o", "processor    consuming stream logs"], ["w", "detector     model loaded for auth"],
    ["c", "curl -X POST :8080/logs -d '{\"service\":\"auth\",\"level\":\"error\"}'"], ["o", "{\"queued\":true}"], ["w", "grafana      http://localhost:3001"],
  ],
  flowlens: [
    ["c", "npm run worker"], ["o", "queue ready  bullmq on redis"], ["o", "sync         pull requests, deployments"], ["w", "metrics      deployment frequency, lead time"], ["o", "retro        drafted, 3 providers in fallback chain"],
  ],
  devforge: [
    ["c", "docker compose up --build"], ["o", "frontend     http://localhost:3000"], ["o", "api          http://localhost:8000"],
    ["c", "curl -X POST :8000/generate -d '{\"url\":\"https://docs.example.com\"}'"], ["o", "scraping docs, following sub-pages"], ["w", "wrapper generated  client.py"],
  ],
  "ecg-classifier": [
    ["c", "python app.py"], ["o", "model        multi-input, mobilenetv2 + tabular"], ["o", "running on   http://127.0.0.1:7860"], ["w", "classes      NORM  MI  STTC  CD  HYP"],
  ],
  "smart-shopper": [
    ["c", "python app.py"], ["o", "running on   http://127.0.0.1:5051"], ["o", "search       google shopping via serpapi"], ["w", "alert        price drop queued"],
  ],
};

const Row = ({ l, typed }: { l: Line; typed?: string }) => (
  <p className={`whitespace-pre-wrap break-all ${l[0] === "c" ? "text-foreground" : l[0] === "w" ? "text-primary" : "text-muted-foreground"}`}>
    {l[0] === "c" && <span className="mr-2 text-primary">$</span>}
    {typed ?? l[1]}
  </p>
);

/** A terminal that types commands and prints what comes back. Loops; shows everything at once if motion is reduced. */
export const CodeScene = ({ still, variant }: { still: boolean; variant?: string }) => {
  const script = (variant && scripts[variant]) || fallback;
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const [shown, setShown] = useState(still ? script.length : 0);
  const [chars, setChars] = useState(0);
  const [hover, setHover] = useState(false); // hovering pauses it so the text can be read

  useEffect(() => {
    if (still || !visible || hover) return;
    let i = shown, c = chars;
    const id = setInterval(() => {
      if (i >= script.length) { // hold, then start over
        if (++c > 60) { i = 0; c = 0; setShown(0); setChars(0); }
        else setChars(c);
        return;
      }
      const l = script[i];
      if (l[0] === "c" && c < l[1].length) { c += 2; setChars(c); return; }
      if (l[0] !== "c" && c < 4) { c++; setChars(c); return; } // output lines arrive one beat apart; only commands are typed
      i++; c = 0; setShown(i); setChars(0);
    }, 38);
    return () => clearInterval(id);
  }, [still, visible, hover, script]); // eslint-disable-line react-hooks/exhaustive-deps

  const cur = script[shown];
  return (
    <div ref={ref} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)} role="img" aria-label="Animated terminal: a log request, a vision job and a drone status check" className="flex h-full w-full flex-col overflow-hidden rounded-[inherit] bg-[#080b12]/80 font-mono text-[0.68rem] leading-relaxed sm:text-xs">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-2.5">
        <span className="text-[0.65rem] tracking-[0.16em] text-muted-foreground">ryuga@gcs ~ %</span>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-1 overflow-hidden p-4">
        {script.slice(0, shown).slice(-9).map((l, i) => <Row key={`${shown}-${i}`} l={l} />)}
        {cur && cur[0] === "c" && <Row l={cur} typed={cur[1].slice(0, chars)} />}
        {shown >= script.length && <p className="text-primary">$</p>}
        <span aria-hidden className="sc-caret h-3 w-1.5 bg-primary" />
      </div>
    </div>
  );
};
