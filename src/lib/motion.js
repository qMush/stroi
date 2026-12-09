'use client';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isFinePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

export const isDesktop = () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches;

// Общая шина: прелоадер → остальные эффекты, ссылка на Lenis
export const bus = {
  lenis: null,
  loaded: false,
  onLoaded(cb) {
    if (this.loaded) cb();
    else window.addEventListener('stroydom:loaded', cb, { once: true });
  },
  markLoaded() {
    this.loaded = true;
    window.dispatchEvent(new Event('stroydom:loaded'));
  },
};

export function scrollToHash(hash) {
  const el = document.querySelector(hash);
  if (!el) return;
  if (bus.lenis) bus.lenis.scrollTo(el, { offset: -70, duration: 1.4 });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

export const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const seg = (p, a, b) => clamp01((p - a) / (b - a));
