import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/drone4.jpg";
import { VioLive } from "@/portfolios/yash/VioLive";

const lines: ReactNode[] = [
  "Drones, robotics",
  <>
    and software <em className="text-primary">that ship.</em>
  </>,
];

const Hero = () => {
  const reduce = !!useReducedMotion();
  return (
    <section id="top" className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-32 lg:pt-28">
      {/* Photo is softened and sunk into the midnight base so type and glass sit above it. */}
      <img
        src={heroImage}
        alt=""
        {...({ fetchpriority: "high" } as Record<string, string>)}
        className="absolute inset-0 h-full w-full origin-[15%_40%] scale-[1.3] object-cover object-[50%_40%] brightness-[0.45] saturate-[0.7]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/55 to-background/25" />

      <div className="container relative z-10 grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-6">
          <Link
            to="/crew"
            className="glass mb-8 inline-flex items-center gap-3 rounded-full py-1.5 pl-2 pr-4 text-sm transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.98]"
          >
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">New</span>
            Yash and Alister’s portfolios are live
            <ArrowUpRight className="h-4 w-4 text-primary" />
          </Link>

          <h1 className="font-display text-[clamp(3.4rem,8vw,7.6rem)] font-normal leading-[0.96] tracking-[-0.03em]">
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

          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted-foreground">
            A student-led team building autonomous drones, robots and the software behind them, with engineers now shipping inside industry.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-7">
              <a href="#capabilities">
                See what we build <ArrowDown />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="glass h-12 border-white/15 bg-transparent px-7 hover:bg-white/5">
              <a href="#contact">Work with us</a>
            </Button>
          </div>
        </div>

        {/* The proof, running: a drone estimating its own position from camera features. */}
        <motion.div
          className="lg:col-span-6"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.23, 1, 0.32, 1], delay: 0.45 }}
        >
          <div className="glass rounded-[2rem] p-3">
            <div className="aspect-[4/3] overflow-hidden rounded-3xl bg-[#0a0e17]/70">
              <VioLive still={reduce} />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
