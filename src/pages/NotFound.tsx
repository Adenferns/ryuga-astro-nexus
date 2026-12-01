import { Link, useLocation } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { Scene } from "@/components/scenes";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const { pathname } = useLocation();
  const reduce = !!useReducedMotion();
  return (
    <main className="container grid min-h-screen items-center gap-10 py-24 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <p className="label mb-6">404 — {pathname}</p>
        <h1 className="font-display text-6xl leading-[1] tracking-[-0.03em] md:text-9xl">
          Off <em className="text-primary">course.</em>
        </h1>
        <p className="mt-6 max-w-sm text-muted-foreground">That page doesn&apos;t exist, or it has moved.</p>
        <Button asChild size="lg" className="mt-10 h-12 px-8">
          <Link to="/">Back to Ryuga</Link>
        </Button>
      </div>
      <div className="mx-auto aspect-[4/3] w-full max-w-lg lg:col-span-6">
        <Scene kind="radar" still={reduce} />
      </div>
    </main>
  );
};

export default NotFound;
