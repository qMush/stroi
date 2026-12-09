'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/motion';
import HouseArt from './HouseArt';
import { SITE } from '@/lib/site';

const OBJECTS = [
  { type: 'modern', sky: 'sunset', name: 'Дом в КП «Сосновый берег»', area: 176, year: 2025, term: '7 мес.' },
  { type: 'barn', sky: 'dusk', name: 'Барнхаус у озера', area: 132, year: 2025, term: '5 мес.' },
  { type: 'classic', sky: 'day', name: 'Семейный дом, мкр. Южный', area: 228, year: 2024, term: '9 мес.' },
  { type: 'cube', sky: 'dusk', name: 'Резиденция «Куб»', area: 204, year: 2024, term: '8 мес.' },
  { type: 'chalet', sky: 'sunset', name: 'Шале в «Лесной поляне»', area: 190, year: 2023, term: '8 мес.' },
  { type: 'shed', sky: 'day', name: 'Дом на склоне', area: 150, year: 2023, term: '6 мес.' },
];

export default function Objects() {
  const section = useRef(null);
  const track = useRef(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return setStill(true);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const el = track.current;
      const distance = () => el.scrollWidth - window.innerWidth;
      const tween = gsap.to(el, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      // Параллакс внутри каждого «фото»
      el.querySelectorAll('.obj-img').forEach((img) => {
        gsap.fromTo(img, { xPercent: -12 }, {
          xPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
        });
      });
      gsap.to('.obj-bar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: section.current, start: 'top top', end: () => `+=${distance()}`, scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} id="objects" className="relative z-10 overflow-hidden bg-concrete-50 py-20 lg:flex lg:h-screen lg:flex-col lg:justify-center lg:py-0">
      <div className="container-site mb-10 lg:mb-12">
        <div className="mb-8 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-concrete-500">
          <span className="text-hard">04</span>
          <span className="h-px flex-1 bg-ink/15" />
          <span>Реализованные объекты</span>
        </div>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="h-display text-[clamp(2rem,4.4vw,3.8rem)] leading-[1.02] text-ink">
            Построено <span className="text-hard">нами</span> {SITE.cityIn} и области
          </h2>
          <div className="w-full max-w-xs">
            <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-widest text-concrete-500">
              <span>Листайте</span>
              <span>{OBJECTS.length} объектов</span>
            </div>
            <div className="h-px bg-ink/15">
              <div className="obj-bar h-px origin-left scale-x-0 bg-hard" />
            </div>
          </div>
        </div>
      </div>
      <div className={`no-scrollbar overflow-x-auto ${still ? '' : 'lg:overflow-visible'}`}>
        <div ref={track} className="flex w-max snap-x snap-mandatory gap-5 px-5 md:gap-8 md:px-10 lg:pl-[max(2.5rem,calc((100vw-1440px)/2+2.5rem))] lg:pr-[20vw]">
          {OBJECTS.map((o, i) => (
            <figure key={o.name} className="group w-[82vw] shrink-0 snap-center sm:w-[60vw] lg:w-[46vw] xl:w-[40vw]">
              <div className="relative aspect-[16/10] overflow-hidden bg-ink">
                <div className="obj-img absolute inset-y-0 -left-[14%] w-[128%]">
                  <HouseArt type={o.type} mode="render" sky={o.sky} className="h-full w-full" title={o.name} />
                </div>
                <span className="absolute left-4 top-4 bg-ink/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-white">Объект {String(i + 1).padStart(2, '0')}</span>
              </div>
              <figcaption className="mt-5 flex items-start justify-between gap-6">
                <div>
                  <div className="h-display text-xl text-ink md:text-2xl">{o.name}</div>
                  <div className="mt-1 font-mono text-xs text-concrete-500">Сдан в {o.year} · срок {o.term}</div>
                </div>
                <div className="h-display shrink-0 text-xl text-hard md:text-2xl">{o.area} м²</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
