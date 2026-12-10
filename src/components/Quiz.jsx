'use client';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/motion';
import { SITE } from '@/lib/site';

const TYPES = [
  { id: 'turnkey', t: 'Дом под ключ', d: 'Проект + стройка + отделка', icon: 'M4 28V14L16 5l12 9v14M12 28v-8h8v8' },
  { id: 'box', t: 'Коробка дома', d: 'Фундамент, стены, кровля', icon: 'M4 28V12h24v16M4 12l12-7 12 7' },
  { id: 'flat', t: 'Ремонт квартиры', d: 'Капитальный или дизайнерский', icon: 'M5 28V5h22v23M11 11h4v4h-4zM17 11h4v4h-4zM11 18h4v4h-4zM17 18h4v4h-4z' },
  { id: 'house', t: 'Ремонт дома', d: 'Реконструкция и отделка', icon: 'M6 26l10-10M14 8l10 10-4 4L10 12z' },
];

const MATERIALS = [
  { id: 'gas', t: 'Газобетон', rate: 180000 },
  { id: 'brick', t: 'Кирпич', rate: 230000 },
  { id: 'frame', t: 'Каркас', rate: 140000 },
  { id: 'timber', t: 'Клееный брус', rate: 210000 },
];
const LEVELS = [
  { id: 'cosmetic', t: 'Косметический', rate: 35000 },
  { id: 'capital', t: 'Капитальный', rate: 70000 },
  { id: 'design', t: 'Дизайнерский', rate: 120000 },
  { id: 'unknown', t: 'Пока не знаю', rate: 70000 },
];
const WHEN = ['В этом месяце', 'В течение 3 месяцев', 'Через полгода', 'Пока присматриваюсь'];

const STEP_TITLES = ['Что планируете?', 'Какая площадь?', 'Материал / уровень', 'Когда начинаем?', 'Куда отправить расчёт?'];

function estimate(a) {
  const isRepair = a.type === 'flat' || a.type === 'house';
  const list = isRepair ? LEVELS : MATERIALS;
  const base = list.find((m) => m.id === a.option)?.rate ?? (isRepair ? 70000 : 180000);
  let k = 1;
  if (a.type === 'box') k = 0.45;
  if (a.type === 'house') k = 1.15;
  const total = base * k * a.area;
  return { min: Math.round((total * 0.9) / 10000) * 10000, max: Math.round((total * 1.12) / 10000) * 10000 };
}

const rub = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} млн ₸` : `${Math.round(n / 1000)} тыс. ₸`);

function formatPhone(v) {
  let d = v.replace(/\D/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (!d.startsWith('7')) d = '7' + d;
  d = d.slice(0, 11);
  const p = [d.slice(1, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)];
  let out = '+7';
  if (p[0]) out += ` (${p[0]}`;
  if (p[0].length === 3) out += ')';
  if (p[1]) out += ` ${p[1]}`;
  if (p[2]) out += `-${p[2]}`;
  if (p[3]) out += `-${p[3]}`;
  return out;
}

function Option({ active, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative border p-5 text-left transition-all duration-300 ${active ? 'border-hard bg-hard/5' : 'border-ink/15 bg-white hover:border-ink/50'} ${className}`}
    >
      <span className={`absolute right-4 top-4 h-3 w-3 border transition-colors ${active ? 'border-hard bg-hard' : 'border-ink/30'}`} />
      {children}
    </button>
  );
}

