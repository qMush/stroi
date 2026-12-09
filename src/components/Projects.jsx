'use client';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, isFinePointer } from '@/lib/motion';
import SectionHead from './SectionHead';
import HouseArt from './HouseArt';

const PROJECTS = [
  { type: 'modern', name: 'Линия', area: 168, floors: 2, size: '12 × 10 м', mat: 'Газобетон', price: '7,4' },
  { type: 'barn', name: 'Барн 120', area: 124, floors: 1.5, size: '15 × 8 м', mat: 'Каркас', price: '4,6' },
  { type: 'chalet', name: 'Шале', area: 186, floors: 2, size: '14 × 11 м', mat: 'Клееный брус', price: '8,9' },
  { type: 'classic', name: 'Усадьба', area: 214, floors: 2, size: '16 × 12 м', mat: 'Кирпич', price: '10,8' },
  { type: 'shed', name: 'Склон', area: 142, floors: 2, size: '13 × 9 м', mat: 'Газобетон', price: '6,2' },
  { type: 'cube', name: 'Куб', area: 196, floors: 2, size: '12 × 12 м', mat: 'Монолит + газобетон', price: '9,5' },
];

function TiltCard({ p, i }) {
  const card = useRef(null);
  const inner = useRef(null);
  const glare = useRef(null);

  useEffect(() => {
    const el = card.current;
    // На тач-устройствах дом «достраивается», когда карточка в центре экрана
    if (!isFinePointer()) {
      const io = new IntersectionObserver(([e]) => el.classList.toggle('is-built', e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' });
      io.observe(el);
      return () => io.disconnect();
    }
    if (prefersReducedMotion()) return;
    const rx = gsap.quickTo(inner.current, 'rotationX', { duration: 0.5, ease: 'power3' });
    const ry = gsap.quickTo(inner.current, 'rotationY', { duration: 0.5, ease: 'power3' });
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      ry(x * 14);
      rx(-y * 12);
      glare.current.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(255,255,255,.35), transparent 55%)`;
    };
    const leave = () => {
      rx(0);
      ry(0);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <article ref={card} className="prj group [perspective:1100px]">
      <div ref={inner} className="relative bg-white shadow-[0_1px_0_rgba(15,31,61,.08)] transition-shadow duration-500 [transform-style:preserve-3d] group-hover:shadow-[0_40px_80px_-30px_rgba(15,31,61,.45)]">
        <div className="relative aspect-[4/3] overflow-hidden">
          <HouseArt type={p.type} mode="blueprint" className="absolute inset-0 h-full w-full" title={`Чертёж фасада проекта «${p.name}»`} />
          <div className="absolute inset-0 [clip-path:inset(0_0_0_100%)] transition-[clip-path] duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:[clip-path:inset(0_0_0_0)] group-[.is-built]:[clip-path:inset(0_0_0_0)]">
            <HouseArt type={p.type} mode="render" sky={i % 3 === 1 ? 'sunset' : 'day'} className="absolute inset-0 h-full w-full scale-105 transition-transform duration-1000 group-hover:scale-100" title={`Фасад дома «${p.name}»`} />
          </div>
          <span className="absolute left-0 top-0 h-full w-[2px] bg-hard opacity-0 transition-all duration-700 ease-[cubic-bezier(.7,0,.2,1)] group-hover:left-full group-hover:opacity-100" />
          <div ref={glare} className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-300 group-hover:opacity-100" />
          <div className="absolute left-4 top-4 bg-white/90 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-ink [transform:translateZ(40px)]">
            <span className="group-hover:hidden group-[.is-built]:hidden">Чертёж</span>
            <span className="hidden group-hover:inline group-[.is-built]:inline">Фасад</span>
          </div>
        </div>
        <div className="p-6 [transform:translateZ(30px)] md:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-concrete-500">Проект {String(i + 1).padStart(2, '0')}</div>
              <h3 className="h-display mt-1 text-2xl text-ink">«{p.name}»</h3>
            </div>
            <div className="text-right">
              <div className="font-mono text-[11px] uppercase tracking-widest text-concrete-500">под ключ</div>
              <div className="h-display mt-1 text-xl text-hard">от {p.price} млн ₽</div>
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-3 border-t border-ink/10 pt-4 font-mono text-xs text-ink">
            <div><dt className="text-concrete-500">Площадь</dt><dd className="mt-1 font-semibold">{p.area} м²</dd></div>
            <div><dt className="text-concrete-500">Габарит</dt><dd className="mt-1 font-semibold">{p.size}</dd></div>
            <div><dt className="text-concrete-500">Стены</dt><dd className="mt-1 font-semibold">{p.mat}</dd></div>
          </dl>
        </div>
      </div>
    </article>
  );
}

export default function Projects() {
  const ref = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.prj').forEach((el, i) => {
        gsap.from(el, { y: 80, opacity: 0, duration: 1.1, ease: 'power3.out', delay: (i % 3) * 0.1, scrollTrigger: { trigger: el, start: 'top 88%' } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} id="projects" className="section-pad relative z-10 bg-concrete-100/60">
      <div className="container-site">
        <SectionHead num="02" label="Каталог проектов" title={<>Проекты домов <span className="text-hard">с ценой</span> под ключ</>}>
          Наведите на карточку — чертёж превратится в готовый дом. Любой проект адаптируем под ваш участок и бюджет.
        </SectionHead>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {PROJECTS.map((p, i) => (
            <TiltCard key={p.name} p={p} i={i} />
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-6 border-t border-ink/10 pt-8 md:flex-row md:items-center">
          <p className="max-w-xl text-sm text-ink/60">Цены указаны для базовой комплектации «под ключ» и уточняются после выезда на участок. Нет подходящего — спроектируем индивидуально.</p>
          <a href="#quiz" data-magnetic className="btn btn-dark">Подобрать проект</a>
        </div>
      </div>
    </section>
  );
}
