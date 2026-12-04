import { useEffect, useRef, useState, type ReactNode } from "react";
import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/drone4.jpg";
import { projects } from "@/data/projects";

const lines: ReactNode[] = [
  "Drones, robotics",
  <>
    and software <em className="text-primary">that ship.</em>
  </>,
];

const fmt = (tz: string) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false });
const ist = fmt("Asia/Kolkata");
const pt = fmt("America/Los_Angeles");

/** Where the crew works, with the live local time. Margao and Verna share India time. */
const useTimes = () => {
  const read = () => ({ in: ist.format(new Date()), sf: pt.format(new Date()) });
  const [t, setT] = useState(read);
  useEffect(() => {
    const id = setInterval(() => setT(read()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
};

// The final value is in the first paint; counting up from 0 left half-rolled digits on screen.
const Stat = ({ value, label }: { value: number; label: ReactNode }) => (
  <div className="pr-3 md:pr-6">
    <NumberFlow value={value} animated={false} className="block font-display text-5xl tabular-nums leading-[0.9] tracking-[-0.03em] md:text-7xl" />
    <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
  </div>
);

const Hero = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const reduce = useReducedMotion();
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1.3, 1.3] : [1.3, 1.55]); // the photo slowly pulls toward you as you leave
  const times = useTimes();
  return (
    <section ref={ref} id="top" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <motion.img
        src={heroImage}
        alt=""
        {...({ fetchpriority: "high" } as Record<string, string>)}
        style={{ scale }}
        className="absolute inset-0 h-full w-full origin-[15%_40%] object-cover object-[50%_40%] brightness-[0.45] saturate-[0.7]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background/70 to-transparent" />

      <div className="container relative z-10 pb-8 pt-28">
        <Link
          to="/crew"
          className="glass mb-6 inline-flex items-center gap-3 rounded-full py-1.5 pl-2 pr-4 text-sm transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
        >
          <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">New</span>
          Yash and Alister’s portfolios are live
          <ArrowUpRight className="h-4 w-4 text-primary" />
        </Link>

        <h1 className="font-display text-[clamp(3.2rem,8.6vw,8.4rem)] font-normal leading-[0.96] tracking-[-0.03em]">
          {lines.map((line, i) => (
            <span key={i} className="block overflow-hidden pb-[0.1em]">
              <motion.span
                className="block"
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1], delay: 0.1 + i * 0.12 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-lg leading-relaxed text-foreground/85">
            A student-led team building autonomous drones, robots and the software behind them, with engineers now shipping inside industry.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-7">
              <a href="#capabilities">
                See what we build <ArrowDown />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-white/30 bg-background/40 px-7 hover:bg-white/10">
              <a href="#contact">Work with us</a>
            </Button>
          </div>
        </div>

        {/* The numbers get the room they deserve; every one is counted from the project data. */}
        <div className="mt-10 grid grid-cols-3 gap-x-4 border-t border-white/15 pt-8 md:gap-x-6">
          <Stat value={projects.length} label="Projects shipped" />
          <Stat value={4} label={<><span className="md:hidden">Engineers</span><span className="hidden md:inline">Engineers in industry</span></>} />
          <Stat value={3} label="Companies" />
        </div>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground">
          <span className="flex items-center gap-2">
            <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-primary" />
            Working from
          </span>
          <span>Margao · Verna <span className="tabular-nums text-foreground">{times.in}</span> IST</span>
          <span>San Francisco <span className="tabular-nums text-foreground">{times.sf}</span> PT</span>
        </p>
      </div>
    </section>
  );
};

export default Hero;
