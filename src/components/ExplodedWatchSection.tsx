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

  // 0%–12%: 10/10 photorealistic sealed assembled watch; 12%–24%: silky handoff into the 6 physical layers
  const sealedOpacity = clamp01(1 - (progress - 0.08) / 0.14);
  const layersMasterOpacity = clamp01((progress - 0.06) / 0.14);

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

          {/* 0%–20%: 10/10 Museum-Grade Completely Sealed Assembled Watch */}
          <img
            src="/assets/watch-blue-assembled-dark.jpg"
            alt="POEDAGAR Midnight Blue Sunburst 50M — Fully Assembled"
            className="pointer-events-none absolute inset-0 z-[65] h-full w-full object-cover will-change-transform"
            style={{
              opacity: sealedOpacity,
              transform: `scale(${(1 + (1 - sealedOpacity) * 0.05).toFixed(4)}) translate3d(0, ${((1 - sealedOpacity) * 14).toFixed(2)}px, 0)`,
            }}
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
              layersMasterOpacity *
              (layer.id === 'movement'
                ? clamp01(0.15 + localT * 1.4)
                : layer.id === 'hands'
                  ? clamp01(0.35 + localT * 1.2)
                  : 1);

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

          {/* Animated SVG Arrow Pointers & Luxury Callout Cards (Visible on Narrow Panes & Desktop) */}
          <div className="pointer-events-none absolute inset-0 z-[80] block">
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
                      className={`absolute -inset-2.5 rounded-full border-2 border-[#E5C98E]/80 ${
                        isCurrent ? 'animate-ping' : 'opacity-35'
                      }`}
                    />
                    <span className="relative block h-3 w-3 rounded-full border border-[#070709] bg-[#F3D99B] shadow-[0_0_16px_#E5C98E]" />
                  </div>

                  {/* Bold SVG directional arrow with traveling gold pulse pointing at the component */}
                  <svg
                    className="absolute overflow-visible"
                    style={{
                      left: `${item.dotX + 1.1}%`,
                      width: `${59.8 - item.dotX}%`,
                      height: '32px',
                      top: '50%',
                      transform: `translateY(-50%) scaleX(${localVis})`,
                      transformOrigin: 'right center',
                    }}
                    viewBox="0 0 180 32"
                    preserveAspectRatio="none"
                  >
                    {/* Sharp luxury chevron arrowhead pointing left at the watch part */}
                    <polygon points="0,16 18,7 13,16 18,25" fill="#F3D99B" />
                    {/* Base gold shaft */}
                    <line
                      x1="12"
                      y1="16"
                      x2="180"
                      y2="16"
                      stroke="rgba(229, 201, 142, 0.55)"
                      strokeWidth="2"
                    />
                    {/* Animated flowing gold shimmer dash along the arrow */}
                    <line
                      x1="12"
                      y1="16"
                      x2="180"
                      y2="16"
                      stroke="#FFF2CC"
                      strokeWidth="2.4"
                      strokeDasharray="18 28"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="0"
                        to="46"
                        dur={isCurrent ? '1.1s' : '2.4s'}
                        repeatCount="indefinite"
                      />
                    </line>
                  </svg>

                  {/* Luxury Framed Component Callout Card with Blur-to-Sharp Slide-In */}
                  <div
                    className={`absolute border border-l-[3px] px-2.5 py-1.5 backdrop-blur-md transition-all duration-300 sm:px-4 sm:py-2.5 ${
                      isCurrent
                        ? 'border-[#E5C98E] border-l-[#FFF2CC] bg-[#16151C]/95 shadow-[0_0_28px_rgba(229,201,142,0.3)]'
                        : 'border-[#C9A96E]/45 border-l-[#E5C98E] bg-[#0C0C10]/85'
                    }`}
                    style={{
                      left: '60.5%',
                      width: '37%',
                      maxWidth: '380px',
                      filter: `blur(${((1 - localVis) * 6).toFixed(1)}px)`,
                      transform: `translateX(${(1 - localVis) * 42}px) scale(${isCurrent ? 1.03 : 1})`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-display text-[clamp(10px,1.2vw,19px)] font-medium tracking-[0.12em] text-[#F6F2EA] uppercase">
                        {item.title}
                      </span>
                      <span
                        className={`font-mono-tech px-1 py-0.5 text-[9px] tracking-[0.14em] sm:px-1.5 sm:text-[10px] ${
                          isCurrent
                            ? 'bg-[#E5C98E] font-semibold text-[#0A0A0D]'
                            : 'border border-[#C9A96E]/40 text-[#C9A96E]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="font-mono-tech mt-0.5 text-[clamp(8px,0.88vw,13px)] tracking-[0.06em] text-[#E5DFD3]/90 uppercase">
                      {item.spec}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Illustrative Disclaimer */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-5 pb-6 sm:px-8 lg:px-12">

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
