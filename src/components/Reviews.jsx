'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/motion';
import SectionHead from './SectionHead';

// ВНИМАНИЕ: тексты ниже — образцы. Замените их реальными отзывами клиентов перед запуском.
const REVIEWS = [
  { name: 'Алексей и Марина', obj: 'Дом 168 м², газобетон', text: 'Смета не выросла ни на тенге, хотя стройка шла через зиму. Фотоотчёты приходили дважды в неделю — на участок ездили только на приёмку этапов.' },
  { name: 'Ирина', obj: 'Капремонт квартиры 74 м²', text: 'Сделали ремонт за 3,5 месяца, как и обещали. Прораб всегда на связи, мусор вывозили сами, соседи даже не жаловались.' },
  { name: 'Дмитрий', obj: 'Барнхаус 124 м², каркас', text: 'Понравилось, что начали с геологии участка и честно отговорили от лишнего. Дом тёплый — счёт за отопление в январе приятно удивил.' },
];

export default function Reviews() {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.rv', { y: 60, opacity: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 70%' } });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="reviews" className="section-pad relative z-10 bg-concrete-100/60">
      <div className="container-site">
        <SectionHead num="06" label="Отзывы" title={<>Что говорят <span className="text-hard">новосёлы</span></>}>
          Отзывы на этой странице — примеры оформления. Реальные отзывы с контактами клиентов покажем на встрече.
        </SectionHead>
        <div className="grid gap-6 md:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="rv relative flex flex-col border border-ink/10 bg-white p-8">
              <span className="absolute right-5 top-5 border border-hard/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-hard">пример</span>
              <svg width="34" height="26" viewBox="0 0 34 26" className="mb-6 text-hard" aria-hidden="true"><path d="M0 26V14C0 6 4 1 13 0v5c-4 1-6 4-6 8h6v13zm21 0V14c0-8 4-13 13-14v5c-4 1-6 4-6 8h6v13z" fill="currentColor" /></svg>
              <blockquote className="flex-1 text-[15px] leading-relaxed text-ink/80">{r.text}</blockquote>
              <figcaption className="mt-8 border-t border-ink/10 pt-5">
                <div className="font-display font-semibold text-ink">{r.name}</div>
                <div className="mt-1 font-mono text-xs text-concrete-500">{r.obj}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
