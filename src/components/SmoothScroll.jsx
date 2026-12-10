'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, bus, prefersReducedMotion, isFinePointer, scrollToHash } from '@/lib/motion';

// Lenis + синхронизация с GSAP + сдвиг фоновой сетки-чертежа (только мышь/трекпад;
// на телефоне — родной скролл, это быстрее)
export default function SmoothScroll() {
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const grid = document.querySelector('.bp-grid');
    let lenis = null;
    let tick = null;

    // Двигаем только сам слой сетки: переменная на <html> пересчитывала стили всей страницы каждый кадр
    const setGrid = (y) => {
      if (grid) grid.style.transform = `translate3d(0, ${(-(y * 0.08) % 160).toFixed(1)}px, 0)`;
    };

    if (!reduced && isFinePointer()) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
      bus.lenis = lenis;
      if (!bus.loaded) lenis.stop();
      lenis.on('scroll', (e) => {
        ScrollTrigger.update();
        setGrid(e.scroll);
      });
      tick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      bus.onLoaded(() => lenis.start());
    }

    // Якорные ссылки через Lenis
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute('href');
      if (hash.length < 2) return;
      e.preventDefault();
      scrollToHash(hash);
      history.replaceState(null, '', hash);
    };
    document.addEventListener('click', onClick);

    return () => {
      document.removeEventListener('click', onClick);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      bus.lenis = null;
    };
  }, []);

  return <div className="bp-grid" aria-hidden="true" />;
}
