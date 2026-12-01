import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPLODED_CALLOUTS } from '../data/watches';

gsap.registerPlugin(useGSAP, ScrollTrigger);

function getExplosionFactor(progress: number): number {
  if (progress <= 0.15) return 0;
  if (progress < 0.45) {
    const t = (progress - 0.15) / 0.3;
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  if (progress <= 0.6) return 1;
  if (progress < 0.9) {
    const t = (progress - 0.6) / 0.3;
    const inv = 1 - t;
    return inv < 0.5 ? 4 * inv * inv * inv : 1 - Math.pow(-2 * inv + 2, 3) / 2;
  }
  return 0;
}

type StageLabel =
  | 'Assembled'
  | 'Separating'
  | 'Exploded Inspection'
  | 'Reassembling';

function getStageLabel(progress: number): StageLabel {
  if (progress <= 0.15 || progress >= 0.9) return 'Assembled';
  if (progress < 0.45) return 'Separating';
  if (progress <= 0.6) return 'Exploded Inspection';
  return 'Reassembling';
}

interface LayerSpec {
  id: string;
  src: string;
  relW: number;
  relH: number;
  baseX: number;
  baseY: number;
  explodeY: number;
  explodeScale: number;
  shadowBlur: number;
  shadowY: number;
}

const LAYER_SPECS: LayerSpec[] = [
  { id: 'caseback', src: '/assets/layers/caseback.png', relW: 0.79, relH: 0.85, baseX: 0, baseY: 0, explodeY: 0.92, explodeScale: 0.02, shadowBlur: 24, shadowY: 16 },
  { id: 'quartz', src: '/assets/layers/quartz.png', relW: 0.67, relH: 0.57, baseX: 0, baseY: 0, explodeY: 0.48, explodeScale: 0.04, shadowBlur: 22, shadowY: 14 },
  { id: 'strap_top', src: '/assets/layers/strap_top.png', relW: 0.45, relH: 0.64, baseX: 0, baseY: -0.64, explodeY: -0.45, explodeScale: 0.0, shadowBlur: 18, shadowY: 10 },
  { id: 'strap_bot', src: '/assets/layers/strap_bot.png', relW: 0.45, relH: 0.64, baseX: 0, baseY: 0.64, explodeY: 0.62, explodeScale: 0.0, shadowBlur: 18, shadowY: 10 },
  { id: 'case', src: '/assets/layers/case.png', relW: 1.0, relH: 1.09, baseX: 0.036, baseY: 0, explodeY: 0.04, explodeScale: 0.02, shadowBlur: 28, shadowY: 18 },
  { id: 'dial', src: '/assets/layers/dial.png', relW: 0.81, relH: 0.81, baseX: 0, baseY: 0, explodeY: -0.32, explodeScale: 0.04, shadowBlur: 26, shadowY: 16 },
  { id: 'hands', src: '/assets/layers/hands.png', relW: 0.45, relH: 0.55, baseX: -0.07, baseY: -0.06, explodeY: -0.56, explodeScale: 0.06, shadowBlur: 16, shadowY: 12 },
  { id: 'bezel', src: '/assets/layers/bezel.png', relW: 0.915, relH: 0.915, baseX: 0, baseY: 0, explodeY: -0.78, explodeScale: 0.05, shadowBlur: 24, shadowY: 16 },
  { id: 'crystal', src: '/assets/layers/crystal.png', relW: 0.895, relH: 0.895, baseX: 0, baseY: 0, explodeY: -1.04, explodeScale: 0.06, shadowBlur: 20, shadowY: 14 },
];

/** Pre-feathers outer ends of strap_top & strap_bot so they taper into the studio background. */
function makeTaperedStrap(img: HTMLImageElement, fadeTop: boolean): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = img.naturalWidth;
  off.height = img.naturalHeight;
  const octx = off.getContext('2d');
  if (!octx) return off;
  octx.drawImage(img, 0, 0);
  octx.globalCompositeOperation = 'destination-in';
  const g = octx.createLinearGradient(0, 0, 0, off.height);
  if (fadeTop) {
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.28, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,1)');
  } else {
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.72, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
  }
  octx.fillStyle = g;
  octx.fillRect(0, 0, off.width, off.height);
  return off;
}

