import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EXPLODED_CALLOUTS } from '../data/watches';

gsap.registerPlugin(ScrollTrigger);

/**
 * Deterministic 5-stage explosion curve:
 *  0.00 - 0.15 : 0 (100% Assembled)
 *  0.15 - 0.45 : smooth ease 0 -> 1 (Gradual Separation)
 *  0.45 - 0.60 : 1 (Peak Exploded Inspection)
 *  0.60 - 0.90 : smooth ease 1 -> 0 (Smooth Reassembly)
 *  0.90 - 1.00 : 0 (100% Assembled, identical to 0%)
 */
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

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const assembledImg = new Image();
    const explodedImg = new Image();
    assembledImg.src = '/assets/watch-gold-assembled.jpg';
    explodedImg.src = '/assets/watch-gold-exploded.jpg';

    let loadedCount = 0;
    let currentProgress =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.52 : 0;

    const drawContain = (
      img: HTMLImageElement,
      rect: DOMRect,
      alpha: number,
      scale: number,
      yOffset: number
    ) => {
      if (alpha <= 0.005 || !img.complete || img.naturalWidth === 0) return;
      const imgAspect = img.naturalWidth / img.naturalHeight;
      const maxH = rect.height * 0.9;
      const maxW = rect.width * 0.92;
      let drawH = maxH;
      let drawW = drawH * imgAspect;
      if (drawW > maxW) {
        drawW = maxW;
        drawH = drawW / imgAspect;
      }

      const dw = drawW * scale;
      const dh = drawH * scale;
      const dx = (rect.width - dw) / 2;
      const dy = (rect.height - dh) / 2 + yOffset;

      ctx2d.save();
      ctx2d.globalAlpha = alpha;
      ctx2d.drawImage(img, dx, dy, dw, dh);
      ctx2d.restore();
    };

    const renderFrame = (p: number) => {
      if (loadedCount < 2) return;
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

      // Subtle champagne halo behind the watch
      const grad = ctx2d.createRadialGradient(
        rect.width / 2,
        rect.height / 2,
        16,
        rect.width / 2,
        rect.height / 2,
        Math.min(rect.width, rect.height) * 0.48
      );
      grad.addColorStop(0, `rgba(201, 169, 110, ${0.06 + factor * 0.1})`);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx2d.fillStyle = grad;
      ctx2d.fillRect(0, 0, rect.width, rect.height);

      // Pure assembled state at 0-15% and 90-100%; smooth dual-keyframe morph in between
      const assembledAlpha = 1 - factor;
      const explodedAlpha = factor;

      drawContain(assembledImg, rect, assembledAlpha, 0.94 + factor * 0.05, 0);
      drawContain(
        explodedImg,
        rect,
        explodedAlpha,
        0.92 + factor * 0.08,
        (1 - factor) * 8
      );

      ctx2d.restore();
    };

    const onImgLoad = () => {
      loadedCount += 1;
      if (loadedCount === 2) {
        renderFrame(currentProgress);
      }
    };
    assembledImg.onload = onImgLoad;
    explodedImg.onload = onImgLoad;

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
  }, []);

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
              Scroll from the assembled Noir &amp; Gold silhouette through component separation and back to its exact sealed form.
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
              Illustrative visualization only: internal module imagery is editorial and does not represent a proprietary mechanical schematic.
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

          {/* Right Column: Dual-Keyframe Assembled <-> Exploded Canvas */}
          <div className="order-1 relative flex h-[48vh] min-h-[340px] w-full items-center justify-center sm:h-[58vh] lg:order-2 lg:col-span-7 lg:h-[76vh]">
            <canvas
              ref={canvasRef}
              aria-label="Scroll-controlled assembled to exploded watch sequence"
              className="h-full w-full mix-blend-lighten"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
