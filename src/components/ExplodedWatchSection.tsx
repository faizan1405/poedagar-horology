import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function getExplosionFactor(progress: number): number {
  if (progress <= 0.14) return 0;
  if (progress < 0.44) {
    const t = (progress - 0.14) / 0.3;
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  if (progress <= 0.62) return 1;
  if (progress < 0.9) {
    const t = (progress - 0.62) / 0.28;
    const inv = 1 - t;
    return inv < 0.5 ? 4 * inv * inv * inv : 1 - Math.pow(-2 * inv + 2, 3) / 2;
  }
  return 0;
}

type StageLabel = 'Assembled' | 'Disassembling' | 'Exploded View' | 'Reassembling';

function getStageLabel(progress: number): StageLabel {
  if (progress <= 0.14 || progress >= 0.9) return 'Assembled';
  if (progress < 0.44) return 'Disassembling';
  if (progress <= 0.62) return 'Exploded View';
  return 'Reassembling';
}

const LAYER_CALLOUTS = [
  {
    id: 'crystal',
    title: 'CRYSTAL LENS',
    spec: 'Scratch-Resistant Crystal',
    yPct: 11,
    dotX: 48,
    threshold: 0.22,
  },
  {
    id: 'dial',
    title: 'DIAL',
    spec: 'Midnight Blue Sunburst · 50M',
    yPct: 24,
    dotX: 49,
    threshold: 0.32,
  },
  {
    id: 'hands',
    title: 'HANDS',
    spec: 'Faceted Silver Dauphine',
    yPct: 34,
    dotX: 47,
    threshold: 0.42,
  },
  {
    id: 'movement',
    title: 'MOVEMENT',
    spec: 'Japanese / Swiss Quartz',
    yPct: 46,
    dotX: 49,
    threshold: 0.52,
  },
  {
    id: 'case',
    title: 'CASE & CROWN',
    spec: 'Corrosion-Resistant Stainless Steel',
    yPct: 60,
    dotX: 52,
    threshold: 0.62,
  },
  {
    id: 'strap',
    title: 'STRAP',
    spec: 'Adjustable Link · Deployment Clasp',
    yPct: 79,
    dotX: 50,
    threshold: 0.72,
  },
];

export function ExplodedWatchSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const [progress, setProgress] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0.52
      : 0
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=210%',
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1,
        onUpdate: (self) => {
          setProgress(self.progress);
        },
      });

      return () => {
        st.kill(false);
      };
    },
    { scope: wrapperRef }
  );

  const factor = getExplosionFactor(progress);
  const stageLabel = getStageLabel(progress);

  // Crisp S-curve optical crossfade between Assembled and Exploded studio photographs
  const explodedOpacity = Math.pow(factor, 1.05);
  const assembledOpacity = Math.max(0, 1 - Math.pow(factor, 0.9));

  return (
    <div ref={wrapperRef}>
      <section
        id="architecture"
        ref={sectionRef}
        className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden border-t border-white/10 bg-[#070709] pt-20 text-[#F6F2EA]"
      >
        {/* Top Editorial Header Overlay */}
        <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl items-end justify-between px-5 pb-3 sm:px-8 lg:px-12">
          <div>
            <div className="font-mono-tech flex items-center gap-3 text-xs tracking-[0.22em] text-[#C9A96E] uppercase">
              <span>{stageLabel}</span>
              <span className="h-px w-8 bg-[#C9A96E]/60" />
              <span className="font-semibold text-[#F6F2EA]">{Math.round(progress * 100)}%</span>
            </div>
            <h2 className="font-display mt-1.5 text-[clamp(2rem,3.8vw,3.5rem)] leading-[1.0] font-normal tracking-[-0.02em] text-[#F6F2EA]">
              Crafted in <span className="italic text-[#C9A96E]">Layers.</span>
            </h2>
          </div>
        </div>

        {/* Full-Bleed 16:9 Photorealistic Studio Stage */}
        <div className="relative mx-auto w-full max-w-[1440px] aspect-[16/9] max-h-[88vh] overflow-hidden">
          {/* Assembled Ultra-Realistic Midnight Blue Watch */}
          <img
            src="/assets/watch-blue-assembled-dark.jpg"
            alt="POEDAGAR Midnight Blue Sunburst 50M — Assembled"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-75 will-change-transform"
            style={{
              opacity: assembledOpacity,
              transform: `scale(${1 + factor * 0.04}) translateY(${factor * -10}px)`,
            }}
          />

          {/* Exploded Ultra-Realistic Midnight Blue Watch */}
          <img
            src="/assets/watch-blue-exploded-dark.jpg"
            alt="POEDAGAR Midnight Blue Sunburst 50M — Exploded View"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-75 will-change-transform"
            style={{
              opacity: explodedOpacity,
              transform: `scale(${1.03 - factor * 0.03}) translateY(${(1 - factor) * 12}px)`,
            }}
          />

          {/* Subtle edge vignette to blend seamlessly into dark canvas */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/65" />

          {/* Animated Desktop Leader Lines & Luxury Callout Cards (Right Side) */}
          <div className="pointer-events-none absolute inset-0 hidden md:block">
            {LAYER_CALLOUTS.map((item) => {
              const localVis = Math.max(0, Math.min(1, (factor - item.threshold * 0.45) / 0.35));
              return (
                <div
                  key={item.id}
                  className="absolute left-0 right-0 flex items-center"
                  style={{
                    top: `${item.yPct}%`,
                    transform: 'translateY(-50%)',
                    opacity: localVis,
                  }}
                >
                  {/* Glowing anchor dot on the watch layer */}
                  <div
                    className="absolute h-2 w-2 rounded-full bg-[#E5C98E] shadow-[0_0_10px_#C9A96E]"
                    style={{ left: `${item.dotX}%` }}
                  />
                  {/* Hairline horizontal gold leader line */}
                  <div
                    className="absolute h-px origin-left bg-gradient-to-r from-[#E5C98E] to-[#C9A96E]/55"
                    style={{
                      left: `${item.dotX + 0.6}%`,
                      width: `${60 - item.dotX}%`,
                      transform: `scaleX(${localVis})`,
                    }}
                  />
                  {/* Luxury Framed Callout Box */}
                  <div
                    className="absolute border border-[#C9A96E]/45 bg-[#0C0C10]/82 px-4 py-2 backdrop-blur-md"
                    style={{
                      left: '61%',
                      width: '32%',
                      maxWidth: '370px',
                      transform: `translateX(${(1 - localVis) * 16}px)`,
                    }}
                  >
                    <div className="font-display text-[clamp(13px,1.15vw,18px)] tracking-[0.14em] text-[#F6F2EA] uppercase">
                      {item.title}
                    </div>
                    <div className="font-mono-tech mt-0.5 text-[clamp(11px,0.85vw,13px)] tracking-[0.1em] text-[#D8D2C7]/85 uppercase">
                      {item.spec}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Compact Spec Strip + Illustrative Disclaimer */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-5 pb-6 sm:px-8 lg:px-12">
          <div className="grid grid-cols-2 gap-2 md:hidden">
            {LAYER_CALLOUTS.map((item) => (
              <div
                key={item.id}
                className="border border-[#C9A96E]/30 bg-[#0C0C10]/90 px-3 py-2"
              >
                <div className="font-display text-xs tracking-[0.12em] text-[#C9A96E] uppercase">
                  {item.title}
                </div>
                <div className="font-mono-tech mt-0.5 text-[11px] text-[#D8D2C7]/85">
                  {item.spec}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 text-xs text-[#D8D2C7]/65">
            <span>
              Illustrative internal movement visualization; exterior case, dial, crystal, and bracelet match the POEDAGAR Midnight Blue 50M edition.
            </span>
            <span className="font-mono-tech text-[#C9A96E]">
              5 ATM (50M) · Stainless Steel · Quartz
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
