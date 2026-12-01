import { useReducedMotion } from "motion/react";
import { Eyebrow, Reveal } from "@/components/Reveal";
import { Scene, type SceneKind } from "@/components/scenes";

// What Alister is into outside his job title: making and building things by hand.
const rows: { kind: SceneKind; title: string; line: string; tags: string[] }[] = [
  { kind: "print", title: "3D printing", line: "Turning a design into a physical part, one layer at a time.", tags: ["Layer by layer"] },
  { kind: "cad", title: "Designing", line: "Drawing the part first: sketch it, dimension it, then extrude it.", tags: ["Sketch", "Dimension", "Extrude"] },
  { kind: "solder", title: "Soldering", line: "Very good with an iron: heat the joint, feed the wire, leave a clean bead.", tags: ["Heat", "Feed", "Finish"] },
];

export const Bench = () => {
  const still = !!useReducedMotion();
  return (
    <section id="bench" className="container py-28 md:py-40">
      <Reveal>
        <Eyebrow index="ii" label="On the bench" />
        <h2 className="max-w-4xl font-display text-5xl leading-[1.02] tracking-[-0.02em] md:text-7xl">
          Hands-on, <em className="text-primary">start to finish.</em>
        </h2>
      </Reveal>

      <div className="mt-16 space-y-20 md:mt-24 md:space-y-32">
        {rows.map((r, i) => (
          <Reveal key={r.title}>
            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
              <div className={`lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
                <div className="aspect-[4/3] overflow-hidden rounded-[2rem] bg-[#0a0e17] p-2 ring-1 ring-white/10 md:p-3">
                  <div className="h-full overflow-hidden rounded-3xl bg-[#080b12]">
                    <Scene kind={r.kind} still={still} />
                  </div>
                </div>
              </div>
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground">{String(i + 1).padStart(2, "0")} / {String(rows.length).padStart(2, "0")}</p>
                <h3 className="mt-4 font-display text-5xl leading-[1] tracking-[-0.03em] md:text-7xl">{r.title}</h3>
                <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted-foreground">{r.line}</p>
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[0.7rem] uppercase tracking-[0.18em] text-primary">
                  {r.tags.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};
