import { useRef } from "react";
import NumberFlow from "@number-flow/react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Reveal, SectionHead } from "@/components/Reveal";
import { projects, techCount } from "@/data/projects";
import { VioLive } from "@/portfolios/yash/VioLive";
import { Cams, Home, Pcb } from "@/portfolios/yash/illustrations";

type Tile = { id: string; kind: string; title: string; line: string; tags: string[]; to: string; span: string; Art: (p: { still: boolean }) => JSX.Element };

const tiles: Tile[] = [
  {
    id: "autonomy", kind: "Autonomy", title: "Drones that fly without GPS",
    line: "Visual-inertial navigation: the drone works out where it is from camera features and inertial data, and rejects the points that lie.",
    tags: ["ROS", "Visual-inertial odometry", "MAVLink", "Raspberry Pi"], to: "/work#gps-denied-drone",
    span: "lg:col-span-12", Art: ({ still }) => <VioLive still={still} />,
  },
  {
    id: "vision", kind: "Vision", title: "Many cameras, one detector",
    line: "Object detection across several live streams, decoded on the GPU.",
    tags: ["YOLO", "RTSP", "NVIDIA"], to: "/work#aerovision-dashboard", span: "lg:col-span-4", Art: Cams,
  },
  {
    id: "hardware", kind: "Hardware", title: "Boards we design ourselves",
    line: "Schematic to prototype: power, relays and microcontrollers on custom PCBs.",
    tags: ["KiCad", "ESP32", "I2C"], to: "/work#budget-esp-drone", span: "lg:col-span-4", Art: Pcb,
  },
  {
    id: "platforms", kind: "Software", title: "The platforms around the machines",
    line: "Dashboards, log pipelines, analytics and local-first hubs, built to keep working offline.",
    tags: ["FastAPI", "Redis", "ClickHouse", "React"], to: "/work#logforge", span: "lg:col-span-4", Art: Home,
  },
];

const TileCard = ({ t }: { t: Tile }) => {
  const reduce = !!useReducedMotion();
  const wide = t.id === "autonomy";
  return (
    <Link
      to={t.to}
      className={`glass group relative flex flex-col overflow-hidden rounded-3xl p-6 transition-transform duration-300 ease-out hover:-translate-y-0.5 md:p-8 ${t.span} ${wide ? "lg:flex-row lg:items-center lg:gap-10" : ""}`}
    >
      <div className={wide ? "lg:w-2/5" : ""}>
        <p className="label flex items-center justify-between">
          {t.kind}
          <ArrowUpRight className="h-4 w-4 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </p>
        <h3 className="mt-4 font-display text-3xl leading-[1.05] tracking-[-0.02em] md:text-4xl">{t.title}</h3>
        <p className="mt-3 max-w-md leading-relaxed text-muted-foreground">{t.line}</p>
        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted-foreground">
          {t.tags.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </div>
      <div className={`mt-6 ${wide ? "lg:mt-0 lg:w-3/5" : "flex-1"}`}>
        <div className={`overflow-hidden rounded-2xl bg-[#0a0e17]/60 ${wide ? "aspect-[4/3] lg:aspect-[16/9]" : "aspect-[16/10]"}`}>
          <t.Art still={reduce} />
        </div>
      </div>
    </Link>
  );
};

const Stat = ({ value, label }: { value: number; label: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <div ref={ref}>
      <NumberFlow value={inView ? value : 0} className="font-display text-5xl tabular-nums leading-none md:text-6xl" />
      <p className="label mt-2">{label}</p>
    </div>
  );
};

// Every figure is counted from the data, so it stays true as projects are added.
const Capabilities = () => (
  <section id="capabilities" className="scroll-mt-24 py-28 md:py-40">
    <div className="container">
      <SectionHead index="i" label="Capabilities" title={<>What we <em className="text-primary">build.</em></>} />
      <div className="grid gap-4 lg:grid-cols-12">
        {tiles.map((t) => (
          <TileCard key={t.id} t={t} />
        ))}
      </div>
      <Reveal className="mt-14 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 md:grid-cols-4">
        <Stat value={projects.length} label="Projects shipped" />
        <Stat value={techCount} label="Tools & techniques" />
        <Stat value={4} label="Engineers in industry" />
        <Stat value={3} label="Companies" />
      </Reveal>
    </div>
  </section>
);

export default Capabilities;
