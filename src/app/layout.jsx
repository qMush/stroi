import '@fontsource-variable/unbounded/wght.css';
import '@fontsource-variable/inter/wght.css';
import './globals.css';
import { SITE } from '@/lib/site';
import { FAQ } from '@/lib/faq';


const title = `Строительство домов ${SITE.cityIn} под ключ — ${SITE.name}`;
const description = `Строительство домов под ключ и ремонт ${SITE.cityIn}: проекты с ценой, фиксированная смета в договоре, гарантия 5 лет. Рассчитайте стоимость дома онлайн за 1 минуту.`;

export const metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  keywords: [`строительство домов ${SITE.city}`, `дома под ключ ${SITE.city}`, `строительство коттеджей ${SITE.city}`, `ремонт квартир ${SITE.city}`, 'проекты домов с ценой', 'строительная компания'],
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'ru_RU', url: '/', siteName: SITE.name, title, description },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: '#0F1F3D',
  width: 'device-width',
  initialScale: 1,
};

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'GeneralContractor',
    name: SITE.name,
    description,
    url: SITE.url,
    telephone: SITE.phoneHref,
    email: SITE.email,
    areaServed: SITE.city,
    priceRange: '₽₽',
    address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressLocality: SITE.city, addressCountry: 'RU' },
    geo: { '@type': 'GeoCoordinates', latitude: SITE.geo.lat, longitude: SITE.geo.lon },
    openingHours: 'Mo-Sa 09:00-19:00',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
];

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
