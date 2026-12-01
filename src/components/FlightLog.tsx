import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { projects } from "@/data/projects";
import { VioLive } from "@/portfolios/yash/VioLive";

const pick = (slug: string) => projects.find((p) => p.slug === slug)!;
// Where each photo is cropped to, so the aircraft stays in frame: the VTOL shot has the team high and the aircraft low.
const focus: Record<string, string> = { "energy-efficient-vtol": "50% 85%", "search-and-rescue-drone": "50% 45%", "gps-denied-drone": "50% 50%" };
const photos = [pick("energy-efficient-vtol"), pick("search-and-rescue-drone"), pick("gps-denied-drone")];
const N = photos.length + 1;
const pad = (n: number) => String(n).padStart(2, "0");

/** From 1024px up the panels pin and travel sideways; below that they simply stack. */
const useWide = () => {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(q.matches);
    on();
    q.addEventListener("change", on);
    return () => q.removeEventListener("change", on);
  }, []);
  return wide;
};

const Ticks = ({ i }: { i: number }) => (
  <div aria-hidden className="flex gap-2">
    {Array.from({ length: N }, (_, k) => (
      <span key={k} className={`h-px w-10 bg-white ${k <= i ? "" : "opacity-25"}`} />
    ))}
  </div>
);

const Shell = ({ pinned, children }: { pinned: boolean; children: React.ReactNode }) => (
  <article className={`relative flex shrink-0 flex-col justify-between overflow-hidden p-6 md:p-14 ${pinned ? "h-[100svh] w-[100vw] pt-32" : "min-h-[78svh] pt-24"}`}>{children}</article>
);

export const FlightLog = () => {
  const wide = useWide();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${(N - 1) * 100}vw`]);
  const pinned = wide && !reduce;

  return (
    <section id="work" ref={ref} className="relative" style={pinned ? { height: `${N * 100}svh` } : undefined}>
      <div className={pinned ? "sticky top-0 h-[100svh] overflow-hidden" : ""}>
        <motion.div style={pinned ? { x } : undefined} className={pinned ? "flex w-fit" : "flex flex-col"}>
          {/* 01: the simulation, full width, no box around it */}
          <Shell pinned={pinned}>
            <div className="absolute inset-0 bg-[#080b12]">
              <div className="absolute inset-y-0 right-0 w-full lg:w-[62%]">
                <VioLive still={!!reduce} />
              </div>
            </div>
            <p className="relative font-mono text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground">{pad(1)} / {pad(N)} — Autonomy · simulation</p>
            <div className="relative lg:max-w-[40%]">
              <h2 className="font-display text-[clamp(3.2rem,8vw,8rem)] leading-[0.94] tracking-[-0.03em]">Flies without <em className="text-primary">GPS.</em></h2>
              <p className="mt-6 max-w-sm text-lg leading-relaxed text-muted-foreground">
                The drone works out where it is from camera features and inertial data, and throws out the points that lie.
              </p>
            </div>
            <div className="relative"><Ticks i={0} /></div>
          </Shell>

          {photos.map((p, k) => (
            <Shell key={p.slug} pinned={pinned}>
              <img src={p.image} alt={p.alt} loading="lazy" style={{ objectPosition: focus[p.slug] }} className="absolute inset-0 h-full w-full object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
              <p className="relative font-mono text-[0.7rem] uppercase tracking-[0.22em] text-foreground/80">{pad(k + 2)} / {pad(N)} — {p.category}</p>
              <div className="relative">
                <h3 className="font-display text-[clamp(3rem,7.4vw,7.4rem)] leading-[0.96] tracking-[-0.03em]">{p.title}</h3>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-foreground/75">{p.description}</p>
                <Link to={`/work#${p.slug}`} className="group mt-6 inline-flex items-center gap-2 text-primary">
                  <span className="underline-offset-4 group-hover:underline">View project</span>
                  <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
              <div className="relative flex items-end justify-between gap-6">
                <Ticks i={k + 1} />
                {k === photos.length - 1 && (
                  <Link to="/work" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm transition-colors duration-200 hover:bg-white/10">
                    All {projects.length} projects <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </Shell>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FlightLog;
