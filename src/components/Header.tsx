import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Menu, ShoppingBag, X } from 'lucide-react';
import { WATCH_COLLECTION } from '../data/watches';
import { useCart } from '../context/cart-context';

interface HeaderProps {
  activeSlug: string | null;
  onNavigateHome: (hash?: string) => void;
  onNavigateWatch: (slug: string) => void;
  onOpenConcierge: () => void;
}

export function Header({
  activeSlug,
  onNavigateHome,
  onNavigateWatch,
  onOpenConcierge,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { totalCount, openCart } = useCart();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#17171A]/10 bg-[#F6F2EA]/90 text-[#17171A] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onNavigateHome();
          }}
          className="flex items-center gap-3 text-[#17171A] transition-opacity hover:opacity-80"
        >
          <span className="font-display text-2xl font-medium tracking-[0.18em] uppercase">
            POEDAGAR
          </span>
          <span className="hidden h-3.5 w-px bg-[#17171A]/20 sm:inline-block" />
          <span className="font-mono-tech hidden text-xs tracking-[0.22em] text-[#8B6524] uppercase sm:inline-block">
            Horology
          </span>
        </button>

        <nav className="hidden items-center gap-7 text-[13px] tracking-[0.16em] text-[#5A554C] uppercase md:flex">
          <button
            type="button"
            onClick={() => onNavigateHome('#architecture')}
            className="nav-link-underline transition-colors hover:text-[#17171A]"
          >
            Disassembly
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('#collection')}
            className="nav-link-underline transition-colors hover:text-[#17171A]"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('#craftsmanship')}
            className="nav-link-underline transition-colors hover:text-[#17171A]"
          >
            Craftsmanship
          </button>
          <a
            href="#/blog"
            className="nav-link-underline transition-colors hover:text-[#17171A]"
          >
            Blog
          </a>
          <span className="h-3 w-px bg-[#17171A]/15" />
          {WATCH_COLLECTION.map((w) => (
            <button
              key={w.id}
              type="button"
              data-active={activeSlug === w.slug ? 'true' : 'false'}
              onClick={() => onNavigateWatch(w.slug)}
              className={`nav-link-underline font-mono-tech transition-colors ${
                activeSlug === w.slug ? 'font-semibold text-[#8B6524]' : 'hover:text-[#17171A]'
              }`}
            >
              {w.index}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag (${totalCount} items)`}
            className="relative inline-flex items-center gap-2 border border-[#17171A]/15 bg-white/80 px-3 py-2 text-[13px] font-medium tracking-[0.14em] text-[#17171A] uppercase transition-colors hover:border-[#8B6524]"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-[#8B6524]" />
            <span className="hidden sm:inline">Bag</span>
            <motion.span
              key={totalCount}
              initial={{ scale: 1.35 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="font-mono-tech inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#17171A] px-1 text-xs text-[#F6F2EA]"
            >
              {totalCount}
            </motion.span>
          </button>

          <button
            type="button"
            onClick={onOpenConcierge}
            style={{ ['--fill-bg' as string]: '#8B6524' }}
            className="btn-fill-slide group hidden items-center gap-2 border border-[#8B6524]/45 bg-[#8B6524]/10 px-3.5 py-2 text-[13px] font-medium tracking-[0.16em] text-[#17171A] uppercase transition-colors hover:border-[#8B6524] hover:text-[#F6F2EA] sm:inline-flex"
          >
            <span>Concierge</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#8B6524] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F6F2EA]" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex p-2 text-[#17171A] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#17171A]/10 bg-[#F6F2EA] md:hidden"
          >
            <div className="flex flex-col gap-4 px-5 py-6 text-xs tracking-[0.16em] text-[#5A554C] uppercase">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateHome('#architecture');
                }}
                className="text-left hover:text-[#17171A]"
              >
                Disassembly
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateHome('#collection');
                }}
                className="text-left hover:text-[#17171A]"
              >
                Collection
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onNavigateHome('#craftsmanship');
                }}
                className="text-left hover:text-[#17171A]"
              >
                Craftsmanship
              </button>
              <a
                href="#/blog"
                onClick={() => setMobileOpen(false)}
                className="text-left hover:text-[#17171A]"
              >
                Blog
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenConcierge();
                }}
                className="text-left text-[#8B6524]"
              >
                Private Concierge
              </button>
              <div className="border-t border-[#17171A]/10 pt-3">
                <div className="font-mono-tech mb-2 text-xs text-[#8B6524]">
                  Dedicated Editions
                </div>
                <div className="flex flex-col gap-2.5">
                  {WATCH_COLLECTION.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        onNavigateWatch(w.slug);
                      }}
                      className={`text-left ${
                        activeSlug === w.slug ? 'font-semibold text-[#8B6524]' : 'text-[#17171A]'
                      }`}
                    >
                      {w.index} · {w.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
