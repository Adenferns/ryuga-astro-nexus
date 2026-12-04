import { useEffect, useRef, useState } from "react";
import { useVisible } from "./useVisible";

type P = { still: boolean };
const shell = "flex h-full w-full flex-col overflow-hidden rounded-[inherit] bg-[#080b12]/80 font-mono text-[0.68rem] leading-relaxed sm:text-xs";
const pad2 = (n: number) => String(n).padStart(2, "0");

/** Ticks a counter at a fixed rate while visible. Static scenes start at `stillAt`. */
const useTicker = (ref: React.RefObject<Element>, ms: number, period: number, still: boolean, stillAt: number) => {
  const visible = useVisible(ref);
  const [k, setK] = useState(still ? stillAt : 0);
  useEffect(() => {
    if (still || !visible) return;
    const id = setInterval(() => setK((v) => (v + 1) % period), ms);
    return () => clearInterval(id);
  }, [still, visible, ms, period]);
  return k;
};

/* ---------- LogForge: a fast tail of a busy log stream ---------- */
const svcs = ["auth", "api", "worker", "gateway", "billing"];
const msgs = {
  INFO: ["request ok 200", "batch flushed", "stream consumed", "heartbeat", "cache hit"],
  WARN: ["slow query", "retry 2/3", "queue depth high"],
  ERROR: ["upstream timeout", "connection reset", "token rejected"],
} as const;
const logLine = (n: number) => {
  const r = (k: number) => ((Math.sin(n * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  const anomaly = n % 29 === 28;
  const lvl = anomaly ? "ERROR" : r(1) < 0.78 ? "INFO" : r(1) < 0.93 ? "WARN" : "ERROR";
  const pool = msgs[lvl];
  const sec = 22 + n * 0.07;
  return { n, anomaly, lvl, svc: svcs[Math.floor(r(2) * svcs.length)], text: pool[Math.floor(r(3) * pool.length)], ts: `14:03:${pad2(Math.floor(sec) % 60)}.${String(Math.floor((sec % 1) * 1000)).padStart(3, "0")}` };
};
const lvlColor = { INFO: "text-muted-foreground", WARN: "text-primary", ERROR: "text-foreground" } as const;

export const LogStreamScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const n = useTicker(ref, 70, 100000, still, 400);
  const rows = Array.from({ length: 15 }, (_, i) => logLine(n - 14 + i));
  return (
    <div ref={ref} role="img" aria-label="Animated log stream with an anomaly being flagged" className={shell}>
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[0.65rem] tracking-[0.16em] text-muted-foreground">
        <span>tail -f logs</span>
        <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-primary sc-caret" />14 lines/s</span>
      </div>
      <div className="flex flex-1 flex-col justify-end overflow-hidden px-4 py-3">
        {rows.map((l) => (
          <p key={l.n} className={`flex gap-3 whitespace-nowrap ${l.anomaly ? "-mx-2 border-l-2 border-primary bg-primary/10 px-2 text-primary" : lvlColor[l.lvl]}`}>
            <span className="text-muted-foreground">{l.ts}</span>
            <span className="w-11">{l.lvl}</span>
            <span className="w-14">{l.svc}</span>
            <span className="truncate">{l.anomaly ? "anomaly flagged by isolation forest" : l.text}</span>
          </p>
        ))}
      </div>
    </div>
  );
};

/* ---------- FlowLens: a slow, staged workspace sync ---------- */
const stages: [string, string][] = [["Connect GitHub", "oauth"], ["Sync repositories", "github api"], ["Pull requests", "postgres"], ["Deployments", "queue"], ["Compute DORA metrics", "worker"], ["Draft retrospective", "llm"]];
const metricNames = ["Deployment frequency", "Lead time", "Change failure rate", "Time to restore"];
const STEP = 14, DONE = stages.length * STEP;

export const SyncScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const k = useTicker(ref, 100, DONE + 30, still, DONE + 12);
  const s = Math.floor(k / STEP);
  const done = k >= DONE;
  return (
    <div ref={ref} role="img" aria-label="Animated workspace sync progressing through its stages" className={shell}>
      <div className="relative border-b border-white/10 px-4 py-2.5 text-[0.65rem] tracking-[0.16em] text-muted-foreground">
        workspace sync
        <span className="absolute inset-x-0 bottom-0 h-px origin-left bg-primary transition-transform duration-100 ease-linear" style={{ transform: `scaleX(${Math.min(1, k / DONE)})` }} />
      </div>
      <ul className="flex-1 space-y-2.5 overflow-hidden px-4 py-4">
        {stages.map(([name, tag], i) => (
          <li key={name} className={`flex items-center gap-3 transition-opacity duration-500 ${i > s && !done ? "opacity-30" : ""}`}>
            {i < s || done ? <span className="text-primary">✓</span> : i === s ? <span className="sc-spin inline-block h-3 w-3 rounded-full border border-primary border-t-transparent" /> : <span className="h-1 w-1 rounded-full bg-white/40" />}
            <span className={i === s && !done ? "text-foreground" : "text-muted-foreground"}>{name}</span>
            <span className="ml-auto text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">{tag}</span>
          </li>
        ))}
        <li className="pt-3">
          <div className={`space-y-2 transition-opacity duration-700 ${done ? "opacity-100" : "opacity-0"}`}>
            {metricNames.map((m, i) => (
              <div key={m} className="flex items-center gap-3">
                <span className="w-36 text-muted-foreground">{m}</span>
                <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-primary/70 transition-[width] [transition-duration:1400ms] ease-out" style={{ width: done ? `${[72, 48, 20, 36][i]}%` : "0%" }} /></span>
              </div>
            ))}
          </div>
        </li>
      </ul>
    </div>
  );
};

/* ---------- DevForge: a docs URL goes in, a typed-out client comes out ---------- */
const URL_ = "https://docs.example.com/api";
const code = [
  "import requests", "", "class ExampleClient:", "    def __init__(self, api_key):", "        self.base = \"https://api.example.com\"", "        self.http = requests.Session()",
  "        self.http.headers[\"Authorization\"] = f\"Bearer {api_key}\"", "", "    def list_items(self, limit=20):", "        r = self.http.get(f\"{self.base}/items\", params={\"limit\": limit})", "        r.raise_for_status()", "        return r.json()",
];
const total = code.join("\n").length;
const tokens = /(\b(?:import|class|def|return|self)\b)|("[^"]*"|f"[^"]*")|(\b\w+(?=\())/g;
const colour = (line: string) => {
  const out: React.ReactNode[] = [];
  let last = 0, m: RegExpExecArray | null;
  tokens.lastIndex = 0;
  while ((m = tokens.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    out.push(<span key={m.index} className={m[1] ? "text-primary" : m[2] ? "text-muted-foreground" : "text-foreground"}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  out.push(line.slice(last));
  return out;
};

export const CodegenScene = ({ still }: P) => {
  const ref = useRef<HTMLDivElement>(null);
  const k = useTicker(ref, 22, 300, still, 200);
  const urlChars = Math.min(URL_.length, Math.floor(k / 2));
  const gen = Math.max(0, k - 76); // generation starts once the URL is in and a beat has passed
  const chars = Math.min(total, gen * 5);
  let left = chars;
  const lines = code.map((l) => { const n = Math.max(0, Math.min(l.length, left)); left -= l.length + 1; return left >= -1 || n > 0 ? l.slice(0, n) : null; });
  return (
    <div ref={ref} role="img" aria-label="Animated code generation: a documentation URL becomes a client class" className={shell}>
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
        <span className="text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">docs url</span>
        <span className="truncate text-foreground">{URL_.slice(0, urlChars)}{urlChars < URL_.length && <span className="sc-caret ml-0.5 inline-block h-3 w-1.5 translate-y-0.5 bg-primary" />}</span>
        <span className={`ml-auto text-primary transition-opacity ${k > 60 && chars < total ? "opacity-100" : "opacity-30"}`}>→ python</span>
      </div>
      <div className="flex flex-1 overflow-hidden px-4 py-3">
        <div className="mr-4 select-none text-right text-muted-foreground/40">{code.map((_, i) => <p key={i}>{i + 1}</p>)}</div>
        <div className="min-w-0 flex-1">{lines.map((l, i) => <p key={i} className="whitespace-pre">{l === null ? " " : colour(l)}{" "}</p>)}</div>
      </div>
    </div>
  );
};
