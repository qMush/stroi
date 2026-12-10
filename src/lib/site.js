// Единая точка настройки. Замените значения на реальные перед публикацией.
export const SITE = {
  name: 'СтройДом',
  city: 'Усть-Каменогорск', // например: «Краснодар»
  cityIn: 'в Усть-Каменогорске', // предложный падеж: «в Краснодаре»
  url: 'https://stroydom.example', // боевой домен — нужен для canonical, sitemap и OG
  phone: '+7 (000) 000-00-00',
  phoneHref: '+70000000000',
  whatsapp: '70000000000', // номер для wa.me без «+»
  email: 'info@stroydom.example',
  address: 'Усть-Каменогорск, ул. Строителей, 1, офис 101',
  hours: 'Пн–Сб 9:00–19:00',
  // координаты офиса для карты (lat, lon)
  geo: { lat: 49.948, lon: 82.628 },
};

export const STATS = [
  { value: 14, suffix: '', label: 'лет на рынке', note: 'с 2012 года' },
  { value: 320, suffix: '+', label: 'объектов сдано', note: 'дома и ремонты' },
  { value: 48500, suffix: '', label: 'м² построено', note: 'жилой площади' },
  { value: 5, suffix: ' лет', label: 'гарантия', note: 'по договору' },
];
