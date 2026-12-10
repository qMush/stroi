'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger, bus, prefersReducedMotion, isDesktop, isFinePointer, seg } from '@/lib/motion';
import HouseArt from './HouseArt';
import { SITE } from '@/lib/site';

const PHASES = [
  { n: '01', t: 'Фундамент', at: 0.03 },
  { n: '02', t: 'Стены', at: 0.2 },
  { n: '03', t: 'Кровля', at: 0.54 },
  { n: '04', t: 'Окна', at: 0.72 },
  { n: '05', t: 'Готово', at: 0.92 },
];

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

// Прогресс, к которому дом «достраивается» на каждом этапе (для пошагового режима на телефоне)
const PHASE_STOPS = [0, 0.19, 0.51, 0.69, 0.86, 1];

// Послойная SVG-анимация (мобильные, без WebGL, reduced-motion).
// dur > 0 — плавный переход к состоянию, иначе мгновенная установка.
function applySvgLayers(root, p, dur = 0) {
  if (!root) return;
  const q = (l) => root.querySelector(`.hero-render [data-layer="${l}"]`);
  const set = (el, props) =>
    el && (dur ? gsap.to(el, { ...props, duration: dur, ease: 'power2.out', overwrite: 'auto' }) : gsap.set(el, props));
  set(q('foundation'), { scaleY: seg(p, 0.03, 0.18), opacity: seg(p, 0.03, 0.08), transformOrigin: '50% 100%', transformBox: 'fill-box' });
  set(q('walls'), { clipPath: `inset(${(1 - seg(p, 0.2, 0.5)) * 100}% 0 0 0)`, opacity: p > 0.2 ? 1 : 0 });
  set(q('roof'), { y: (1 - seg(p, 0.52, 0.68)) * -40, opacity: seg(p, 0.52, 0.62) });
  set(q('windows'), { opacity: seg(p, 0.7, 0.85) });
  set(q('extras'), { opacity: seg(p, 0.85, 1) });
  set(root.querySelector('.hero-render [data-layer="survey"]'), { opacity: 1 - seg(p, 0.6, 0.8) });
  set(root.querySelector('.hero-render .hero-sky'), { opacity: seg(p, 0.75, 1) });
  set(root.querySelector('.hero-bp'), { opacity: 1 - seg(p, 0.8, 1) * 0.85 });
}

