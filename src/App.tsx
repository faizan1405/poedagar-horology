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
import { AdminPanel } from './components/AdminPanel';
import { OrderTrackingPage } from './components/OrderTrackingPage';
import { BlogPage } from './components/BlogPage';
import { LegalPage, type LegalDocType } from './components/LegalPage';
import { Footer } from './components/Footer';
import { ConciergeModal } from './components/ConciergeModal';
import { CartDrawer } from './components/CartDrawer';
import { CartProvider } from './context/CartContext';
import { WATCH_COLLECTION, type WatchEdition } from './data/watches';

gsap.registerPlugin(ScrollTrigger);

const LEGAL_HASHES: Record<string, LegalDocType> = {
  '#/privacy': 'privacy',
  '#/terms': 'terms',
  '#/shipping': 'shipping',
  '#/refund': 'refund',
  '#/cancellation': 'cancellation',
};

function getRouteFromHash(): { mode: 'home' | 'watch' | 'admin' | 'track' | 'blog' | 'legal'; slug: string | null; legalDoc?: LegalDocType } {
  const h = window.location.hash;
  if (h === '#/admin') return { mode: 'admin', slug: null };
  if (h === '#/track-order') return { mode: 'track', slug: null };
  if (h === '#/blog') return { mode: 'blog', slug: null };
  if (LEGAL_HASHES[h]) return { mode: 'legal', slug: null, legalDoc: LEGAL_HASHES[h] };
  const match = h.match(/^#\/watch\/([a-z0-9-]+)$/);
  if (match) return { mode: 'watch', slug: match[1] };
  return { mode: 'home', slug: null };
}

function AppShell() {
  const [route, setRoute] = useState(getRouteFromHash);
  const [products, setProducts] = useState<WatchEdition[]>(WATCH_COLLECTION);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [conciergeWatch, setConciergeWatch] = useState<string | undefined>(undefined);
  const pendingSectionRef = useRef<string | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = (await res.json()) as { products?: WatchEdition[] };
        if (Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      }
    } catch {
      // static preview fallback
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { products?: WatchEdition[] } | null) => {
        if (!cancelled && data && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {
        // static preview fallback
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(getRouteFromHash());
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
  }, [route.mode, route.slug]);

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

  const handleNavigateWatch = useCallback((slug: string) => {
    window.location.hash = `#/watch/${slug}`;
    setRoute({ mode: 'watch', slug });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleNavigateAdmin = useCallback(() => {
    window.location.hash = '#/admin';
    setRoute({ mode: 'admin', slug: null });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleNavigateHome = useCallback(
    (sectionHash?: string) => {
      if (window.location.hash.startsWith('#/')) {
        pendingSectionRef.current = sectionHash ?? null;
        window.history.replaceState(null, '', '#');
        setRoute({ mode: 'home', slug: null });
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

  const activeWatch =
    route.mode === 'watch' && route.slug
      ? products.find((w) => w.slug === route.slug) ?? products[0] ?? WATCH_COLLECTION[0]
      : null;

  return (
    <div className="min-h-screen bg-[#F6F2EA] text-[#17171A]">
      {route.mode !== 'admin' && (
        <Header
          activeSlug={route.slug}
          onNavigateHome={handleNavigateHome}
          onNavigateWatch={handleNavigateWatch}
          onOpenConcierge={() => handleOpenConcierge(activeWatch?.name)}
        />
      )}

      <AnimatePresence mode="wait">
        {route.mode === 'admin' ? (
          <motion.main
            key="admin"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <AdminPanel
              onBackStorefront={() => handleNavigateHome()}
              onProductsChanged={(updated) => setProducts(updated)}
            />
          </motion.main>
        ) : route.mode === 'track' ? (
          <motion.main
            key="track"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <OrderTrackingPage onBackHome={() => handleNavigateHome()} />
          </motion.main>
        ) : route.mode === 'blog' ? (
          <motion.main
            key="blog"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <BlogPage onBackHome={() => handleNavigateHome()} />
          </motion.main>
        ) : route.mode === 'legal' && route.legalDoc ? (
          <motion.main
            key={`legal-${route.legalDoc}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <LegalPage doc={route.legalDoc} onBackHome={() => handleNavigateHome()} />
          </motion.main>
        ) : activeWatch ? (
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
              products={products}
              onSelectForConcierge={(watchName) => handleOpenConcierge(watchName)}
              onNavigateWatch={handleNavigateWatch}
            />
            <CraftsmanshipSection />
          </motion.main>
        )}
      </AnimatePresence>

      {route.mode !== 'admin' && (
        <Footer
          onNavigateWatch={handleNavigateWatch}
          onNavigateHome={() => handleNavigateHome()}
          onNavigateAdmin={handleNavigateAdmin}
          onOpenConcierge={() => handleOpenConcierge(activeWatch?.name)}
        />
      )}

      <CartDrawer onOrderCompleted={refreshProducts} />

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
