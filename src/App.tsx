import { lazy, Suspense, useEffect, useRef } from "react";
import { MotionConfig } from "motion/react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Index from "./pages/Index";
const Work = lazy(() => import("./pages/Work"));
const Crew = lazy(() => import("./pages/Crew"));
const CrewMember = lazy(() => import("./pages/CrewMember"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const NotFound = lazy(() => import("./pages/NotFound"));

// First tab stop on every page: jumps keyboard users past the fixed nav to the page content.
const SkipLink = () => (
  <a
    href="#main"
    onClick={(e) => {
      e.preventDefault();
      const m = document.querySelector("main");
      m?.setAttribute("tabindex", "-1");
      m?.focus();
      m?.scrollIntoView();
    }}
    className="sr-only rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100]"
  >
    Skip to content
  </a>
);

// Router doesn't scroll on navigation by itself: jump to the #hash target, or to the top on a new page.
const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();
  const prevPath = useRef(pathname);
  useEffect(() => {
    const samePage = prevPath.current === pathname;
    prevPath.current = pathname;
    const behavior = samePage ? "smooth" : "instant";
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView({ behavior });
    else window.scrollTo({ top: 0, behavior });
  }, [pathname, hash, key]);
  return null;
};

const App = () => (
    <MotionConfig reducedMotion="user">
        <Sonner />
        <BrowserRouter>
          <SkipLink />
          <ScrollManager />
          <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/work" element={<Work />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/crew" element={<Crew />} />
            <Route path="/crew/:slug" element={<CrewMember />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
    </MotionConfig>
);

export default App;
