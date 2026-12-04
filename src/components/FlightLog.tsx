import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { projects } from "@/data/projects";
import { VioLive } from "@/portfolios/yash/VioLive";

const pick = (slug: string) => projects.find((p) => p.slug === slug)!;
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
      <div className={pinned ? "sticky top-0 h-[100svh] overflow-clip" : ""}>
        <motion.div style={pinned ? { x } : undefined} className={pinned ? "flex w-fit" : "flex flex-col"}>
          {/* 01: the simulation, full width, no box around it. Beside the copy from lg up, under it on phones. */}
          <Shell pinned={pinned}>
            <div className="absolute inset-0 bg-[#080b12]" />
            <p className="relative z-10 font-mono text-xs uppercase tracking-[0.22em] text-muted-foreground">{pad(1)} / {pad(N)} — Autonomy · simulation</p>
            <div className="relative z-10 lg:max-w-[40%]">
              <h2 className="font-display text-[clamp(3.2rem,8vw,8rem)] leading-[0.94] tracking-[-0.03em]">Flies without <em className="text-primary">GPS.</em></h2>
              <p className="mt-6 max-w-sm text-lg leading-relaxed text-muted-foreground">
                The drone works out where it is from camera features and inertial data, and throws out the points that lie.
              </p>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
                Dots are features the camera tracks, crosses are points it rejects, and the gold line is the path it estimates.
              </p>
            </div>
            <div className="relative z-0 h-72 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[62%]">
              <VioLive still={!!reduce} />
            </div>
            <div className="relative z-10"><Ticks i={0} /></div>
          </Shell>

          {photos.map((p, k) => (
            <Shell key={p.slug} pinned={pinned}>
              {/* Zoomed out: the whole photo, centred, over a blurred copy of itself so nothing is cropped away. */}
              <img src={p.image} alt="" aria-hidden loading="lazy" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-2xl" />
              <img src={p.image} alt={p.alt} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-transparent" />
              <p className="relative font-mono text-xs uppercase tracking-[0.22em] text-foreground/80">{pad(k + 2)} / {pad(N)} — {p.category}</p>
              <div className="relative mt-auto pb-6">
                <h3 className="font-display text-[clamp(2.8rem,6vw,6rem)] leading-[0.96] tracking-[-0.03em]">{p.title}</h3>
                <p className="mt-5 max-w-md text-lg leading-relaxed text-foreground/75">{p.description}</p>
                <Link to={`/work#${p.slug}`} className="group mt-3 inline-flex items-center gap-2 py-3 text-primary">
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
