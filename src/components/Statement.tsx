import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Eyebrow } from "@/components/Reveal";

// [word, accent?]. The accent words are the four things the team actually builds.
const words: [string, boolean?][] = [
  ...["We", "build"].map((w): [string] => [w]),
  ["drones", true], ...["that", "fly", "without", "GPS,"].map((w): [string] => [w]),
  ["cameras", true], ...["that", "spot", "what", "matters,"].map((w): [string] => [w]),
  ["boards", true], ...["we", "design", "ourselves,"].map((w): [string] => [w]),
  ...["and", "the"].map((w): [string] => [w]), ["software", true], ...["that", "keeps", "them", "running."].map((w): [string] => [w]),
];

const Word = ({ w, accent, i, p, still }: { w: string; accent?: boolean; i: number; p: MotionValue<number>; still: boolean }) => {
  const a = i / words.length;
  const opacity = useTransform(p, [a, Math.min(1, a + 1.6 / words.length)], [0.16, 1]);
  return (
    <motion.span style={still ? undefined : { opacity }} className={`mr-[0.28em] inline-block ${accent ? "italic text-primary" : ""}`}>
      {w}
    </motion.span>
  );
};

const tools = ["ROS", "Visual-inertial odometry", "YOLO", "KiCad", "ESP32", "MAVLink", "FastAPI", "Redis", "ClickHouse", "React", "PyTorch", "Raspberry Pi", "Kubernetes"];

const Ticker = () => (
  <div aria-hidden className="mt-16 overflow-hidden border-y border-white/10 py-5 md:mt-20">
    <div className="flex w-max animate-marquee motion-reduce:animate-none">
      {[0, 1].map((k) => (
        <ul key={k} className="flex shrink-0 items-center">
          {tools.map((t) => (
            <li key={t} className="flex items-center whitespace-nowrap font-display text-3xl italic text-muted-foreground">
              {t}
              <span className="mx-8 text-xl not-italic text-primary">✦</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  </div>
);

/** One sentence that lights up word by word as you scroll through it. */
const Statement = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = !!useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  return (
    <section id="capabilities" className="scroll-mt-24 py-24 md:py-32">
      <div className="container">
        <Eyebrow index="i" label="What we build" />
        <p ref={ref} className="max-w-6xl font-display text-[clamp(2.4rem,6.2vw,6rem)] leading-[1.08] tracking-[-0.02em]">
          {words.map(([w, accent], i) => (
            <Word key={i} w={w} accent={accent} i={i} p={p} still={still} />
          ))}
        </p>
      </div>
      <Ticker />
    </section>
  );
};

export default Statement;