export function ExplodedWatchSection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [progress, setProgress] = useState(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0.52
      : 0
  );

  useGSAP(
    () => {
      const canvas = canvasRef.current;
      const section = sectionRef.current;
      if (!canvas || !section) return;

      const ctx2d = canvas.getContext('2d');
      if (!ctx2d) return;

      const loaded: Record<string, HTMLImageElement | HTMLCanvasElement> = {};
      let readyCount = 0;
      let currentProgress =
        window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.52 : 0;

      const renderFrame = (p: number) => {
        if (readyCount < LAYER_SPECS.length) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }

        ctx2d.save();
        ctx2d.scale(dpr, dpr);
        ctx2d.clearRect(0, 0, rect.width, rect.height);

        const factor = getExplosionFactor(p);
        const cx = rect.width / 2;
        const cy = rect.height / 2;
        const unit = Math.min(rect.width * 0.36, rect.height * 0.255);

        // Studio radial spotlight behind watch
        const grad = ctx2d.createRadialGradient(
          cx,
          cy,
          12,
          cx,
          cy,
          Math.min(rect.width, rect.height) * 0.48
        );
        grad.addColorStop(0, `rgba(201, 169, 110, ${0.12 + factor * 0.1})`);
        grad.addColorStop(0.55, 'rgba(36, 36, 41, 0.35)');
        grad.addColorStop(1, 'rgba(23, 23, 26, 0)');
        ctx2d.fillStyle = grad;
        ctx2d.fillRect(0, 0, rect.width, rect.height);

        // Hairline central assembly axis during separation
        if (factor > 0.05) {
          ctx2d.save();
          ctx2d.strokeStyle = `rgba(201, 169, 110, ${0.28 * factor})`;
          ctx2d.lineWidth = 1;
          ctx2d.setLineDash([4, 6]);
          ctx2d.beginPath();
          ctx2d.moveTo(cx, cy - unit * 1.45 * factor);
          ctx2d.lineTo(cx, cy + unit * 1.35 * factor);
          ctx2d.stroke();
          ctx2d.restore();
        }

        for (const layer of LAYER_SPECS) {
          const img = loaded[layer.id];
          if (!img) continue;

          if ((layer.id === 'caseback' || layer.id === 'quartz') && factor === 0) {
            continue;
          }

          const s = 1 + layer.explodeScale * factor;
          const dw = layer.relW * unit * s;
          const dh = layer.relH * unit * s;
          const x = cx + layer.baseX * unit - dw / 2;
          const y = cy + (layer.baseY + layer.explodeY * factor) * unit - dh / 2;

          ctx2d.save();
          // Soft ambient occlusion & floating depth shadow
          ctx2d.shadowColor = `rgba(0, 0, 0, ${0.45 + 0.25 * factor})`;
          ctx2d.shadowBlur = layer.shadowBlur * (0.45 + 0.55 * factor);
          ctx2d.shadowOffsetY = layer.shadowY * (0.35 + 0.65 * factor);

          ctx2d.drawImage(img, x, y, dw, dh);

          // Add subtle angled glass sheen over the crystal layer
          if (layer.id === 'crystal') {
            ctx2d.shadowColor = 'transparent';
            ctx2d.beginPath();
            ctx2d.ellipse(x + dw / 2, y + dh / 2, dw * 0.48, dh * 0.48, 0, 0, Math.PI * 2);
            ctx2d.clip();
            const sheen = ctx2d.createLinearGradient(x, y, x + dw, y + dh);
            sheen.addColorStop(0.15, 'rgba(255, 255, 255, 0)');
            sheen.addColorStop(0.38, 'rgba(255, 255, 255, 0.14)');
            sheen.addColorStop(0.52, 'rgba(255, 255, 255, 0.03)');
            sheen.addColorStop(0.85, 'rgba(255, 255, 255, 0)');
            ctx2d.fillStyle = sheen;
            ctx2d.fillRect(x, y, dw, dh);
          }

          ctx2d.restore();
        }

        ctx2d.restore();
      };

      for (const spec of LAYER_SPECS) {
        const img = new Image();
        img.src = spec.src;
        img.onload = () => {
          if (spec.id === 'strap_top') {
            loaded[spec.id] = makeTaperedStrap(img, true);
          } else if (spec.id === 'strap_bot') {
            loaded[spec.id] = makeTaperedStrap(img, false);
          } else {
            loaded[spec.id] = img;
          }
          readyCount += 1;
          if (readyCount === LAYER_SPECS.length) {
            renderFrame(currentProgress);
          }
        };
      }

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        return;
      }

      const st = ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=200%',
        pin: true,
        scrub: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: 1,
        onUpdate: (self) => {
          currentProgress = self.progress;
          setProgress(self.progress);
          renderFrame(self.progress);
        },
      });

      let resizeTimer: number | undefined;
      const handleResize = () => {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(() => {
          ScrollTrigger.refresh();
          renderFrame(currentProgress);
        }, 150);
      };
      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        window.clearTimeout(resizeTimer);
        st.kill(false);
      };
    },
    { scope: wrapperRef }
  );

  const stageLabel = getStageLabel(progress);
  const activeCallout =
    EXPLODED_CALLOUTS.find(
      (c) => progress >= c.scrollRange[0] && progress < c.scrollRange[1]
    ) ?? EXPLODED_CALLOUTS[EXPLODED_CALLOUTS.length - 1];

  return (
    <div ref={wrapperRef}>
      <section
        id="architecture"
        ref={sectionRef}
        className="relative flex min-h-screen w-full items-center overflow-hidden border-t border-white/10 bg-[#17171A] py-16 text-[#F6F2EA]"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:px-12">
          {/* Left Column: Synchronized Component Narrative */}
          <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-5">
            <div className="font-mono-tech mb-3 flex flex-wrap items-center gap-2.5 text-[11px] tracking-[0.2em] text-[#C9A96E] uppercase">
              <span>Illustrative Component Study</span>
              <span className="h-px w-6 bg-[#C9A96E]/50" />
              <span className="text-[#F6F2EA]">{stageLabel}</span>
            </div>

            <h2 className="font-display text-3xl leading-[1.06] font-normal tracking-[-0.02em] text-[#F6F2EA] sm:text-4xl lg:text-5xl">
              Sealed Form to{' '}
              <span className="italic text-[#C9A96E]">Exploded</span>{' '}
              Clarity.
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-[#D8D2C7]">
              Scroll to independently separate the Hardlex crystal, gold-tone bezel, dauphine hands, Roman dial, 41mm steel case, illustrative quartz module, caseback, and two-tone bracelet—then reassemble them into one sealed timepiece.
            </p>

            {/* Active Callout Card */}
            <div className="mt-6 border border-[#C9A96E]/35 bg-[#242429]/90 p-5 backdrop-blur-sm">
              <div className="flex items-center justify-between">
                <span className="font-mono-tech text-xs tracking-[0.2em] text-[#C9A96E]">
                  STAGE {activeCallout.index}
                </span>
                <span className="font-mono-tech text-xs text-[#D8D2C7]">
                  {Math.round(progress * 100)}%
                </span>
              </div>
              <h3 className="font-display mt-2 text-2xl font-normal text-[#F6F2EA]">
                {activeCallout.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#D8D2C7] sm:text-sm">
                {activeCallout.detail}
              </p>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-[#D8D2C7]/75">
              Illustrative visualization only: internal movement and crystal layers are editorial representations rather than proprietary mechanical schematics.
            </p>

            {/* 4-Stage Progress Bar */}
            <div className="mt-5 grid grid-cols-4 gap-2">
              {EXPLODED_CALLOUTS.map((callout) => {
                const isActive = activeCallout.id === callout.id;
                return (
                  <div
                    key={callout.id}
                    className={`border-t-2 pt-2 transition-colors ${
                      isActive ? 'border-[#C9A96E]' : 'border-white/15'
                    }`}
                  >
                    <div
                      className={`font-mono-tech text-[10px] tracking-[0.16em] ${
                        isActive ? 'text-[#C9A96E]' : 'text-[#D8D2C7]/60'
                      }`}
                    >
                      {callout.index}
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-[#F6F2EA]/85">
                      {callout.title.split(' ')[0]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: 9-Layer Studio-Lit Canvas */}
          <div className="order-1 relative flex h-[50vh] min-h-[360px] w-full items-center justify-center sm:h-[60vh] lg:order-2 lg:col-span-7 lg:h-[78vh]">
            <canvas
              ref={canvasRef}
              aria-label="Scroll-controlled 9-layer exploded and reassembled POEDAGAR watch"
              className="h-full w-full"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
