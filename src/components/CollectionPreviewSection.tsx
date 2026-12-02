import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, ShoppingBag, X } from 'lucide-react';
import { WATCH_COLLECTION, type WatchEdition } from '../data/watches';
import { useCart } from '../context/cart-context';
import { formatInr } from '../lib/currency';
import { MagneticButton } from './MagneticButton';
import { TiltCard } from './TiltCard';
import { animateImageCurtain } from '../lib/revealAnimations';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

interface CollectionPreviewSectionProps {
  products?: WatchEdition[];
  onSelectForConcierge: (watchName: string) => void;
  onNavigateWatch: (slug: string) => void;
}

export function CollectionPreviewSection({
  products = WATCH_COLLECTION,
  onSelectForConcierge,
  onNavigateWatch,
}: CollectionPreviewSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const clipImageRef = useRef<HTMLDivElement>(null);

  const [selectedId, setSelectedId] = useState<string>(products[0]?.id ?? WATCH_COLLECTION[0].id);
  const selectedWatch = products.find((w) => w.id === selectedId) ?? products[0] ?? WATCH_COLLECTION[0];
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !sectionRef.current) return;

      if (headingRef.current) {
        const split = SplitText.create(headingRef.current, {
          type: 'words,lines',
          mask: 'lines',
        });
        gsap.from(split.words, {
          yPercent: 105,
          opacity: 0,
          filter: 'blur(6px)',
          duration: 0.8,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'filter,transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });
      }

      animateImageCurtain(clipImageRef.current, 'left', sectionRef.current, 0.1);
      if (false && clipImageRef.current) {
        gsap.fromTo(
          clipImageRef.current,
          { clipPath: 'inset(0 0 100% 0)' },
          {
            clipPath: 'inset(0 0 0% 0)',
            duration: 1.0,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: {
              trigger: clipImageRef.current,
              start: 'top 82%',
              once: true,
            },
          }
        );
      }

      gsap.from('.collection-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  const handleSelectWatch = (watch: WatchEdition) => {
    setSelectedId(watch.id);
    setActivePhotoIdx(0);
  };

  const handleAddToBag = () => {
    addItem(selectedWatch);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const fallbackPhoto = { src: selectedWatch.image, label: selectedWatch.name, caption: selectedWatch.subtitle };
  const activePhoto = selectedWatch.gallery[activePhotoIdx] ?? selectedWatch.gallery[0] ?? fallbackPhoto;
  const secondaryPhoto =
    (selectedWatch.gallery.length > 0
      ? selectedWatch.gallery[(activePhotoIdx + 1) % selectedWatch.gallery.length]
      : undefined) ??
    selectedWatch.gallery[0] ??
    fallbackPhoto;

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="relative border-t border-[#17171A]/10 bg-[#F6F2EA] py-24 text-[#17171A] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="collection-reveal font-mono-tech text-[13px] tracking-[0.22em] text-[#8B6524] uppercase">
              The Trio · Curated Collection
            </p>
            <h2
              ref={headingRef}
              className="font-display mt-3 text-4xl font-normal tracking-[-0.02em] text-[#17171A] sm:text-5xl"
            >
              Three Signatures.{' '}
              <span className="italic text-[#8B6524]">One Standard.</span>
            </h2>
          </div>
          <p className="collection-reveal max-w-md text-sm leading-relaxed text-[#5A554C]">
            Explore all three POEDAGAR editions in warm natural daylight, add directly to your bag, or open each dedicated gallery page.
          </p>
        </div>

        {/* Interactive 3-Watch Light Editorial Showcase */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: 3D Tilt Selector Cards */}
          <div className="collection-reveal flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="space-y-3">
              {products.map((watch) => {
                const isSelected = selectedWatch.id === watch.id;
                return (
                  <TiltCard key={watch.id} maxTilt={3.5}>
                    <button
                      type="button"
                      onClick={() => handleSelectWatch(watch)}
                      className={`group w-full border p-5 text-left transition-all duration-300 ${
                        isSelected
                          ? 'border-[#8B6524] bg-white shadow-md'
                          : 'border-[#17171A]/12 bg-[#EAE3D5]/55 hover:border-[#17171A]/30 hover:bg-white/85'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tech text-[13px] tracking-[0.2em] text-[#8B6524]">
                          EDITION {watch.index}
                        </span>
                        <span className="font-mono-tech text-xs text-[#17171A]/75">
                          {formatInr(watch.pricePaise)}
                        </span>
                      </div>
                      <div className="font-display mt-2 text-2xl font-normal text-[#17171A]">
                        {watch.name}
                      </div>
                      <div className="mt-1 text-xs text-[#5A554C]">{watch.subtitle}</div>
                    </button>
                  </TiltCard>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-3">
              <MagneticButton
                type="button"
                onClick={handleAddToBag}
                style={{ ['--fill-bg' as string]: '#8B6524' }}
                className="btn-fill-slide inline-flex flex-1 items-center justify-center gap-2 bg-[#17171A] px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase"
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#C9A96E]" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5 text-[#C9A96E]" />
                    <span>Add to Bag</span>
                  </>
                )}
              </MagneticButton>

              <MagneticButton
                type="button"
                onClick={() => onNavigateWatch(selectedWatch.slug)}
                style={{ ['--fill-bg' as string]: '#8B6524' }}
                className="btn-fill-slide group inline-flex flex-1 items-center justify-center gap-2 border border-[#8B6524] bg-[#8B6524]/10 px-5 py-3.5 text-xs font-medium tracking-[0.16em] text-[#17171A] uppercase transition-colors hover:text-[#F6F2EA]"
              >
                <span>Product Page</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>
            </div>
          </div>

          {/* Right: Clip-Path Reveal + Secondary Hover Image + Quick-View Bar */}
          <div
            id="specifications"
            className="collection-reveal grid grid-cols-1 overflow-hidden border border-[#17171A]/12 bg-white shadow-sm md:grid-cols-2 lg:col-span-7"
          >
            <div ref={clipImageRef} className="flex flex-col bg-[#EAE3D5]/45">
              <button
                type="button"
                onClick={() => onNavigateWatch(selectedWatch.slug)}
                aria-label={`Open ${selectedWatch.name} product page`}
                className="group relative aspect-square w-full overflow-hidden bg-[#EAE3D5] text-left"
              >
                {/* Primary Photo */}
                <img
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  className="h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
                {/* Secondary Hover Crossfade Photo */}
                <img
                  src={secondaryPhoto.src}
                  alt={secondaryPhoto.alt}
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] group-hover:opacity-100"
                />
                {/* Alabaster Quick-View Slide-Up Bar */}
                <span className="font-mono-tech absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between border-t border-[#17171A]/10 bg-[#F6F2EA]/95 px-4 py-3 text-xs tracking-[0.16em] text-[#17171A] uppercase opacity-0 backdrop-blur-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100">
                  <span>Open Dedicated Gallery</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#8B6524]" />
                </span>
              </button>

              {/* 3-Photo Quick Thumbnail Strip */}
              <div className="grid grid-cols-3 gap-2 border-t border-[#17171A]/10 bg-[#F6F2EA] p-2.5">
                {selectedWatch.gallery.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    aria-label={`View ${photo.label}`}
                    className={`relative aspect-square overflow-hidden border transition-all duration-200 ${
                      idx === activePhotoIdx
                        ? 'border-[#8B6524] ring-1 ring-[#8B6524]'
                        : 'border-[#17171A]/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-xs tracking-[0.2em] text-[#8B6524] uppercase">
                    Verified Specifications
                  </span>
                  <span className="font-mono-tech text-xs font-medium text-[#17171A]">
                    {formatInr(selectedWatch.pricePaise)}{' '}
                    {''}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-3xl font-normal text-[#17171A]">
                  {selectedWatch.name}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5A554C]">
                  {selectedWatch.dialColor} · {selectedWatch.bezelFinish}
                </p>

                <dl className="mt-6 space-y-2.5 border-t border-[#17171A]/10 pt-5">
                  {selectedWatch.specs.slice(0, 6).map((spec) => (
                    <div key={spec.label} className="flex items-center justify-between gap-3 text-xs">
                      <dt className="text-[#5A554C]">{spec.label}</dt>
                      <dd className="font-mono-tech text-right text-[#17171A]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 flex items-center justify-between gap-2 border-t border-[#17171A]/10 pt-4 text-[13px] text-[#5A554C]">
                <button
                  type="button"
                  onClick={() => setDetailOpen(true)}
                  className="inline-flex items-center gap-1.5 font-medium text-[#17171A] transition-colors hover:text-[#8B6524]"
                >
                  <Check className="h-3.5 w-3.5 text-[#8B6524]" />
                  <span>Full Parameter Sheet</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectForConcierge(selectedWatch.name)}
                  className="nav-link-underline font-mono-tech text-xs tracking-[0.14em] text-[#8B6524] uppercase"
                >
                  Concierge
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Animated Spec Sheet Modal */}
      <AnimatePresence>
        {detailOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedWatch.name} Specifications`}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDetailOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-lg border border-[#17171A]/15 bg-[#F6F2EA] p-6 text-[#17171A] shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setDetailOpen(false)}
                aria-label="Close specifications"
                className="absolute top-4 right-4 p-2 text-[#5A554C] transition-colors hover:text-[#17171A]"
              >
                <X className="h-5 w-5" />
              </button>

              <span className="font-mono-tech text-xs tracking-[0.2em] text-[#8B6524] uppercase">
                POEDAGAR · Verified Parameter Sheet
              </span>
              <h3 className="font-display mt-2 text-3xl font-normal text-[#17171A]">
                {selectedWatch.name}
              </h3>

              <dl className="mt-6 space-y-3 border-t border-[#17171A]/12 pt-5">
                {selectedWatch.specs.map((spec) => (
                  <div key={spec.label} className="text-xs sm:text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-[#5A554C]">{spec.label}</dt>
                      <dd className="font-mono-tech text-right text-[#17171A]">{spec.value}</dd>
                    </div>
                    {spec.note && (
                      <p className="mt-1 text-[13px] text-[#8B6524]">{spec.note}</p>
                    )}
                  </div>
                ))}
              </dl>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
