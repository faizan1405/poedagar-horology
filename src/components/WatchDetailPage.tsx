import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { SplitText } from 'gsap/SplitText';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { WATCH_COLLECTION, type WatchEdition } from '../data/watches';
import { useCart } from '../context/cart-context';
import { formatInr } from '../lib/currency';
import { MagneticButton } from './MagneticButton';
import { TiltCard } from './TiltCard';

gsap.registerPlugin(useGSAP, SplitText);

interface WatchDetailPageProps {
  watch: WatchEdition;
  onBackHome: () => void;
  onSelectWatch: (slug: string) => void;
  onOpenConcierge: (watchName: string) => void;
}

export function WatchDetailPage({
  watch,
  onBackHome,
  onSelectWatch,
  onOpenConcierge,
}: WatchDetailPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [macroZoom, setMacroZoom] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [watch.slug]);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !pageRef.current) return;

      if (titleRef.current) {
        const split = SplitText.create(titleRef.current, {
          type: 'words,lines',
          mask: 'lines',
        });
        gsap.from(split.words, {
          yPercent: 105,
          opacity: 0,
          filter: 'blur(6px)',
          duration: 0.75,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'filter,transform,opacity',
        });
      }

      gsap.from('.detail-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    { scope: pageRef, dependencies: [watch.slug] }
  );

  const currentPhoto = watch.gallery[photoIdx] ?? watch.gallery[0];

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        setPhotoIdx((i) => (i + 1) % watch.gallery.length);
      } else {
        setPhotoIdx((i) => (i - 1 + watch.gallery.length) % watch.gallery.length);
      }
    }
    touchStartX.current = null;
  };

  const handleAddToBag = () => {
    addItem(watch);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F6F2EA] pt-24 pb-24 text-[#17171A]">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Top Breadcrumb + Edition Switcher */}
        <div className="detail-reveal flex flex-col justify-between gap-4 border-b border-[#17171A]/12 pb-6 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onBackHome}
            className="group inline-flex items-center gap-2 text-xs tracking-[0.16em] text-[#5A554C] uppercase transition-colors hover:text-[#17171A]"
          >
            <ArrowLeft className="h-4 w-4 text-[#8B6524] transition-transform duration-300 group-hover:-translate-x-1" />
            <span>Back to Collection</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {WATCH_COLLECTION.map((item) => {
              const active = item.slug === watch.slug;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectWatch(item.slug)}
                  className={`font-mono-tech border px-3 py-1.5 text-[11px] tracking-[0.14em] uppercase transition-colors ${
                    active
                      ? 'border-[#8B6524] bg-[#8B6524] text-[#F6F2EA]'
                      : 'border-[#17171A]/15 bg-[#EAE3D5]/70 text-[#5A554C] hover:border-[#17171A]/40 hover:text-[#17171A]'
                  }`}
                >
                  {item.index} · {item.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Editorial Split */}
        <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left: Interactive 3-Photo Gallery with Smooth Crossfade, Swipe & Zoom */}
          <div className="detail-reveal lg:col-span-6">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative overflow-hidden border border-[#17171A]/12 bg-[#EAE3D5]"
            >
              <div className="relative aspect-square w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentPhoto.src}
                    src={currentPhoto.src}
                    alt={currentPhoto.alt}
                    initial={{ opacity: 0.35, scale: 1.03 }}
                    animate={{ opacity: 1, scale: macroZoom ? 1.35 : 1 }}
                    exit={{ opacity: 0.35 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>
              </div>

              {/* Prev / Next Gallery Arrows */}
              <button
                type="button"
                onClick={() =>
                  setPhotoIdx((i) => (i - 1 + watch.gallery.length) % watch.gallery.length)
                }
                aria-label="Previous gallery photo"
                className="absolute top-1/2 left-3 -translate-y-1/2 border border-[#17171A]/15 bg-[#F6F2EA]/85 p-2 text-[#17171A] backdrop-blur-sm transition-colors hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPhotoIdx((i) => (i + 1) % watch.gallery.length)}
                aria-label="Next gallery photo"
                className="absolute top-1/2 right-3 -translate-y-1/2 border border-[#17171A]/15 bg-[#F6F2EA]/85 p-2 text-[#17171A] backdrop-blur-sm transition-colors hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setMacroZoom((z) => !z)}
                className="font-mono-tech absolute right-4 bottom-4 inline-flex items-center gap-2 border border-[#17171A]/15 bg-[#F6F2EA]/90 px-3.5 py-2 text-[10px] tracking-[0.16em] text-[#17171A] uppercase backdrop-blur-md transition-colors hover:border-[#8B6524]"
              >
                {macroZoom ? (
                  <>
                    <ZoomOut className="h-3.5 w-3.5 text-[#8B6524]" />
                    <span>Reset Zoom</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5 text-[#8B6524]" />
                    <span>Zoom Detail</span>
                  </>
                )}
              </button>
            </div>

            {/* 3-Photo Thumbnails */}
            <div className="mt-4 grid grid-cols-3 gap-3">
              {watch.gallery.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setPhotoIdx(idx)}
                  className={`group overflow-hidden border bg-white p-1.5 text-left transition-all duration-200 ${
                    idx === photoIdx
                      ? 'border-[#8B6524] ring-1 ring-[#8B6524]'
                      : 'border-[#17171A]/12 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="aspect-square w-full overflow-hidden bg-[#EAE3D5]">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="font-mono-tech mt-1.5 truncate text-[10px] tracking-[0.1em] text-[#5A554C] uppercase">
                    {photo.label}
                  </div>
                </button>
              ))}
            </div>

            {/* Macro Highlights */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {watch.macroHighlights.map((hl) => (
                <TiltCard key={hl.title} maxTilt={3}>
                  <div className="h-full border border-[#17171A]/12 bg-white/80 p-4 transition-colors hover:border-[#8B6524]/55">
                    <div className="font-mono-tech text-[10px] tracking-[0.16em] text-[#8B6524] uppercase">
                      {hl.title}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#5A554C]">{hl.detail}</p>
                  </div>
                </TiltCard>
              ))}
            </div>
          </div>

          {/* Right: Editorial Copy + Demo Pricing + Verified Specifications */}
          <div className="detail-reveal flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="font-mono-tech flex items-center gap-3 text-[11px] tracking-[0.2em] text-[#8B6524] uppercase">
                <span>Edition {watch.index}</span>
                <span className="h-px w-6 bg-[#8B6524]/50" />
                <span>POEDAGAR</span>
              </div>

              <h1
                ref={titleRef}
                className="font-display mt-3 text-4xl leading-[1.04] font-normal tracking-[-0.02em] text-[#17171A] sm:text-5xl lg:text-6xl"
              >
                {watch.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <span className="font-mono-tech text-lg font-medium text-[#17171A]">
                  {formatInr(watch.pricePaise)}
                </span>
                {watch.isDemoPrice && (
                  <span className="font-mono-tech border border-[#8B6524]/40 bg-[#EAE3D5] px-2.5 py-0.5 text-[10px] tracking-[0.14em] text-[#8B6524] uppercase">
                    Demo Pricing
                  </span>
                )}
                <span className="font-mono-tech text-[11px] text-[#5A554C]">
                  · {watch.stockQty > 0 ? `${watch.stockQty} in stock` : 'Out of stock'}
                </span>
              </div>

              <p className="mt-3 text-sm tracking-[0.04em] text-[#8B6524]">{watch.tagline}</p>

              <p className="mt-5 text-sm leading-relaxed text-[#5A554C] sm:text-base">
                {watch.editorialStory}
              </p>

              {/* Purchase & Concierge Actions */}
              <div className="mt-8 flex flex-wrap gap-3">
                <MagneticButton
                  type="button"
                  onClick={handleAddToBag}
                  style={{ ['--fill-bg' as string]: '#8B6524' }}
                  className="btn-fill-slide inline-flex flex-1 items-center justify-center gap-2.5 bg-[#17171A] px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase"
                >
                  {justAdded ? (
                    <>
                      <Check className="h-4 w-4 text-[#C9A96E]" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 text-[#C9A96E]" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </MagneticButton>

                <MagneticButton
                  type="button"
                  onClick={() => onOpenConcierge(watch.name)}
                  style={{ ['--fill-bg' as string]: '#8B6524' }}
                  className="btn-fill-slide group inline-flex flex-1 items-center justify-center gap-2 border border-[#8B6524] bg-transparent px-6 py-4 text-xs font-medium tracking-[0.16em] text-[#17171A] uppercase transition-colors hover:text-[#F6F2EA]"
                >
                  <span>Private Concierge</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </MagneticButton>
              </div>

              {/* Verified Parameter Table */}
              <div className="mt-10 border-t border-[#17171A]/12 pt-6">
                <h2 className="font-mono-tech text-[11px] tracking-[0.2em] text-[#8B6524] uppercase">
                  Verified Specifications
                </h2>

                <dl className="mt-4 divide-y divide-[#17171A]/10">
                  {watch.specs.map((spec) => (
                    <div key={spec.label} className="py-3">
                      <div className="flex items-center justify-between gap-4 text-xs sm:text-sm">
                        <dt className="text-[#5A554C]">{spec.label}</dt>
                        <dd className="font-mono-tech text-right text-[#17171A]">{spec.value}</dd>
                      </div>
                      {spec.note && (
                        <p className="mt-1 text-[11px] leading-relaxed text-[#8B6524]">
                          {spec.note}
                        </p>
                      )}
                    </div>
                  ))}
                </dl>

                {watch.specDisclaimer && (
                  <div className="mt-4 flex items-start gap-2.5 border border-[#17171A]/12 bg-[#EAE3D5]/70 p-3.5 text-[11px] leading-relaxed text-[#5A554C]">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8B6524]" />
                    <span>{watch.specDisclaimer}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