export default function Hero() {
  const section = useRef(null);
  const stage = useRef(null);
  const svgWrap = useRef(null);
  const bar = useRef(null);
  const state = useRef({ progress: 0, mx: 0, my: 0 });
  const [mode, setMode] = useState('pending'); // pending | 3d | svg
  const [phase, setPhase] = useState(-1);
  const [reduced, setReduced] = useState(false);

  // Выбор режима: 3D лениво только на десктопе
  useEffect(() => {
    const r = prefersReducedMotion();
    setReduced(r);
    if (r || !isDesktop() || !hasWebGL()) {
      setMode('svg');
      return;
    }
    let dispose = null;
    let cancelled = false;
    const load = () =>
      import('@/lib/house3d')
        .then(({ mountHouse }) => {
          if (cancelled || !stage.current) return;
          dispose = mountHouse(stage.current, state.current);
          setMode('3d');
        })
        .catch(() => setMode('svg'));
    // Грузим во время прелоадера, чтобы к его концу сцена была готова
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
    idle(load);
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  // Скролл-сценарий
  useEffect(() => {
    if (mode === 'pending') return;
    const st = state.current;
    if (reduced) {
      st.progress = 1;
      applySvgLayers(svgWrap.current, 1);
      setPhase(PHASES.length - 1);
      return;
    }
    applySvgLayers(svgWrap.current, 0);
    // На телефоне не перерисовываем SVG каждый кадр скролла — дом достраивается шагами по этапам
    const stepped = mode === 'svg' && (!isDesktop() || !isFinePointer());
    let lastPhase = -2;
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        const p = self.progress;
        st.progress = p;
        if (mode === 'svg' && !stepped) applySvgLayers(svgWrap.current, p);
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        let idx = -1;
        PHASES.forEach((ph, i) => p >= ph.at && (idx = i));
        if (idx !== lastPhase) {
          lastPhase = idx;
          setPhase(idx);
          if (stepped) applySvgLayers(svgWrap.current, PHASE_STOPS[idx + 1], 0.9);
        }
      },
    });
    const onMove = (e) => {
      st.mx = (e.clientX / window.innerWidth) * 2 - 1;
      st.my = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      trigger.kill();
      window.removeEventListener('pointermove', onMove);
    };
  }, [mode, reduced]);

  // Вступление после прелоадера
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const root = section.current;
    const words = root.querySelectorAll('.hero-word');
    const fades = root.querySelectorAll('.hero-fade');
    const underline = root.querySelector('.hero-underline');
    const ctx = gsap.context(() => {
      gsap.set(words, { yPercent: 110 });
      gsap.set(fades, { opacity: 0, y: 20 });
      gsap.set(underline, { scaleX: 0 });
    });
    const intro = () =>
      ctx.add(() => {
        gsap.to(words, { yPercent: 0, duration: 1.1, ease: 'power4.out', stagger: 0.06 });
        gsap.to(fades, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.35 });
        gsap.to(underline, { scaleX: 1, duration: 1.1, ease: 'power3.inOut', delay: 0.7 });
      });
    bus.onLoaded(intro);
    return () => ctx.revert();
  }, []);

  const title = ['Строим', 'дома,', 'в', 'которых', 'хочется', 'жить'];

  return (
    <section ref={section} id="top" className={`relative ${reduced ? 'min-h-[100svh]' : 'h-[260vh] lg:h-[340vh]'}`}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* 3D-сцена (десктоп) */}
        <div ref={stage} className={`absolute inset-0 transition-opacity duration-700 ${mode === '3d' ? 'opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden="true" />

        {/* SVG-фолбэк */}
        {mode === 'svg' && (
          <div ref={svgWrap} className="absolute inset-x-5 bottom-[12svh] top-[52svh] sm:top-[58svh] md:inset-x-10 lg:left-[54%] lg:top-[18svh] lg:bottom-[16svh]" aria-hidden="true">
            <div className="relative h-full w-full overflow-hidden border border-ink/15 bg-ink">
              <HouseArt type="modern" mode="blueprint" fit="meet" className="hero-bp absolute inset-0 h-full w-full" />
              <div className="hero-render absolute inset-0">
                <svg className="hero-sky absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 1 1">
                  <rect width="1" height="1" fill="#EEF2F5" />
                </svg>
                <HouseArt type="modern" mode="render" sky="day" bare fit="meet" className="absolute inset-0 h-full w-full" />
              </div>
            </div>
          </div>
        )}

        {/* Текст */}
        <div className="container-site relative z-10 flex h-full flex-col pt-28 lg:justify-center lg:pt-0">
          <div className="max-w-[700px]">
            <h1>
              <span className="hero-fade eyebrow mb-6 flex items-center gap-3 !text-ink-500">
                <span className="inline-block h-px w-10 bg-hard" />
                Строительство домов под ключ {SITE.cityIn}
              </span>
              <span className="h-display block text-[clamp(2.2rem,4.6vw,4.4rem)] leading-[1.02] text-ink">
                {title.map((w, i) => (
                  <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                    <span className={`hero-word inline-block ${w === 'жить' ? 'relative text-hard' : ''}`}>
                      {w}
                      {w === 'жить' && <span className="hero-underline absolute -bottom-1 left-0 h-[3px] w-full origin-left bg-hard" />}
                    </span>
                    {i < title.length - 1 && ' '}
                  </span>
                ))}
              </span>
            </h1>
            <p className="hero-fade mt-7 hidden max-w-[460px] sm:block text-base leading-relaxed text-ink/70 md:text-lg">
              Проектируем, строим и ремонтируем — от разбивки участка до вручения ключей. Фиксированная смета в договоре и гарантия 5 лет.
            </p>
            <div className="hero-fade mt-7 flex sm:mt-9 flex-wrap gap-3">
              <a href="#quiz" data-magnetic className="btn btn-primary">
                Рассчитать стоимость
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.6" /></svg>
              </a>
              <a href="#projects" data-magnetic className="btn btn-ghost hidden sm:inline-flex">Проекты домов</a>
            </div>
          </div>
        </div>

        {/* Индикатор этапов */}
        <div className="hero-fade absolute inset-x-0 bottom-0 z-10">
          <div className="container-site pb-6">
            <div className="mb-3 flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-[0.18em]">
              <ol className="flex flex-wrap gap-x-5 gap-y-1">
                {PHASES.map((ph, i) => (
                  <li key={ph.n} className={`transition-colors duration-300 ${i <= phase ? 'text-ink' : 'text-concrete-500/70'} ${i === phase ? '!text-hard' : ''}`}>
                    {ph.n} · {ph.t}
                  </li>
                ))}
              </ol>
              {!reduced && <span className="hidden text-concrete-500 md:inline">Листайте — дом строится ↓</span>}
            </div>
            <div className="h-px w-full bg-ink/15">
              <div ref={bar} className="h-px w-full origin-left bg-hard" style={{ transform: `scaleX(${reduced ? 1 : 0})` }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
