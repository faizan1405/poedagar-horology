import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

type StageLabel = 'Assembled' | 'Separating Crystal & Dial' | 'Revealing Caliber' | 'Fully Exploded';

function getStageLabel(pct: number): StageLabel {
  if (pct <= 4) return 'Assembled';
  if (pct < 45) return 'Separating Crystal & Dial';
  if (pct < 85) return 'Revealing Caliber';
  return 'Fully Exploded';
}

// Each layer starts compressed downward (assembledOffsetYPct) at 0% and glides smoothly to 0% (its natural exploded Y) at 100%
const PHYSICAL_LAYERS = [
  {
    id: 'strap',
    src: '/assets/watch-blue-layers/06_strap.png',
    alt: 'Adjustable Stainless Steel Multi-Link Bracelet',
    assembledOffsetYPct: 0,
    startAt: 0.0,
    endAt: 0.3,
    zIndex: 10,
  },
  {
    id: 'case',
    src: '/assets/watch-blue-layers/05_case.png',
    alt: 'Corrosion-Resistant Stainless Steel Case & Crown',
    assembledOffsetYPct: 3.5,
    startAt: 0.04,
    endAt: 0.55,
    zIndex: 20,
  },
  {
    id: 'movement',
    src: '/assets/watch-blue-layers/04_movement.png',
    alt: 'Precision Quartz Movement',
    assembledOffsetYPct: 14.5,
    startAt: 0.1,
    endAt: 0.72,
    zIndex: 30,
  },
  {
    id: 'hands',
    src: '/assets/watch-blue-layers/03_hands.png',
    alt: 'Faceted Silver Dauphine Hands',
    assembledOffsetYPct: 24.5,
    startAt: 0.14,
    endAt: 0.82,
    zIndex: 40,
  },
  {
    id: 'dial',
    src: '/assets/watch-blue-layers/02_dial.png',
    alt: 'Midnight Blue Sunburst 50M Dial',
    assembledOffsetYPct: 32.5,
    startAt: 0.18,
    endAt: 0.9,
    zIndex: 50,
  },
  {
    id: 'crystal',
    src: '/assets/watch-blue-layers/01_crystal.png',
    alt: 'Scratch-Resistant Crystal Lens',
    assembledOffsetYPct: 43.5,
    startAt: 0.22,
    endAt: 0.98,
    zIndex: 60,
  },
];

const LAYER_CALLOUTS = [
  {
    id: 'crystal',
    title: 'CRYSTAL LENS',
    spec: 'Scratch-Resistant Crystal',
    yPct: 11,
    dotX: 48,
    revealStart: 0.22,
  },
  {
    id: 'dial',
    title: 'DIAL',
    spec: 'Midnight Blue Sunburst · 50M',
    yPct: 24,
    dotX: 49,
    revealStart: 0.34,
  },
  {
    id: 'hands',
    title: 'HANDS',
    spec: 'Faceted Silver Dauphine',
    yPct: 34,
    dotX: 47,
    revealStart: 0.46,
  },
  {
    id: 'movement',
    title: 'MOVEMENT',
    spec: 'Japanese / Swiss Quartz',
    yPct: 46,
    dotX: 49,
    revealStart: 0.58,
  },
  {
    id: 'case',
    title: 'CASE & CROWN',
    spec: 'Corrosion-Resistant Stainless Steel',
    yPct: 60,
    dotX: 52,
    revealStart: 0.70,
  },
  {
    id: 'strap',
    title: 'STRAP',
    spec: 'Adjustable Link · Deployment Clasp',
    yPct: 79,
    dotX: 50,
    revealStart: 0.82,
  },
];

