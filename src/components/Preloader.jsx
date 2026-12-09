'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, bus, prefersReducedMotion } from '@/lib/motion';

const STROKES = [
  'M20 220 H380',
  'M70 220 V124 H230 V220',
  'M56 126 L150 58 L244 126',
  'M230 220 V152 H344 V220',
  'M222 152 H352',
  'M96 146 h40 v52 h-40 Z',
  'M164 146 h40 v52 h-40 Z',
  'M252 172 h62 v30 h-62 Z',
  'M322 172 h12 v48',
];

export default function Preloader() {
  const root = useRef(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const el = root.current;
    const finish = () => {
      setDone(true);
      bus.markLoaded();
    };

    if (prefersReducedMotion()) {
      const t = gsap.to(el, { autoAlpha: 0, duration: 0.3, delay: 0.2, onComplete: finish });
      return () => t.kill();
    }

    const ctx = gsap.context(() => {
      const paths = el.querySelectorAll('.pl-stroke');
      paths.forEach((p) => {
        const len = p.getTotalLength();
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
      });
      const counter = { v: 0 };
      const num = el.querySelector('.pl-num');
      const tl = gsap.timeline({ onComplete: finish });
      tl.to(paths, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut', stagger: 0.09 })
        .to(counter, { v: 100, duration: 1.7, ease: 'power1.inOut', onUpdate: () => (num.textContent = String(Math.round(counter.v)).padStart(3, '0')) }, 0)
        .to(el.querySelectorAll('.pl-dim'), { opacity: 1, duration: 0.4, stagger: 0.1 }, 0.5)
        .to(el.querySelector('.pl-fill'), { opacity: 1, duration: 0.45, ease: 'power2.out' }, '-=0.15')
        .to(el.querySelectorAll('.pl-win'), { fill: '#F26B1D', duration: 0.3, stagger: 0.05 }, '-=0.2')
        .to(el.querySelector('.pl-house'), { scale: 1.6, yPercent: -20, opacity: 0, duration: 0.9, ease: 'power3.in' }, '+=0.15')
        .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'power4.inOut' }, '-=0.45');
    }, el);
    return () => ctx.revert();
  }, []);

  if (done) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-concrete-50"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      aria-hidden="true"
    >
      <div className="bp-grid !absolute !inset-0" />
      <div className="pl-house relative w-[min(78vw,520px)]">
        <svg viewBox="0 0 400 260" className="w-full overflow-visible">
          <g className="pl-fill" opacity="0">
            <path d="M70 220 V124 H230 V220 Z" fill="#0F1F3D" />
            <path d="M56 126 L150 58 L244 126 Z" fill="#132a52" />
            <path d="M230 220 V152 H344 V220 Z" fill="#1c3a6e" />
            <path d="M222 146 H352 V152 H222 Z" fill="#0F1F3D" />
            <path className="pl-win" d="M96 146 h40 v52 h-40 Z" fill="#9fb3d4" />
            <path className="pl-win" d="M164 146 h40 v52 h-40 Z" fill="#9fb3d4" />
            <path className="pl-win" d="M252 172 h62 v30 h-62 Z" fill="#9fb3d4" />
          </g>
          <g fill="none" stroke="#0F1F3D" strokeWidth="1.4" strokeLinecap="square">
            {STROKES.map((d) => (
              <path key={d} className="pl-stroke" d={d} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
          <g className="font-mono" fontSize="8" fill="#8C8C85" letterSpacing="1.5">
            <g className="pl-dim" opacity="0">
              <path d="M70 240 H344 M70 236 v8 M344 236 v8" stroke="#F26B1D" strokeWidth="1" />
              <text x="207" y="254" textAnchor="middle">13 700</text>
            </g>
            <g className="pl-dim" opacity="0">
              <path d="M370 58 V220 M366 58 h8 M366 220 h8" stroke="#F26B1D" strokeWidth="1" />
              <text x="384" y="142" transform="rotate(90 384 142)" textAnchor="middle">8 100</text>
            </g>
          </g>
        </svg>
        <div className="mt-8 flex items-end justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-concrete-500">
          <span>СтройДом · Лист 01 · Фасад</span>
          <span className="text-ink">
            <span className="pl-num text-2xl font-semibold tabular-nums">000</span>%
          </span>
        </div>
      </div>
    </div>
  );
}
