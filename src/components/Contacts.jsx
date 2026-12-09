'use client';
import { useEffect, useRef, useState } from 'react';
import SectionHead from './SectionHead';
import { SITE } from '@/lib/site';
import { Logo } from './Header';

export default function Contacts() {
  const mapRef = useRef(null);
  const [showMap, setShowMap] = useState(false);

  // Карта грузится только при приближении к секции
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setShowMap(true);
        io.disconnect();
      }
    }, { rootMargin: '300px' });
    io.observe(mapRef.current);
    return () => io.disconnect();
  }, []);

  const { lat, lon } = SITE.geo;
  const mapSrc = `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=15&pt=${lon}%2C${lat}%2Cpm2orgm&l=map`;
  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(`Здравствуйте! Пишу с сайта ${SITE.name}.`)}`;

  const rows = [
    ['Телефон', <a key="p" href={`tel:${SITE.phoneHref}`} className="hover:text-hard">{SITE.phone}</a>],
    ['WhatsApp', <a key="w" href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-hard">Написать в WhatsApp →</a>],
    ['E-mail', <a key="e" href={`mailto:${SITE.email}`} className="hover:text-hard">{SITE.email}</a>],
    ['Офис', SITE.address],
    ['Режим', SITE.hours],
  ];

  return (
    <>
      <section id="contacts" className="section-pad relative z-10">
        <div className="container-site">
          <SectionHead num="08" label="Контакты" title={<>Приезжайте <span className="text-hard">в офис</span> или на объект</>}>
            Покажем проекты, материалы и смету вживую. Выезд инженера на участок {SITE.cityIn} — бесплатно.
          </SectionHead>
          <div className="grid gap-10 lg:grid-cols-12">
            <address className="not-italic lg:col-span-5">
              <dl className="border-t border-ink/15">
                {rows.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-3 gap-4 border-b border-ink/15 py-5">
                    <dt className="font-mono text-[11px] uppercase tracking-widest text-concrete-500">{k}</dt>
                    <dd className="col-span-2 break-words font-display text-lg font-semibold text-ink [overflow-wrap:anywhere]">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={`tel:${SITE.phoneHref}`} data-magnetic className="btn btn-dark">Позвонить</a>
                <a href={wa} target="_blank" rel="noopener noreferrer" data-magnetic className="btn bg-[#25D366] text-white hover:bg-[#1ebe5b]">WhatsApp</a>
              </div>
            </address>
            <div ref={mapRef} className="relative min-h-[380px] overflow-hidden border border-ink/15 bg-ink lg:col-span-7">
              {/* заглушка-чертёж до загрузки карты */}
              <div className="bp-grid bp-grid-dark !absolute !inset-0" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  <span className="absolute -inset-6 animate-ping rounded-full border border-hard/50" />
                  <span className="block h-4 w-4 bg-hard" />
                </div>
              </div>
              {showMap && (
                <iframe
                  title={`${SITE.name} на карте`}
                  src={mapSrc}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full grayscale-[0.6] contrast-[1.05]"
                  allowFullScreen
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-10 bg-ink text-white">
        <div className="container-site grid gap-10 py-14 md:grid-cols-3">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm text-white/55">Строительство домов под ключ и ремонт {SITE.cityIn}. Проектируем, строим, отвечаем по гарантии.</p>
          </div>
          <div className="font-mono text-xs leading-7 text-white/60">
            <div>{SITE.address}</div>
            <div>{SITE.hours}</div>
            <a href={`tel:${SITE.phoneHref}`} className="text-white hover:text-hard">{SITE.phone}</a>
          </div>
          <div className="font-mono text-[11px] leading-6 text-white/40 md:text-right">
            <div>© {new Date().getFullYear()} {SITE.name}</div>
            <div>Информация на сайте не является публичной офертой.</div>
            <a href="#top" className="text-white/70 hover:text-hard">Наверх ↑</a>
          </div>
        </div>
      </footer>
    </>
  );
}
