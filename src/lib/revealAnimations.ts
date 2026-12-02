import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Directional clip-path curtain + smooth zoom-out image reveal.
 */
export function animateImageCurtain(
  el: HTMLElement | null,
  direction: 'up' | 'left' | 'right' = 'up',
  trigger?: HTMLElement | null,
  delay = 0
) {
  if (!el || prefersReducedMotion()) return;
  const fromClip =
    direction === 'left'
      ? 'inset(0% 100% 0% 0%)'
      : direction === 'right'
        ? 'inset(0% 0% 0% 100%)'
        : 'inset(14% 0% 14% 0%)';

  gsap.fromTo(
    el,
    { clipPath: fromClip, scale: 1.1, opacity: 0.35 },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      scale: 1,
      opacity: 1,
      duration: 1.05,
      delay,
      ease: 'power3.out',
      clearProps: 'clipPath,transform,opacity',
      scrollTrigger: trigger
        ? {
            trigger,
            start: 'top 84%',
            toggleActions: 'play none none reverse',
          }
        : undefined,
    }
  );
}

/**
 * Blur-to-sharp + subtle upward settle reveal.
 */
export function animateBlurSharp(
  targets: gsap.TweenTarget,
  trigger?: HTMLElement | null,
  stagger = 0.08,
  delay = 0
) {
  if (prefersReducedMotion()) return;
  gsap.fromTo(
    targets,
    { y: 22, opacity: 0, filter: 'blur(8px)' },
    {
      y: 0,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.85,
      stagger,
      delay,
      ease: 'power3.out',
      clearProps: 'filter,transform,opacity',
      scrollTrigger: trigger
        ? {
            trigger,
            start: 'top 85%',
            toggleActions: 'play none none reverse',
          }
        : undefined,
    }
  );
}

/**
 * Coordinated stagger sequence for cards, prices, metadata, and CTAs.
 */
export function animateStaggerSequence(
  targets: gsap.TweenTarget,
  trigger: HTMLElement | null,
  stagger = 0.1
) {
  if (!trigger || prefersReducedMotion()) return;
  gsap.fromTo(
    targets,
    { y: 28, opacity: 0, scale: 0.97 },
    {
      y: 0,
      opacity: 1,
      scale: 1,
      duration: 0.75,
      stagger,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger,
        start: 'top 84%',
        toggleActions: 'play none none reverse',
      },
    }
  );
}
