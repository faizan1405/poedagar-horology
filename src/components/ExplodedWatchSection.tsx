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
  | 'Disassembling'
  | 'Exploded View'
  | 'Reassembling';

function getStageLabel(progress: number): StageLabel {
  if (progress <= 0.15 || progress >= 0.9) return 'Assembled';
  if (progress < 0.45) return 'Disassembling';
  if (progress <= 0.6) return 'Exploded View';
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

  useGSAP(
    () => {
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
        const maxH = rect.height * 0.96;
        const maxW = rect.width * 0.96;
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

        // Warm champagne studio spotlight
        const grad = ctx2d.createRadialGradient(
          rect.width / 2,
          rect.height / 2,
          20,
          rect.width / 2,
          rect.height / 2,
          Math.min(rect.width, rect.height) * 0.52
        );
        grad.addColorStop(0, `rgba(201, 169, 110, ${0.09 + factor * 0.11})`);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx2d.fillStyle = grad;
        ctx2d.fillRect(0, 0, rect.width, rect.height);

        // 0-15% & 90-100%: 100% Assembled 3/4 curved-bracelet watch
        // 45-60%: 100% Benchmark 3/4 exploded view
        // Tighter S-curve blend minimizes mid-transition overlap
        const assembledAlpha = Math.max(0, 1 - Math.pow(factor, 0.85));
        const explodedAlpha = Math.pow(factor, 1.15);

        drawContain(
          assembledImg,
          rect,
          assembledAlpha,
          0.92 + factor * 0.06,
          factor * -10
        );
        drawContain(
          explodedImg,
          rect,
          explodedAlpha,
          0.94 + factor * 0.06,
          (1 - factor) * 14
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
        className="relative flex min-h-screen w-full items-center overflow-hidden border-t border-white/10 bg-[#17171A] py-12 text-[#F6F2EA]"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-12">
          {/* Left Column: Editorial Typography */}
          <div className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-5">
            <div className="font-mono-tech mb-5 flex items-center gap-3 text-[clamp(12px,1vw,14px)] tracking-[0.2em] text-[#C9A96E] uppercase">
              <span>{stageLabel}</span>
              <span className="h-px w-8 bg-[#C9A96E]/60" />
              <span className="text-[clamp(14px,1.2vw,18px)] font-semibold text-[#F6F2EA]">
                {Math.round(progress * 100)}%
              </span>
            </div>

            <h2 className="font-display text-[clamp(2.5rem,5vw,5rem)] leading-[0.98] font-normal tracking-[-0.02em] text-[#F6F2EA]">
              Crafted in{' '}
              <span className="italic text-[#C9A96E]">Layers.</span>
            </h2>

            {/* Synchronized Single Editorial Callout */}
            <div className="mt-8 border-l-2 border-[#C9A96E]/70 pl-6 transition-all duration-300">
              <div className="font-mono-tech text-[clamp(13px,1.15vw,16px)] font-medium tracking-[0.16em] text-[#C9A96E] uppercase">
                {activeCallout.index} · {activeCallout.title}
              </div>
              <p className="mt-3 text-[clamp(16px,1.35vw,20px)] leading-[1.65] text-[#EDE7DC]">
                {activeCallout.detail}
              </p>
            </div>

            {/* Minimal Hairline Progress */}
            <div className="mt-9 grid grid-cols-4 gap-3">
              {EXPLODED_CALLOUTS.map((callout) => {
                const isActive = activeCallout.id === callout.id;
                return (
                  <div
                    key={callout.id}
                    className={`border-t-2 pt-2.5 transition-colors ${
                      isActive ? 'border-[#C9A96E]' : 'border-white/20'
                    }`}
                  >
                    <div
                      className={`font-mono-tech text-[clamp(12px,1vw,14px)] font-medium tracking-[0.14em] ${
                        isActive ? 'text-[#C9A96E]' : 'text-[#D8D2C7]/70'
                      }`}
                    >
                      {callout.index}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-7 text-[clamp(12px,0.95vw,14px)] leading-relaxed text-[#D8D2C7]/80">
              Illustrative component study; internal movement visuals are editorial representations.
            </p>
          </div>

          {/* Right Column: Dominant 3/4 Angled Watch Canvas */}
          <div className="order-1 relative flex h-[54vh] min-h-[380px] w-full items-center justify-center sm:h-[66vh] lg:order-2 lg:col-span-7 lg:h-[86vh]">
            <canvas
              ref={canvasRef}
              aria-label="Scroll-controlled three-quarter exploded and assembled POEDAGAR watch"
              className="h-full w-full mix-blend-lighten"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
