import { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { MagneticButton } from './MagneticButton';
import { animateImageCurtain } from '../lib/revealAnimations';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subcopyRef = useRef<HTMLParagraphElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced || !containerRef.current) return;

      // 1. Character-by-character & masked line SplitText reveal with blur-to-sharp
      if (headlineRef.current) {
        const split = SplitText.create(headlineRef.current, {
          type: 'chars,words,lines',
          mask: 'lines',
        });
        gsap.from(split.chars, {
          yPercent: 110,
          opacity: 0,
          filter: 'blur(8px)',
          duration: 0.9,
          stagger: 0.022,
          ease: 'power3.out',
          clearProps: 'filter,transform,opacity',
        });
      }

      // 2. Word-by-word blur-to-sharp reveal on subcopy
      if (subcopyRef.current) {
        const subSplit = SplitText.create(subcopyRef.current, {
          type: 'words',
        });
        gsap.from(subSplit.words, {
          y: 14,
          opacity: 0,
          filter: 'blur(5px)',
          duration: 0.7,
          stagger: 0.018,
          delay: 0.28,
          ease: 'power3.out',
          clearProps: 'filter,transform,opacity',
        });
      }

      gsap.from('.hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        delay: 0.35,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      animateImageCurtain(imageWrapRef.current, 'right', undefined, 0.18);

      // 3. Scroll-driven cinematic watch zoom, perspective, and subtle rotation
      if (imageWrapRef.current) {
        gsap.to(imageWrapRef.current, {
          scale: 1.18,
          y: -52,
          rotateY: -5,
          rotateX: 3,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // 4. Scroll-synchronized typography parallax
      if (copyRef.current) {
        gsap.to(copyRef.current, {
          y: -64,
          opacity: 0.2,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    },
    { scope: containerRef }
  );

  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      ref={containerRef}
      className="relative flex min-h-screen w-full items-center overflow-hidden bg-[#17171A] pt-16 [perspective:1200px]"
    >
      {/* Scroll-Driven Watch Backdrop */}
      <div
        ref={imageWrapRef}
        className="absolute inset-0 will-change-transform [transform-style:preserve-3d]"
      >
        <img
          src="/assets/watch-gold-hero.jpg"
          alt="POEDAGAR Noir & Gold Two-Tone Timepiece"
          className="h-full w-full object-cover object-[72%_center] opacity-95 brightness-110 sm:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#17171A]/95 via-[#17171A]/75 to-[#17171A]/35 sm:via-[#17171A]/55 sm:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#17171A] via-transparent to-[#17171A]/35" />
      </div>

      {/* Editorial Copy */}
      <div
        ref={copyRef}
        className="relative z-10 mx-auto w-full max-w-7xl px-5 py-20 will-change-transform sm:px-8 lg:px-12"
      >
        <div className="max-w-xl">
          <p className="hero-stagger font-mono-tech mb-5 inline-flex items-center gap-2.5 text-[13px] tracking-[0.22em] text-[#C9A96E] uppercase">
            <span className="h-px w-6 bg-[#C9A96E]" />
            <span>POEDAGAR · Flagship Edition</span>
          </p>

          <h1
            ref={headlineRef}
            className="font-display text-5xl leading-[0.98] font-normal tracking-[-0.025em] text-[#F6F2EA] sm:text-6xl lg:text-7xl"
          >
            Precision in{' '}
            <span className="italic text-[#C9A96E]">Two-Tone</span>{' '}
            Craft.
          </h1>

          <p
            ref={subcopyRef}
            className="mt-6 max-w-md text-sm leading-relaxed text-[#E2DCD0] sm:text-base"
          >
            A 41mm stainless steel case and Hardlex dial window framing gold-tone Roman numerals, crystal hour markers, and a Day-Date aperture.
          </p>

          {/* Verified Telemetry Strip */}
          <div className="hero-stagger mt-8 grid max-w-md grid-cols-3 gap-4 border-y border-white/15 py-4">
            <div>
              <div className="font-mono-tech text-xs tracking-[0.18em] text-[#C9A96E] uppercase">
                Diameter
              </div>
              <div className="font-mono-tech mt-1 text-sm text-[#F6F2EA]">41mm</div>
            </div>
            <div>
              <div className="font-mono-tech text-xs tracking-[0.18em] text-[#C9A96E] uppercase">
                Movement
              </div>
              <div className="font-mono-tech mt-1 text-sm text-[#F6F2EA]">Original Quartz</div>
            </div>
            <div>
              <div className="font-mono-tech text-xs tracking-[0.18em] text-[#C9A96E] uppercase">
                Crystal
              </div>
              <div className="font-mono-tech mt-1 text-sm text-[#F6F2EA]">Hardlex</div>
            </div>
          </div>

          <div className="hero-stagger mt-9 flex flex-wrap items-center gap-4">
            <MagneticButton
              type="button"
              onClick={() => scrollTo('#architecture')}
              style={{ ['--fill-bg' as string]: '#d8bb82' }}
              className="btn-fill-slide group inline-flex items-center gap-3 bg-[#C9A96E] px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#17171A] uppercase"
            >
              <span>Explore Disassembly</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </MagneticButton>

            <MagneticButton
              type="button"
              onClick={() => scrollTo('#collection')}
              style={{ ['--fill-bg' as string]: 'rgba(201,169,110,0.18)' }}
              className="btn-fill-slide group inline-flex items-center gap-2 border border-white/25 bg-white/10 px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#F6F2EA] uppercase backdrop-blur-sm transition-colors hover:border-[#C9A96E]"
            >
              <span>Shop The Trio</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#C9A96E] transition-transform duration-300 group-hover:translate-x-1" />
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* Scroll Cue */}
      <a
        href="#architecture"
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.24em] text-[#D8D2C7] uppercase transition-colors hover:text-[#C9A96E]"
      >
        <span className="font-mono-tech">Scroll to Disassemble</span>
        <ChevronDown className="h-4 w-4 animate-bounce text-[#C9A96E]" />
      </a>
    </section>
  );
}
