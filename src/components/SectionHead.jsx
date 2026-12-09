'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/motion';

// Заголовок секции в стиле чертежа: номер листа, линия, заголовок
export default function SectionHead({ num, label, title, children, light = false, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.sh-line', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: ref.current, start: 'top 85%' } });
      gsap.from('.sh-reveal', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.1, scrollTrigger: { trigger: ref.current, start: 'top 85%' } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <div ref={ref} className={`mb-14 md:mb-20 ${className}`}>
      <div className={`mb-8 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] ${light ? 'text-line' : 'text-concrete-500'}`}>
        <span className="text-hard">{num}</span>
        <span className={`sh-line h-px flex-1 ${light ? 'bg-white/20' : 'bg-ink/15'}`} />
        <span>{label}</span>
      </div>
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <h2 className={`sh-reveal h-display text-[clamp(2rem,4.4vw,3.8rem)] leading-[1.02] lg:col-span-7 ${light ? 'text-white' : 'text-ink'}`}>{title}</h2>
        {children && <div className={`sh-reveal text-base leading-relaxed lg:col-span-4 lg:col-start-9 ${light ? 'text-white/65' : 'text-ink/65'}`}>{children}</div>}
      </div>
    </div>
  );
}
