import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'motion/react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ExplodedWatchSection } from './components/ExplodedWatchSection';
import { CollectionPreviewSection } from './components/CollectionPreviewSection';
import { CraftsmanshipSection } from './components/CraftsmanshipSection';
import { WatchDetailPage } from './components/WatchDetailPage';
import { Footer } from './components/Footer';
import { ConciergeModal } from './components/ConciergeModal';
import { CartDrawer } from './components/CartDrawer';
import { CartProvider } from './context/CartContext';
import { WATCH_COLLECTION } from './data/watches';

gsap.registerPlugin(ScrollTrigger);

function getSlugFromHash(): string | null {
  const match = window.location.hash.match(/^#\/watch\/([a-z0-9-]+)$/);
  return match ? match[1] : null;
}

function AppShell() {
  const [activeSlug, setActiveSlug] = useState<string | null>(() => getSlugFromHash());
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeWatch, setConciergeWatch] = useState<string | undefined>(undefined);
  const pendingSectionRef = useRef<string | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const onHashChange = () => {
      setActiveSlug(getSlugFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tickerCb = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCb);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCb);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [activeSlug]);

  const handleNavigateWatch = useCallback((slug: string) => {
    window.location.hash = `#/watch/${slug}`;
    setActiveSlug(slug);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const scrollToSection = useCallback((sectionHash: string) => {
    window.setTimeout(() => {
      ScrollTrigger.refresh(true);
      lenisRef.current?.resize();
      window.requestAnimationFrame(() => {
        const el = document.querySelector(sectionHash);
        if (!el) return;
        const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 64);
        if (lenisRef.current) {
          lenisRef.current.resize();
          lenisRef.current.scrollTo(targetTop, { immediate: true, force: true });
        } else {
          window.scrollTo({ top: targetTop, behavior: 'instant' as ScrollBehavior });
        }
      });
    }, 380);
  }, []);

  const handleHomeMounted = useCallback(() => {
    if (pendingSectionRef.current) {
      const target = pendingSectionRef.current;
      pendingSectionRef.current = null;
      scrollToSection(target);
    }
  }, [scrollToSection]);

  const handleNavigateHome = useCallback(
    (sectionHash?: string) => {
      if (window.location.hash.startsWith('#/watch/')) {
        pendingSectionRef.current = sectionHash ?? null;
        window.history.replaceState(null, '', '#');
        setActiveSlug(null);
        return;
      }
      if (sectionHash) {
        scrollToSection(sectionHash);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [scrollToSection]
  );

  const handleOpenConcierge = (watchName?: string) => {
    setConciergeWatch(watchName);
    setConciergeOpen(true);
  };

  const activeWatch = activeSlug
    ? WATCH_COLLECTION.find((w) => w.slug === activeSlug) ?? WATCH_COLLECTION[0]
    : null;

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#17171A]">
      <Header
        activeSlug={activeSlug}
        onNavigateHome={handleNavigateHome}
        onNavigateWatch={handleNavigateWatch}
        onOpenConcierge={() => handleOpenConcierge(activeWatch?.name)}
      />

      <AnimatePresence mode="wait">
        {activeWatch ? (
          <motion.main
            key={activeWatch.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <WatchDetailPage
              key={activeWatch.slug}
              watch={activeWatch}
              onBackHome={() => handleNavigateHome('#collection')}
              onSelectWatch={handleNavigateWatch}
              onOpenConcierge={(name) => handleOpenConcierge(name)}
            />
          </motion.main>
        ) : (
          <motion.main
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onAnimationStart={handleHomeMounted}
          >
            <HeroSection />
            <ExplodedWatchSection />
            <CollectionPreviewSection
              onSelectForConcierge={(watchName) => handleOpenConcierge(watchName)}
              onNavigateWatch={handleNavigateWatch}
            />
            <CraftsmanshipSection />
          </motion.main>
        )}
      </AnimatePresence>

      <Footer
        onNavigateWatch={handleNavigateWatch}
        onNavigateHome={() => handleNavigateHome()}
        onOpenConcierge={() => handleOpenConcierge(activeWatch?.name)}
      />

      <CartDrawer />

      <ConciergeModal
        key={conciergeWatch ?? 'default'}
        isOpen={conciergeOpen}
        initialWatch={conciergeWatch}
        onClose={() => setConciergeOpen(false)}
      />
    </div>
  );
}

export function App() {
  return (
    <CartProvider>
      <AppShell />
    </CartProvider>
  );
}

export default App;
