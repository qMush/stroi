# СтройДом — сайт строительной компании

Next.js 15 (статический экспорт) · Tailwind · GSAP ScrollTrigger · Lenis · Three.js

## Запуск

```
npm install
npm run dev      # разработка, http://localhost:3000
npm run build    # статический сайт в папке out/ — заливается на любой хостинг
```

## Перед публикацией

1. `src/lib/site.js` — город (`city`, `cityIn` в предложном падеже), домен `url`, телефон, номер WhatsApp, адрес, координаты офиса для карты, цифры доверия.
2. `src/components/Reviews.jsx` — отзывы помечены «пример»; замените на реальные.
3. Цены и состав проектов — `Projects.jsx`, `Services.jsx`, ставки калькулятора — `Quiz.jsx` (`MATERIALS`, `LEVELS`).
4. Иллюстрации домов — векторные (`HouseArt.jsx`). Для объектов можно подставить реальные фото вместо `<HouseArt>` в `Objects.jsx`.

## Как устроено

- 3D-дом (`src/lib/house3d.js`) грузится лениво только на десктопе с WebGL; на мобильных, без WebGL и при `prefers-reduced-motion` — послойная SVG-анимация / статичная картинка.
- Квиз собирает ответы и открывает `wa.me/<номер>?text=…` с готовой заявкой.
- Шрифты Unbounded + Inter самохостятся (@fontsource), без запросов к Google.
- SEO: title/description под «строительство домов <город>», JSON-LD (GeneralContractor + FAQPage), sitemap.xml, robots.txt.
