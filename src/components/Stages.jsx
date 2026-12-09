'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion } from '@/lib/motion';
import SectionHead from './SectionHead';
import HouseArt from './HouseArt';

const STEPS = [
  { t: 'Выезд и геология', time: '1–3 дня', d: 'Инженер бесплатно выезжает на участок, делает геодезию и бурение. Определяем пятно застройки, подъезды и точки подключения.', art: { mode: 'render', hide: ['foundation', 'walls', 'roof', 'windows', 'extras'] } },
  { t: 'Проект и смета', time: '2–4 недели', d: 'Архитектурный и конструктивный разделы, 3D-визуализация. Смета фиксируется в договоре и не меняется в процессе.', art: { mode: 'blueprint', hide: [] } },
  { t: 'Фундамент', time: '2–3 недели', d: 'Монолитная плита или УШП с гидро- и теплоизоляцией. Протоколы испытаний бетона — в вашем личном кабинете.', art: { mode: 'render', hide: ['walls', 'roof', 'windows', 'extras', 'survey'] } },
  { t: 'Коробка дома', time: '1–2 месяца', d: 'Стены, армопояс, перекрытия. Технадзор на каждом этапе, фото- и видеоотчёты дважды в неделю.', art: { mode: 'render', hide: ['roof', 'windows', 'extras', 'survey'] } },
  { t: 'Кровля и окна', time: '3–5 недель', d: 'Стропильная система, утепление, кровельное покрытие. Тёплый контур: окна, двери, утеплённые откосы.', art: { mode: 'render', hide: ['extras', 'survey'] } },
  { t: 'Инженерия и отделка', time: '1–3 месяца', d: 'Электрика, отопление, вода, канализация, фасад и чистовая отделка. Сдаём дом с актами и передаём ключи.', art: { mode: 'render', hide: ['survey'], sky: 'dusk' } },
];

export default function Stages() {
  const ref = useRef(null);
  const pin = useRef(null);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return setStill(true);
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      let last = 0;
      const st = ScrollTrigger.create({
        trigger: pin.current,
        start: 'top top',
        end: () => `+=${window.innerHeight * STEPS.length * 0.75}`,
        pin: true,
        scrub: true,
        onUpdate: (self) => {
          const idx = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length));
          ref.current.querySelector('.stg-progress').style.transform = `scaleY(${self.progress})`;
          if (idx !== last) {
            last = idx;
            setActive(idx);
          }
        },
      });
      return () => st.kill();
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} id="stages" className="relative z-10 bg-ink text-white">
      <div className="bp-grid bp-grid-dark !absolute !inset-0 opacity-70" />
      {/* Десктоп: закреплённая секция */}
      <div ref={pin} className={`relative hidden h-screen ${still ? '' : 'lg:block'}`}>
        <div className="container-site flex h-full flex-col justify-center py-16">
          <div className="mb-10 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-line">
            <span className="text-hard">03</span>
            <span className="h-px flex-1 bg-white/20" />
            <span>Этапы строительства</span>
          </div>
          <div className="grid flex-1 grid-cols-12 gap-10 overflow-hidden">
            <div className="col-span-5 flex flex-col">
              <h2 className="h-display mb-8 text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.05]">
                Шесть шагов <span className="text-hard">до&nbsp;новоселья</span>
              </h2>
              <div className="relative flex-1 pl-8">
                <span className="absolute left-0 top-1 h-[calc(100%-8px)] w-px bg-white/15" />
                <span className="stg-progress absolute left-0 top-1 h-[calc(100%-8px)] w-px origin-top bg-hard" style={{ transform: 'scaleY(0)' }} />
                <ol className="flex h-full flex-col justify-between">
                  {STEPS.map((s, i) => (
                    <li key={s.t} className="relative">
                      <span className={`absolute -left-[36.5px] top-1.5 h-2.5 w-2.5 border transition-colors duration-300 ${i <= active ? 'border-hard bg-hard' : 'border-white/40 bg-ink'}`} />
                      <div className={`flex items-baseline gap-4 transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-40'}`}>
                        <span className="font-mono text-xs text-hard">0{i + 1}</span>
                        <h3 className="font-display text-lg font-semibold xl:text-xl">{s.t}</h3>
                        <span className="ml-auto font-mono text-[11px] text-line">{s.time}</span>
                      </div>
                      <div className={`grid transition-[grid-template-rows] duration-500 ${i === active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                        <p className="overflow-hidden pl-9 pt-2 text-sm leading-relaxed text-white/65">{s.d}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="relative col-span-7 col-start-6 flex items-center">
              <div className="relative aspect-[16/10] max-h-full w-full overflow-hidden border border-white/15">
                {STEPS.map((s, i) => (
                  <div
                    key={s.t}
                    className="absolute inset-0 transition-[clip-path,opacity] duration-[900ms] ease-[cubic-bezier(.7,0,.2,1)]"
                    style={{ clipPath: i <= active ? 'inset(0 0 0 0)' : 'inset(0 0 0 100%)', opacity: i < active - 1 ? 0 : 1, zIndex: i }}
                  >
                    <HouseArt type="chalet" mode={s.art.mode} hide={s.art.hide} sky={s.art.sky || 'day'} className="h-full w-full" title={`Этап ${i + 1}: ${s.t}`} />
                  </div>
                ))}
                <div className="absolute bottom-0 left-0 z-10 flex items-center gap-3 bg-ink px-5 py-3 font-mono text-xs">
                  <span className="text-hard">ЭТАП 0{active + 1}/06</span>
                  <span className="text-white/80">{STEPS[active].t}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Мобильные / планшеты */}
      <div className={`section-pad relative ${still ? '' : 'lg:hidden'}`}>
        <div className="container-site">
          <SectionHead light num="03" label="Этапы" title={<>Шесть шагов <span className="text-hard">до&nbsp;новоселья</span></>} />
          <ol className="space-y-12">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <div className="aspect-[16/10] overflow-hidden border border-white/15">
                  <HouseArt type="chalet" mode={s.art.mode} hide={s.art.hide} sky={s.art.sky || 'day'} className="h-full w-full" title={`Этап ${i + 1}: ${s.t}`} />
                </div>
                <div className="mt-5 flex items-baseline gap-3">
                  <span className="font-mono text-xs text-hard">0{i + 1}</span>
                  <h3 className="font-display text-xl font-semibold">{s.t}</h3>
                  <span className="ml-auto font-mono text-[11px] text-line">{s.time}</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
