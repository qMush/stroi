'use client';
import { useEffect, useState } from 'react';
import { SITE } from '@/lib/site';

const NAV = [
  ['#services', 'Услуги'],
  ['#projects', 'Проекты'],
  ['#stages', 'Этапы'],
  ['#objects', 'Объекты'],
  ['#faq', 'Вопросы'],
  ['#contacts', 'Контакты'],
];

export function Logo({ light = false }) {
  return (
    <a href="#top" className={`flex items-center gap-2.5 ${light ? 'text-white' : 'text-ink'}`} aria-label={`${SITE.name} — на главную`}>
      <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
        <path d="M3 27V13L15 4l12 9v14" stroke="currentColor" strokeWidth="2" />
        <path d="M10 27v-8h10v8" stroke="#F26B1D" strokeWidth="2" />
        <path d="M0 27h30" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="font-display text-lg font-semibold tracking-tight">
        Строй<span className="text-hard">Дом</span>
      </span>
    </a>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? 'border-b border-ink/10 bg-concrete-50/85 backdrop-blur-md' : ''}`}>
      <div className="container-site flex h-[68px] items-center justify-between gap-6">
        <Logo />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Основная навигация">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} className="group relative text-[13px] font-medium uppercase tracking-wider text-ink/80 hover:text-ink">
              {label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-hard transition-transform duration-300 group-hover:origin-left group-hover:scale-x-100" />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <a href={`tel:${SITE.phoneHref}`} className="hidden whitespace-nowrap font-mono text-sm font-semibold text-ink xl:block">{SITE.phone}</a>
          <a href="#quiz" data-magnetic className="btn btn-dark hidden !px-5 !py-3 !text-xs sm:inline-flex">Рассчитать</a>
          <button
            type="button"
            className="relative h-10 w-10 lg:hidden"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span className={`absolute left-2 right-2 h-0.5 bg-ink transition-transform ${open ? 'top-1/2 rotate-45' : 'top-[14px]'}`} />
            <span className={`absolute left-2 right-2 h-0.5 bg-ink transition-transform ${open ? 'top-1/2 -rotate-45' : 'top-[24px]'}`} />
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-ink/10 bg-concrete-50 lg:hidden" aria-label="Мобильная навигация">
          <div className="container-site flex flex-col py-4">
            {NAV.map(([href, label], i) => (
              <a key={href} href={href} onClick={() => setOpen(false)} className="flex items-baseline gap-4 border-b border-ink/10 py-4 font-display text-xl text-ink">
                <span className="font-mono text-xs text-hard">0{i + 1}</span>
                {label}
              </a>
            ))}
            <a href={`tel:${SITE.phoneHref}`} className="mt-5 font-mono text-lg font-semibold">{SITE.phone}</a>
          </div>
        </nav>
      )}
    </header>
  );
}