export function ExplodedWatchSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const [progress, setProgress] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1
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
        end: '+=320%',
        pin: true,
        scrub: 0.6,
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

  const pct = Math.round(clamp01(progress) * 100);
  const stageLabel = getStageLabel(pct);

  return (
    <div ref={wrapperRef}>
      <section
        id="architecture"
        ref={sectionRef}
        className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden border-t border-white/10 bg-[#070709] pt-20 text-[#F6F2EA]"
      >
        {/* Top Editorial Header */}
        <div className="pointer-events-none relative z-20 mx-auto flex w-full max-w-7xl items-end justify-between px-5 pb-3 sm:px-8 lg:px-12">
          <div>
            <div className="font-mono-tech flex items-center gap-3 text-xs tracking-[0.22em] text-[#C9A96E] uppercase">
              <span>{stageLabel}</span>
              <span className="h-px w-8 bg-[#C9A96E]/60" />
              <span className="font-semibold text-[#F6F2EA]">{pct}%</span>
            </div>
            <h2 className="font-display mt-1.5 text-[clamp(2rem,3.8vw,3.5rem)] leading-[1.0] font-normal tracking-[-0.02em] text-[#F6F2EA]">
              Crafted in <span className="italic text-[#C9A96E]">Layers.</span>
            </h2>
          </div>

          {/* Smooth 0% -> 100% linear progress rail */}
          <div className="hidden w-52 sm:block">
            <div className="font-mono-tech flex justify-between text-[11px] tracking-[0.16em] text-[#D8D2C7]/70 uppercase">
              <span>0% Sealed</span>
              <span>100% Exploded</span>
            </div>
            <div className="mt-1.5 h-[2px] w-full bg-white/15">
              <div
                className="h-full bg-[#C9A96E]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Full-Bleed 16:9 Physical Multi-Layer Disassembly Stage */}
        <div className="relative mx-auto w-full max-w-[1440px] aspect-[16/9] max-h-[84vh] overflow-hidden">
          {/* Clean Dark Veined Marble Studio Background Plate */}
          <img
            src="/assets/watch-blue-layers/bg_studio.jpg"
            alt="Dark veined marble studio backdrop"
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Subtle warm golden ambient light bloom that intensifies as caliber is revealed */}
          <div
            className="pointer-events-none absolute inset-0 z-[5] transition-opacity duration-150"
            style={{
              opacity: 0.18 + progress * 0.45,
              background:
                'radial-gradient(circle at 38% 46%, rgba(201, 169, 110, 0.28) 0%, rgba(201, 169, 110, 0.06) 36%, transparent 66%)',
            }}
          />

          {/* 6 Independent Ultra-Realistic Watch Layers physically translating on scroll */}
          {PHYSICAL_LAYERS.map((layer) => {
            const localT = easeOutCubic(
              (progress - layer.startAt) / Math.max(0.01, layer.endAt - layer.startAt)
            );
            const currentOffsetY = layer.assembledOffsetYPct * (1 - localT);
            // Hide internal movement slightly until case & dial start parting so assembled watch looks sealed
            const layerOpacity =
              layer.id === 'movement'
                ? clamp01(0.15 + localT * 1.4)
                : layer.id === 'hands'
                  ? clamp01(0.35 + localT * 1.2)
                  : 1;

            return (
              <img
                key={layer.id}
                src={layer.src}
                alt={layer.alt}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform"
                style={{
                  zIndex: layer.zIndex,
                  opacity: layerOpacity,
                  transform: `translate3d(0, ${currentOffsetY.toFixed(3)}%, 0)`,
                }}
              />
            );
          })}

          {/* Subtle edge vignette */}
          <div className="pointer-events-none absolute inset-0 z-[70] bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/45" />

          {/* Animated Desktop SVG Arrow Pointers & Luxury Callout Cards (Right Side) */}
          <div className="pointer-events-none absolute inset-0 z-[80] hidden md:block">
            {LAYER_CALLOUTS.map((item, idx) => {
              const localVis = easeOutCubic((progress - item.revealStart) / 0.14);
              const nextStart = LAYER_CALLOUTS[idx + 1]?.revealStart ?? 1.05;
              const isCurrent = progress >= item.revealStart && progress < nextStart;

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
                  {/* Pulsing target beacon ring on the exact component */}
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${item.dotX}%`, top: '50%' }}
                  >
                    <span
                      className={`absolute -inset-1.5 rounded-full border border-[#E5C98E]/70 ${
                        isCurrent ? 'animate-ping' : 'opacity-40'
                      }`}
                    />
                    <span className="relative block h-2.5 w-2.5 rounded-full bg-[#E5C98E] shadow-[0_0_12px_#C9A96E]" />
                  </div>

                  {/* Crisp SVG directional arrow pointing left at the watch component */}
                  <svg
                    className="absolute overflow-visible"
                    style={{
                      left: `${item.dotX + 0.9}%`,
                      width: `${60.2 - item.dotX}%`,
                      height: '20px',
                      top: '50%',
                      transform: `translateY(-50%) scaleX(${localVis})`,
                      transformOrigin: 'right center',
                    }}
                    viewBox="0 0 120 20"
                    preserveAspectRatio="none"
                  >
                    {/* Left-pointing directional arrowhead */}
                    <polygon points="0,10 10,5 10,15" fill="#E5C98E" />
                    {/* Crisp gold pointer shaft */}
                    <line
                      x1="9"
                      y1="10"
                      x2="120"
                      y2="10"
                      stroke="#E5C98E"
                      strokeWidth="1.4"
                      strokeDasharray={isCurrent ? 'none' : 'none'}
                    />
                  </svg>

                  {/* Luxury Framed Component Callout Card */}
                  <div
                    className={`absolute border px-4 py-2 backdrop-blur-md transition-all duration-300 ${
                      isCurrent
                        ? 'border-[#E5C98E] bg-[#141318]/92 shadow-[0_0_24px_rgba(201,169,110,0.22)]'
                        : 'border-[#C9A96E]/40 bg-[#0C0C10]/82'
                    }`}
                    style={{
                      left: '61.2%',
                      width: '32%',
                      maxWidth: '370px',
                      transform: `translateX(${(1 - localVis) * 20}px) scale(${isCurrent ? 1.02 : 1})`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[clamp(13px,1.15vw,18px)] tracking-[0.14em] text-[#F6F2EA] uppercase">
                        {item.title}
                      </span>
                      <span className="font-mono-tech text-[10px] tracking-[0.18em] text-[#C9A96E]">
                        0{idx + 1}
                      </span>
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
