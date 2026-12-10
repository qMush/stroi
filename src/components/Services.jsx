'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/motion';
import SectionHead from './SectionHead';

const SERVICES = [
  { t: 'Дома под ключ', d: 'Проект, фундамент, коробка, кровля, инженерия и отделка — один договор и одна ответственность.', p: 'от 180 000 ₸/м²', icon: 'M4 28V14L16 5l12 9v14M12 28v-8h8v8' },
  { t: 'Коробка дома', d: 'Фундамент, стены, перекрытия, кровля и окна. Дальше — своими силами или с нами.', p: 'от 80 000 ₸/м²', icon: 'M4 28V12h24v16M4 12l12-7 12 7M10 18h4v4h-4zM18 18h4v4h-4z' },
  { t: 'Фундаменты', d: 'Геология участка, монолитная плита, УШП, ленточный и свайно-ростверковый фундамент.', p: 'от 30 000 ₸/м²', icon: 'M3 22h26v6H3zM6 22v-6M26 22v-6M3 16h26' },
  { t: 'Капитальный ремонт', d: 'Квартиры и дома: демонтаж, электрика, сантехника, стяжки, чистовая отделка.', p: 'от 65 000 ₸/м²', icon: 'M6 26l10-10M14 8l10 10-4 4L10 12zM4 28l4-4' },
  { t: 'Проектирование', d: 'Архитектурный и конструктивный раздел, 3D-визуализация, смета до начала работ.', p: 'от 6 000 ₸/м²', icon: 'M4 4h24v24H4zM4 12h24M12 12v16M20 20h8' },
  { t: 'Инженерные сети', d: 'Отопление, водоснабжение, канализация, электрика и вентиляция с исполнительной документацией.', p: 'от 22 000 ₸/м²', icon: 'M4 16h8l3-6 4 12 3-6h6' },
];

export default function Services() {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.svc', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '.svc-grid', start: 'top 80%' } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="services" className="section-pad relative z-10">
      <div className="container-site">
        <SectionHead num="01" label="Услуги" title={<>Полный цикл — <span className="text-hard">от&nbsp;котлована</span> до&nbsp;ключей</>}>
          Собственные бригады, техника и снабжение. Работаем по договору с фиксированной сметой и поэтапной оплатой.
        </SectionHead>
        <div className="svc-grid grid border-l border-t border-ink/10 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <article key={s.t} className="svc group relative overflow-hidden border-b border-r border-ink/10 bg-white/50 p-8 md:p-10">
              <span className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(.7,0,.2,1)] group-hover:scale-y-100" />
              <div className="relative">
                <div className="mb-14 flex items-start justify-between">
                  <svg width="40" height="40" viewBox="0 0 32 32" fill="none" className="text-ink transition-colors duration-500 group-hover:text-hard" aria-hidden="true">
                    <path d={s.icon} stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                  <span className="font-mono text-xs text-concrete-500 transition-colors duration-500 group-hover:text-line">0{i + 1}</span>
                </div>
                <h3 className="h-display text-2xl text-ink transition-colors duration-500 group-hover:text-white">{s.t}</h3>
                <p className="mt-4 min-h-[72px] text-[15px] leading-relaxed text-ink/65 transition-colors duration-500 group-hover:text-white/70">{s.d}</p>
                <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-5 transition-colors duration-500 group-hover:border-white/15">
                  <span className="font-mono text-sm font-semibold text-ink transition-colors duration-500 group-hover:text-hard">{s.p}</span>
                  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" className="text-ink transition-all duration-500 group-hover:translate-x-1 group-hover:text-white" aria-hidden="true">
                    <path d="M2 11h17M13 5l6 6-6 6" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
