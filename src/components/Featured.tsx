import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Reveal, SectionHead } from "@/components/Reveal";
import { Button } from "@/components/ui/button";
import { projects } from "@/data/projects";

const pick = (slug: string) => projects.find((p) => p.slug === slug)!;
const feature = [pick("gps-denied-drone"), pick("energy-efficient-vtol"), pick("search-and-rescue-drone")];

const Card = ({ p }: { p: (typeof feature)[number] }) => (
  <Link to={`/work#${p.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl border border-white/10">
    <img
      src={p.image}
      alt={p.alt}
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/25 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 p-6 md:p-7">
      <p className="label">{p.category}</p>
      <h3 className="mt-2 font-display text-3xl leading-[1.04] tracking-[-0.02em]">{p.title}</h3>
      <p className="mt-3 line-clamp-3 text-muted-foreground">{p.description}</p>
    </div>
    <ArrowUpRight className="absolute right-5 top-5 h-5 w-5 text-primary transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
  </Link>
);

const Featured = () => (
  <section id="work" className="scroll-mt-24 py-28 md:py-40">
    <div className="container">
      <SectionHead index="ii" label="Selected work" title={<>Built, flown, <em className="text-primary">tested.</em></>} />
      <Reveal>
        <div className="grid gap-4 md:grid-cols-3">
          {feature.map((p) => (
            <Card key={p.slug} p={p} />
          ))}
        </div>
      </Reveal>
      <Button asChild variant="outline" className="glass mt-10 h-11 border-white/15 bg-transparent px-6 hover:bg-white/5">
        <Link to="/work">
          All {projects.length} projects in detail <ArrowUpRight />
        </Link>
      </Button>
    </div>
  </section>
);

export default Featured;
