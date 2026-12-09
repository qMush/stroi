'use client';
import { useState } from 'react';
import SectionHead from './SectionHead';
import { FAQ } from '@/lib/faq';

export default function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="section-pad relative z-10">
      <div className="container-site">
        <SectionHead num="07" label="Вопросы" title={<>Частые <span className="text-hard">вопросы</span></>}>
          Не нашли ответ — позвоните или напишите в WhatsApp, инженер ответит в течение 30 минут.
        </SectionHead>
        <div className="border-t border-ink/15">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q} className="border-b border-ink/15">
                <h3>
                  <button
                    type="button"
                    className="group flex w-full items-center gap-6 py-7 text-left"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpen(isOpen ? -1 : i)}
                  >
                    <span className="font-mono text-xs text-hard">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1 font-display text-lg font-semibold text-ink transition-colors group-hover:text-hard md:text-2xl">{f.q}</span>
                    <span className="relative h-8 w-8 shrink-0 border border-ink/20 transition-colors group-hover:border-hard">
                      <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 bg-ink" />
                      <span className={`absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-ink transition-transform duration-300 ${isOpen ? 'scale-y-0' : ''}`} />
                    </span>
                  </button>
                </h3>
                <div id={`faq-${i}`} className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.7,0,.2,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <p className="overflow-hidden pl-12 pr-14 text-[15px] leading-relaxed text-ink/65">
                    <span className="block pb-8">{f.a}</span>
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
