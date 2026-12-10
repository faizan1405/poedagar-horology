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
    dotY: 11,
    cardY: 13,
    dotX: 47.5,
    revealStart: 0.20,
  },
  {
    id: 'dial',
    title: 'DIAL',
    spec: 'Midnight Blue Sunburst · 50M',
    dotY: 24,
    cardY: 26.5,
    dotX: 49,
    revealStart: 0.32,
  },
  {
    id: 'hands',
    title: 'HANDS',
    spec: 'Faceted Silver Dauphine',
    dotY: 34,
    cardY: 40,
    dotX: 46.5,
    revealStart: 0.44,
  },
  {
    id: 'movement',
    title: 'MOVEMENT',
    spec: 'Japanese / Swiss Quartz',
    dotY: 46,
    cardY: 53.5,
    dotX: 48.5,
    revealStart: 0.56,
  },
  {
    id: 'case',
    title: 'CASE & CROWN',
    spec: 'Corrosion-Resistant Stainless Steel',
    dotY: 60,
    cardY: 67,
    dotX: 51.5,
    revealStart: 0.68,
  },
  {
    id: 'strap',
    title: 'STRAP',
    spec: 'Adjustable Link · Deployment Clasp',
    dotY: 79,
    cardY: 80.5,
    dotX: 49.5,
    revealStart: 0.80,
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

          {/* Animated SVG Elbow Arrow Pointers & Symmetrically Aligned Luxury Callout Cards */}
          <div className="pointer-events-none absolute inset-0 z-[80] block">
            {/* Full-canvas SVG for crisp angled elbow arrows connecting each watch layer to its aligned card */}
            <svg
              className="absolute inset-0 h-full w-full overflow-visible"
              viewBox="0 0 1000 562.5"
              preserveAspectRatio="none"
            >
              {LAYER_CALLOUTS.map((item, idx) => {
                const localVis = easeOutCubic((progress - item.revealStart) / 0.14);
                const nextStart = LAYER_CALLOUTS[idx + 1]?.revealStart ?? 1.05;
                const isCurrent = progress >= item.revealStart && progress < nextStart;
                if (localVis <= 0.01) return null;

                const x1 = item.dotX * 10 + 10;
                const y1 = item.dotY * 5.625;
                const xMid = 572;
                const x2 = 618;
                const y2 = item.cardY * 5.625;
                const pathD = `M ${x2} ${y2} L ${xMid} ${y2} L ${x1} ${y1}`;

                return (
                  <g key={`arrow-${item.id}`} opacity={localVis}>
                    {/* Base refined champagne gold elbow path */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke={isCurrent ? 'rgba(243, 217, 155, 0.9)' : 'rgba(201, 169, 110, 0.5)'}
                      strokeWidth={isCurrent ? '1.6' : '1.15'}
                    />
                    {/* Traveling light pulse flowing toward the watch component */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#FFF6DC"
                      strokeWidth="1.9"
                      strokeDasharray="16 38"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="54"
                        to="0"
                        dur={isCurrent ? '1.3s' : '2.8s'}
                        repeatCount="indefinite"
                      />
                    </path>
                    {/* Sleek directional chevron arrowhead pointing into the layer */}
                    <polygon
                      points={`${x1 - 5},${y1} ${x1 + 6},${y1 - 4.2} ${x1 + 3.5},${y1} ${x1 + 6},${y1 + 4.2}`}
                      fill="#F3D99B"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Target Beacons + Evenly Spaced Right-Column Luxury Cards */}
            {LAYER_CALLOUTS.map((item, idx) => {
              const localVis = easeOutCubic((progress - item.revealStart) / 0.14);
              const nextStart = LAYER_CALLOUTS[idx + 1]?.revealStart ?? 1.05;
              const isCurrent = progress >= item.revealStart && progress < nextStart;

              return (
                <div key={item.id} style={{ opacity: localVis }}>
                  {/* Pulsing target beacon at exact watch component coordinates */}
                  <div
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${item.dotX}%`, top: `${item.dotY}%` }}
                  >
                    <span
                      className={`absolute -inset-2 rounded-full border border-[#E5C98E]/75 ${
                        isCurrent ? 'animate-ping' : 'opacity-30'
                      }`}
                    />
                    <span className="relative block h-2.5 w-2.5 rounded-full border border-[#070709] bg-[#F3D99B] shadow-[0_0_12px_#E5C98E]" />
                  </div>

                  {/* Symmetrically Aligned Luxury Glass Card */}
                  <div
                    className={`absolute rounded-[2px] border px-3 py-1.5 backdrop-blur-md transition-all duration-300 sm:px-4 sm:py-2 ${
                      isCurrent
                        ? 'border-[#E5C98E]/90 bg-gradient-to-r from-[#18161E]/95 to-[#101016]/92 shadow-[0_6px_28px_rgba(201,169,110,0.22)]'
                        : 'border-[#C9A96E]/30 bg-[#0B0B10]/82'
                    }`}
                    style={{
                      left: '62%',
                      top: `${item.cardY}%`,
                      width: '34.5%',
                      maxWidth: '375px',
                      filter: `blur(${((1 - localVis) * 5).toFixed(1)}px)`,
                      transform: `translate3d(${((1 - localVis) * 32).toFixed(1)}px, -50%, 0) scale(${isCurrent ? 1.02 : 1})`,
                    }}
                  >
                    <div
                      className={`absolute inset-y-0 left-0 w-[2px] transition-colors ${
                        isCurrent ? 'bg-[#F3D99B]' : 'bg-[#C9A96E]/55'
                      }`}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-[clamp(10px,1.15vw,17px)] font-medium tracking-[0.16em] text-[#F6F2EA] uppercase">
                        {item.title}
                      </span>
                      <span
                        className={`font-mono-tech rounded-[2px] px-1.5 py-0.5 text-[9px] tracking-[0.16em] sm:text-[10px] ${
                          isCurrent
                            ? 'bg-[#E5C98E] font-semibold text-[#0A0A0D]'
                            : 'text-[#C9A96E]/80'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>
                    <div className="font-mono-tech mt-0.5 text-[clamp(8px,0.82vw,12px)] tracking-[0.08em] text-[#D8D2C7]/85 uppercase">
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
