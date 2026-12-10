'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/motion';
import { STATS } from '@/lib/site';

const fmt = (n) => Math.round(n).toLocaleString('ru-RU');

export default function Stats() {
  const ref = useRef(null);

  useEffect(() => {
    const nums = ref.current.querySelectorAll('[data-count]');
    if (prefersReducedMotion()) {
      nums.forEach((el) => (el.textContent = fmt(+el.dataset.count)));
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top 75%', once: true } });
      tl.from('.st-line-h', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'power3.inOut', stagger: 0.12 })
        .from('.st-line-v', { scaleY: 0, transformOrigin: 'top', duration: 0.8, ease: 'power3.out', stagger: 0.12 }, 0.3)
        .from('.st-tick', { scaleY: 0, duration: 0.4, stagger: 0.03 }, 0.4);
      nums.forEach((el, i) => {
        const o = { v: 0 };
        tl.to(o, { v: +el.dataset.count, duration: 2, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v)) }, 0.2 + i * 0.12);
      });
      // бегущая «измерительная» точка вдоль линии
      // двигаем через transform (а не left), чтобы не пересчитывать раскладку каждый кадр
      const runner = ref.current.querySelector('.st-runner');
      gsap.fromTo(runner, { x: 0 }, { x: () => runner.parentElement.offsetWidth + runner.offsetWidth, duration: 6, ease: 'none', repeat: -1, invalidateOnRefresh: true });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="relative z-10 border-y border-ink/10 bg-white/70 backdrop-blur-[2px]" aria-label="Цифры компании">
      <div className="container-site relative">
        <div className="relative h-px">
          <span className="st-line-h absolute inset-0 bg-ink/20" />
          <span className="st-runner absolute -top-[3px] left-0 h-[7px] w-[7px] -translate-x-full bg-hard" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className="relative px-1 py-10 md:px-8 md:py-16">
              {i > 0 && <span className={`st-line-v absolute left-0 top-0 h-full w-px bg-ink/10 ${i === 2 ? 'hidden lg:block' : ''}`} />}
              <div className="mb-5 flex h-3 items-end gap-[5px]" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, k) => (
                  <span key={k} className={`st-tick block w-px origin-bottom ${k % 4 === 0 ? 'h-3 bg-ink/50' : 'h-1.5 bg-ink/25'}`} />
                ))}
              </div>
              <div className="h-display flex items-baseline text-[clamp(2.2rem,5vw,4.4rem)] leading-none text-ink">
                <span data-count={s.value} className="tabular-nums">0</span>
                <span className="text-hard">{s.suffix}</span>
              </div>
              <div className="mt-3 text-sm font-semibold uppercase tracking-wider text-ink">{s.label}</div>
              <div className="mt-1 font-mono text-[11px] text-concrete-500">{s.note}</div>
            </div>
          ))}
        </div>
        <div className="relative h-px">
          <span className="st-line-h absolute inset-0 bg-ink/20" />
        </div>
      </div>
    </section>
  );
}