export default function Quiz() {
  const [step, setStep] = useState(0);
  const [a, setA] = useState({ type: '', area: 150, option: '', when: '', name: '', phone: '', agree: true });
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const panel = useRef(null);
  const resultRef = useRef(null);
  const dir = useRef(1);

  const isRepair = a.type === 'flat' || a.type === 'house';
  const total = STEP_TITLES.length;
  const canNext = [!!a.type, a.area > 0, !!a.option, !!a.when][step] ?? true;
  const est = estimate(a);

  // Анимированный переход между шагами
  const go = (next) => {
    if (prefersReducedMotion()) return setStep(next);
    dir.current = next > step ? 1 : -1;
    gsap.to(panel.current, { x: -40 * dir.current, opacity: 0, duration: 0.25, ease: 'power2.in', onComplete: () => setStep(next) });
  };
  useEffect(() => {
    if (prefersReducedMotion() || !panel.current) return;
    gsap.fromTo(panel.current, { x: 40 * dir.current, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
  }, [step]);

  // Анимация «расчёт готов»
  useEffect(() => {
    if (!done || !resultRef.current) return;
    const root = resultRef.current;
    const lo = root.querySelector('.q-min');
    const hi = root.querySelector('.q-max');
    if (prefersReducedMotion()) {
      lo.textContent = rub(est.min);
      hi.textContent = rub(est.max);
      return;
    }
    const ctx = gsap.context(() => {
      const ring = root.querySelector('.q-ring');
      const check = root.querySelector('.q-check');
      [ring, check].forEach((p) => {
        const l = p.getTotalLength();
        gsap.set(p, { strokeDasharray: l, strokeDashoffset: l });
      });
      const o = { v: 0 };
      gsap.timeline()
        .from(root, { opacity: 0, y: 30, duration: 0.5, ease: 'power3.out' })
        .to(ring, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, 0.1)
        .to(check, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' })
        .to(o, { v: 1, duration: 1.4, ease: 'power3.out', onUpdate: () => { lo.textContent = rub(est.min * o.v); hi.textContent = rub(est.max * o.v); } }, 0.4)
        .from('.q-after', { opacity: 0, y: 16, stagger: 0.08, duration: 0.5 }, '-=0.6');
    }, root);
    return () => ctx.revert();
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const waText = () => {
    const type = TYPES.find((t) => t.id === a.type)?.t;
    const opt = (isRepair ? LEVELS : MATERIALS).find((m) => m.id === a.option)?.t;
    return [
      `Здравствуйте! Заявка с сайта ${SITE.name} (квиз-калькулятор).`,
      `• Что: ${type}`,
      `• Площадь: ${a.area} м²`,
      `• ${isRepair ? 'Уровень ремонта' : 'Материал'}: ${opt}`,
      `• Старт: ${a.when}`,
      `• Предварительно: ${rub(est.min)} – ${rub(est.max)}`,
      `• Имя: ${a.name || '—'}`,
      `• Телефон: ${a.phone}`,
    ].join('\n');
  };
  const waUrl = () => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(waText())}`;

  const submit = (e) => {
    e.preventDefault();
    if (a.phone.replace(/\D/g, '').length < 11) return setError('Введите номер телефона полностью');
    if (!a.agree) return setError('Нужно согласие на обработку данных');
    setError('');
    // Открываем WhatsApp синхронно в обработчике клика — иначе браузер заблокирует окно
    window.open(waUrl(), '_blank', 'noopener');
    setDone(true);
  };

  const progress = done ? 1 : step / total;

  return (
    <section id="quiz" className="section-pad relative z-10">
      <div className="container-site">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="mb-8 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.2em] text-concrete-500">
              <span className="text-hard">05</span>
              <span className="h-px flex-1 bg-ink/15" />
              <span>Калькулятор</span>
            </div>
            <h2 className="h-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.03] text-ink">
              Рассчитайте стоимость <span className="text-hard">за 1 минуту</span>
            </h2>
            <p className="mt-6 text-ink/65">Ответьте на 4 вопроса — покажем предварительную вилку цены, а инженер пришлёт подробную смету в WhatsApp.</p>
            <ul className="mt-8 space-y-3 font-mono text-xs text-ink/70">
              {['Смета фиксируется в договоре', 'Выезд инженера на участок — бесплатно', 'Без спама и навязчивых звонков'].map((x) => (
                <li key={x} className="flex items-center gap-3"><span className="h-1.5 w-1.5 bg-hard" />{x}</li>
              ))}
            </ul>
          </div>

          <div className="relative lg:col-span-8">
            <div className="relative overflow-hidden border border-ink/15 bg-white/80 p-6 shadow-[0_40px_80px_-50px_rgba(15,31,61,.5)] backdrop-blur md:p-10">
              {/* Прогресс-бар */}
              <div className="mb-8">
                <div className="mb-3 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-widest">
                  <span className="text-concrete-500">{done ? 'Готово' : `Шаг ${step + 1} из ${total}`}</span>
                  <span className="text-ink">{Math.round(progress * 100)}%</span>
                </div>
                <div className="relative h-1 bg-ink/10">
                  <div className="absolute inset-y-0 left-0 bg-hard transition-[width] duration-700 ease-[cubic-bezier(.7,0,.2,1)]" style={{ width: `${progress * 100}%` }} />
                  {Array.from({ length: total - 1 }).map((_, i) => (
                    <span key={i} className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-ink/25" style={{ left: `${((i + 1) / total) * 100}%` }} />
                  ))}
                </div>
              </div>

              {done ? (
                <div ref={resultRef} className="py-4 text-center" role="status" aria-live="polite">
                  <svg width="96" height="96" viewBox="0 0 96 96" className="mx-auto" aria-hidden="true">
                    <circle className="q-ring" cx="48" cy="48" r="44" fill="none" stroke="#F26B1D" strokeWidth="2" />
                    <path className="q-check" d="M30 49l12 12 25-26" fill="none" stroke="#0F1F3D" strokeWidth="3" />
                  </svg>
                  <h3 className="h-display mt-6 text-3xl text-ink">Расчёт готов</h3>
                  <p className="q-after mt-2 text-sm text-ink/60">Предварительная стоимость для {a.area} м²</p>
                  <div className="h-display mt-5 text-[clamp(1.6rem,4vw,2.8rem)] text-ink">
                    <span className="q-min">0</span> <span className="text-concrete-300">—</span> <span className="q-max text-hard">0</span>
                  </div>
                  <p className="q-after mx-auto mt-6 max-w-md text-sm text-ink/60">
                    Заявка сформирована в WhatsApp — отправьте сообщение, и инженер ответит в течение 30 минут в рабочее время.
                  </p>
                  <div className="q-after mt-8 flex flex-wrap justify-center gap-3">
                    <a href={waUrl()} target="_blank" rel="noopener noreferrer" data-magnetic className="btn bg-[#25D366] text-white hover:bg-[#1ebe5b]">Открыть WhatsApp</a>
                    <button type="button" className="btn btn-ghost" onClick={() => { setDone(false); setStep(0); }}>Пересчитать</button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submit} noValidate>
                  <div ref={panel} className="min-h-[320px]">
                    <h3 className="h-display mb-6 text-2xl text-ink md:text-3xl">{STEP_TITLES[step]}</h3>

                    {step === 0 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {TYPES.map((t) => (
                          <Option key={t.id} active={a.type === t.id} onClick={() => setA({ ...a, type: t.id, option: '' })}>
                            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="mb-6 text-ink" aria-hidden="true"><path d={t.icon} stroke="currentColor" strokeWidth="1.5" /></svg>
                            <div className="font-display text-lg font-semibold text-ink">{t.t}</div>
                            <div className="mt-1 text-sm text-ink/55">{t.d}</div>
                          </Option>
                        ))}
                      </div>
                    )}

                    {step === 1 && (
                      <div className="pt-6">
                        <div className="h-display flex items-baseline gap-2 text-7xl text-ink">
                          <span className="tabular-nums">{a.area}</span>
                          <span className="text-2xl text-hard">м²</span>
                        </div>
                        <input
                          type="range"
                          className="range mt-10"
                          min={isRepair ? 20 : 60}
                          max={isRepair ? 300 : 450}
                          step={5}
                          value={a.area}
                          aria-label="Площадь, м²"
                          onChange={(e) => setA({ ...a, area: +e.target.value })}
                        />
                        <div className="mt-3 flex justify-between font-mono text-[11px] text-concrete-500">
                          <span>{isRepair ? 20 : 60} м²</span>
                          <span>{isRepair ? 300 : 450} м²</span>
                        </div>
                        <div className="mt-8 flex flex-wrap gap-2">
                          {(isRepair ? [40, 65, 90, 140] : [100, 150, 200, 250]).map((v) => (
                            <button key={v} type="button" onClick={() => setA({ ...a, area: v })} className={`border px-4 py-2 font-mono text-xs ${a.area === v ? 'border-hard text-hard' : 'border-ink/15 text-ink/70 hover:border-ink/50'}`}>
                              {v} м²
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {(isRepair ? LEVELS : MATERIALS).map((m) => (
                          <Option key={m.id} active={a.option === m.id} onClick={() => setA({ ...a, option: m.id })}>
                            <div className="font-display text-lg font-semibold text-ink">{m.t}</div>
                            <div className="mt-1 font-mono text-xs text-concrete-500">от {m.rate.toLocaleString('ru-RU')} ₸/м²{a.type === 'box' ? ' ×0,45' : ''}</div>
                          </Option>
                        ))}
                      </div>
                    )}

                    {step === 3 && (
                      <div className="grid gap-3 sm:grid-cols-2">
                        {WHEN.map((w) => (
                          <Option key={w} active={a.when === w} onClick={() => setA({ ...a, when: w })}>
                            <div className="font-display text-lg font-semibold text-ink">{w}</div>
                          </Option>
                        ))}
                      </div>
                    )}

                    {step === 4 && (
                      <div className="grid gap-5">
                        <div className="border border-dashed border-hard/50 bg-hard/5 p-4 font-mono text-xs text-ink/70">
                          Предварительно: <b className="text-ink">{rub(est.min)} – {rub(est.max)}</b> · точную смету пришлём в WhatsApp
                        </div>
                        <label className="block">
                          <span className="eyebrow">Имя</span>
                          <input className="mt-2 w-full border-b border-ink/25 bg-transparent py-3 text-lg outline-none transition-colors focus:border-hard" value={a.name} onChange={(e) => setA({ ...a, name: e.target.value })} autoComplete="name" placeholder="Как к вам обращаться" />
                        </label>
                        <label className="block">
                          <span className="eyebrow">Телефон (WhatsApp) *</span>
                          <input className="mt-2 w-full border-b border-ink/25 bg-transparent py-3 font-mono text-lg outline-none transition-colors focus:border-hard" type="tel" inputMode="tel" autoComplete="tel" placeholder="+7 (___) ___-__-__" value={a.phone} onChange={(e) => setA({ ...a, phone: formatPhone(e.target.value) })} required />
                        </label>
                        <label className="flex items-start gap-3 text-xs text-ink/60">
                          <input type="checkbox" className="mt-0.5 accent-[#F26B1D]" checked={a.agree} onChange={(e) => setA({ ...a, agree: e.target.checked })} />
                          Согласен на обработку персональных данных
                        </label>
                        {error && <p className="text-sm text-red-600" role="alert">{error}</p>}
                      </div>
                    )}
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-ink/10 pt-6">
                    <button type="button" onClick={() => go(step - 1)} disabled={step === 0} className="font-mono text-xs uppercase tracking-widest text-ink/60 hover:text-ink disabled:invisible">
                      ← Назад
                    </button>
                    {step < total - 1 ? (
                      <button type="button" data-magnetic disabled={!canNext} onClick={() => go(step + 1)} className="btn btn-dark disabled:cursor-not-allowed disabled:opacity-30">
                        Далее →
                      </button>
                    ) : (
                      <button type="submit" data-magnetic className="btn btn-primary">
                        Получить расчёт в WhatsApp
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
