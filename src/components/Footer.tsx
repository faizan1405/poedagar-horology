import { useRef } from 'react';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { WATCH_COLLECTION } from '../data/watches';
import { animateStaggerSequence } from '../lib/revealAnimations';

interface FooterProps {
  onNavigateWatch: (slug: string) => void;
  onNavigateHome: () => void;
  onNavigateAdmin: () => void;
  onOpenConcierge: () => void;
}

export function Footer({
  onNavigateWatch,
  onNavigateHome,
  onNavigateAdmin,
  onOpenConcierge,
}: FooterProps) {
  const footerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      animateStaggerSequence('.footer-reveal', footerRef.current, 0.1);
    },
    { scope: footerRef }
  );

  return (
    <footer ref={footerRef} className="border-t border-white/10 bg-[#17171A] py-16 text-[#F6F2EA]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="footer-reveal grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={onNavigateHome}
              className="font-display text-2xl tracking-[0.18em] text-[#F6F2EA] uppercase"
            >
              POEDAGAR
            </button>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#D8D2C7]/80">
              Curated quartz timepiece collection—Noir &amp; Gold Two-Tone, Midnight Blue Sunburst, and Burgundy Sunburst.
            </p>
          </div>

          <div className="md:col-span-4">
            <div className="font-mono-tech text-xs tracking-[0.2em] text-[#C9A96E] uppercase">
              Timepiece Editions
            </div>
            <ul className="mt-4 space-y-2.5 text-xs text-[#D8D2C7]/80">
              {WATCH_COLLECTION.map((watch) => (
                <li key={watch.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateWatch(watch.slug)}
                    className="transition-colors hover:text-[#F6F2EA]"
                  >
                    {watch.index} · {watch.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono-tech text-xs tracking-[0.2em] text-[#C9A96E] uppercase">
              Private Concierge
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#D8D2C7]/80">
              Request availability, sizing guidance, or direct inquiry details for any edition.
            </p>
            <button
              type="button"
              onClick={onOpenConcierge}
              className="group mt-4 inline-flex items-center gap-2 border border-[#C9A96E]/45 px-4 py-2.5 text-[13px] tracking-[0.16em] text-[#F6F2EA] uppercase transition-colors hover:border-[#C9A96E] hover:bg-[#C9A96E]/10"
            >
              <span>Open Inquiry</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#C9A96E] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-[13px] text-[#D8D2C7]/70 sm:flex-row sm:items-center">
          <span className="font-mono-tech">POEDAGAR Horology Collection</span>
          <div className="flex items-center gap-4">
            <span className="font-mono-tech">INR (₹) Storefront · Official Collection</span>
            <a href="#/privacy" className="font-mono-tech text-[#D8D2C7]/80 hover:text-[#C9A96E] hover:underline">
              Privacy
            </a>
            <a href="#/terms" className="font-mono-tech text-[#D8D2C7]/80 hover:text-[#C9A96E] hover:underline">
              Terms
            </a>
            <a href="#/shipping" className="font-mono-tech text-[#D8D2C7]/80 hover:text-[#C9A96E] hover:underline">
              Shipping
            </a>
            <a href="#/refund" className="font-mono-tech text-[#D8D2C7]/80 hover:text-[#C9A96E] hover:underline">
              Refund &amp; Return
            </a>
            <a href="#/cancellation" className="font-mono-tech text-[#D8D2C7]/80 hover:text-[#C9A96E] hover:underline">
              Cancellation
            </a>
            <a
              href="#/track-order"
              className="font-mono-tech text-[#D8D2C7] hover:text-[#C9A96E] hover:underline"
            >
              Track Order
            </a>
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="font-mono-tech text-[#C9A96E] hover:underline"
            >
              Admin Console
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
