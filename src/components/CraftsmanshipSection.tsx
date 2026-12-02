import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { TiltCard } from './TiltCard';
import { animateBlurSharp } from '../lib/revealAnimations';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const PILLARS = [
  {
    number: '01',
    title: 'Sunburst & Roman Dials',
    description:
      'From the matte black dial with gold-tone Roman numerals and crystal markers to the radial Midnight Blue and Burgundy sunburst dials, each face is framed for immediate legibility.',
    image: '/assets/watch-gold-front.jpg',
    caption: 'Noir & Gold · Roman & Crystal Dial',
  },
  {
    number: '02',
    title: 'Multi-Link Stainless Steel',
    description:
      'Every edition in the trio is fitted with a multi-link stainless steel bracelet—executed in two-tone silver and gold or full polished steel.',
    image: '/assets/watch-blue-travertine.jpg',
    caption: 'Midnight Blue · Brushed & Polished Steel',
  },
  {
    number: '03',
    title: 'Water Resistance Transparency',
    description:
      'Midnight Blue and Burgundy dial prints state 30M Water Resistant, while the Noir & Gold supplier sheet prints "30ATM"—flagged as conflicting supplier data pending owner confirmation.',
    image: '/assets/watch-burgundy-front.jpg',
    caption: 'Burgundy Sunburst · 30M Dial Print',
  },
];

export function CraftsmanshipSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [activePillar, setActivePillar] = useState(0);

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
          duration: 0.85,
          stagger: 0.04,
          ease: 'power3.out',
          clearProps: 'filter,transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            once: true,
          },
        });
      }
      animateBlurSharp('.craft-pillar', sectionRef.current, 0.12, 0.1);

      const cards = gsap.utils.toArray<HTMLElement>('.craft-pillar-card');
      cards.forEach((card, idx) => {
        ScrollTrigger.create({
          trigger: card,
          start: 'top 62%',
          end: 'bottom 42%',
          refreshPriority: -1,
          invalidateOnRefresh: true,
          onEnter: () => setActivePillar(idx),
          onEnterBack: () => setActivePillar(idx),
          onLeaveBack: () => {
            if (idx > 0) setActivePillar(idx - 1);
          },
        });
      });
      animateBlurSharp('.craft-pillar-card', sectionRef.current, 0.12, 0.1);

      gsap.from('.craft-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          refreshPriority: -1,
          once: true,
        },
      });

      requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="craftsmanship"
      ref={sectionRef}
      className="relative border-t border-[#17171A]/10 bg-[#EAE3D5] py-24 text-[#17171A] sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left Sticky Photographic Storytelling Frame */}
          <div className="craft-reveal lg:sticky lg:top-24 lg:col-span-5">
            <p className="font-mono-tech text-[13px] tracking-[0.22em] text-[#8B6524] uppercase">
              Material &amp; Finish
            </p>
            <h2
              ref={headingRef}
              className="font-display mt-3 text-4xl leading-[1.06] font-normal tracking-[-0.02em] text-[#17171A] sm:text-5xl"
            >
              Crafted for{' '}
              <span className="italic text-[#8B6524]">Contrast</span> and Clarity.
            </h2>

            <div className="relative mt-7 aspect-[4/3] w-full overflow-hidden border border-[#17171A]/15 bg-[#F6F2EA] shadow-sm">
              {PILLARS.map((pillar, idx) => (
                <img
                  key={pillar.number}
                  src={pillar.image}
                  alt={pillar.caption}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    idx === activePillar
                      ? 'scale-100 opacity-100'
                      : 'scale-[1.06] opacity-0'
                  }`}
                />
              ))}
              <div className="font-mono-tech absolute right-3 bottom-3 left-3 flex items-center justify-between border border-[#17171A]/12 bg-[#F6F2EA]/90 px-3.5 py-2 text-xs tracking-[0.14em] text-[#17171A] uppercase backdrop-blur-sm">
                <span>{PILLARS[activePillar].caption}</span>
                <span className="text-[#8B6524]">{PILLARS[activePillar].number}</span>
              </div>
            </div>
          </div>

          {/* Right Scroll-Synchronized Editorial Pillars */}
          <div className="space-y-6 lg:col-span-7">
            {PILLARS.map((pillar, idx) => {
              const isActive = idx === activePillar;
              return (
                <TiltCard key={pillar.number} maxTilt={2.5}>
                  <div
                    onMouseEnter={() => setActivePillar(idx)}
                    className={`craft-pillar-card craft-reveal border p-7 transition-all duration-300 ${
                      isActive
                        ? 'border-[#8B6524] bg-[#F6F2EA] shadow-md'
                        : 'border-[#17171A]/12 bg-[#F6F2EA]/65 hover:border-[#8B6524]/50 hover:bg-[#F6F2EA]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tech text-[13px] tracking-[0.2em] text-[#8B6524]">
                        {pillar.number}
                      </span>
                      <span className="font-mono-tech text-xs tracking-[0.16em] text-[#5A554C] uppercase">
                        {pillar.caption}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-3xl font-normal text-[#17171A]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#5A554C]">
                      {pillar.description}
                    </p>
                  </div>
                </TiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
