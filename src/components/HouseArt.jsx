import { useId } from 'react';

// Параметрическая архитектурная иллюстрация дома (фасад).
// mode: 'blueprint' — чертёж, 'render' — готовый дом.
// hide: массив слоёв, которые нужно скрыть: survey, foundation, walls, roof, windows, extras
// Каждый слой помечен data-layer — их анимирует hero-фолбэк и секция этапов.

const G = 250; // линия земли

export const HOUSE_TYPES = {
  modern: {
    blocks: [
      { x: 70, w: 210, h: 132, roof: 'flat' },
      { x: 280, w: 130, h: 72, roof: 'flat', tone: 'alt' },
    ],
    glazing: 'panoramic',
    palette: { wall: '#ECEAE5', alt: '#3A3F47', roof: '#262A31', trim: '#262A31' },
  },
  barn: {
    blocks: [{ x: 120, w: 240, h: 92, roof: 'barn', rh: 96 }],
    glazing: 'tall',
    palette: { wall: '#2E3239', alt: '#2E3239', roof: '#1C1F24', trim: '#C98A4B' },
  },
  chalet: {
    blocks: [
      { x: 80, w: 220, h: 104, roof: 'gable', rh: 70 },
      { x: 300, w: 100, h: 62, roof: 'shed', rh: 18, tone: 'alt' },
    ],
    glazing: 'std',
    palette: { wall: '#C89A6A', alt: '#E8E3DA', roof: '#3A332D', trim: '#F4F1EA' },
  },
  classic: {
    blocks: [{ x: 95, w: 290, h: 124, roof: 'hip', rh: 56 }],
    glazing: 'std',
    palette: { wall: '#B5654A', alt: '#B5654A', roof: '#3C3F45', trim: '#F4F1EA' },
  },
  shed: {
    blocks: [
      { x: 70, w: 190, h: 120, roof: 'shed', rh: 34 },
      { x: 260, w: 150, h: 84, roof: 'shed', rh: 22, tone: 'alt' },
    ],
    glazing: 'panoramic',
    palette: { wall: '#DAD7CF', alt: '#8A6B4E', roof: '#2B2E33', trim: '#2B2E33' },
  },
  cube: {
    blocks: [
      { x: 110, w: 160, h: 136, roof: 'flat', tone: 'alt' },
      { x: 270, w: 120, h: 136, roof: 'flat' },
    ],
    glazing: 'tall',
    palette: { wall: '#F1F0EC', alt: '#5B5F66', roof: '#22262C', trim: '#22262C' },
  },
};

const SKIES = {
  day: ['#BFD4EA', '#EEF2F5'],
  sunset: ['#F4B98A', '#FBE7D6'],
  dusk: ['#1D2B4A', '#5D6E91'],
};

function roofShape(b, top) {
  const { x, w, rh = 0 } = b;
  switch (b.roof) {
    case 'gable':
      return `M${x - 12} ${top} L${x + w / 2} ${top - rh} L${x + w + 12} ${top} Z`;
    case 'barn':
      return `M${x - 4} ${top + 2} L${x + w / 2} ${top - rh} L${x + w + 4} ${top + 2} Z`;
    case 'hip':
      return `M${x - 14} ${top} L${x + w * 0.24} ${top - rh} L${x + w * 0.76} ${top - rh} L${x + w + 14} ${top} Z`;
    case 'shed':
      return `M${x - 10} ${top - rh} L${x + w + 10} ${top - 2} L${x + w + 10} ${top + 6} L${x - 10} ${top - rh + 8} Z`;
    default:
      return `M${x - 6} ${top - 9} H${x + w + 6} V${top} H${x - 6} Z`;
  }
}

// Стена: для односкатной кровли дорисовываем «клин» под скатом
function wallShape(b, top) {
  const { x, w, rh = 0 } = b;
  if (b.roof === 'shed') return `M${x} ${G} V${top - rh + 8} L${x + w} ${top + 2} V${G} Z`;
  return `M${x} ${G} V${top} H${x + w} V${G} Z`;
}

function windowsFor(b, glazing, bi) {
  const floors = b.h >= 110 ? 2 : 1;
  const fh = b.h / floors;
  const out = [];
  for (let f = 0; f < floors; f++) {
    const floorBottom = G - f * fh;
    if (glazing === 'panoramic') {
      const ww = b.w * (bi === 0 && f === 0 ? 0.5 : 0.72);
      const wh = fh * 0.64;
      const wx = b.x + (bi === 0 && f === 0 ? b.w * 0.42 : (b.w - ww) / 2);
      out.push({ x: wx, y: floorBottom - wh - fh * 0.14, w: ww, h: wh, split: Math.max(2, Math.round(ww / 40)) });
    } else {
      const n = Math.max(1, Math.floor(b.w / (glazing === 'tall' ? 48 : 58)));
      const ww = glazing === 'tall' ? 18 : 28;
      const wh = glazing === 'tall' ? fh * 0.74 : fh * 0.46;
      const step = b.w / n;
      for (let i = 0; i < n; i++) {
        out.push({ x: b.x + step * i + (step - ww) / 2, y: floorBottom - wh - fh * (glazing === 'tall' ? 0.1 : 0.24), w: ww, h: wh, split: glazing === 'tall' ? 1 : 2 });
      }
    }
  }
  // дверь на первом этаже первого блока
  if (bi === 0) {
    const fhh = b.h / (b.h >= 110 ? 2 : 1);
    const dh = Math.min(64, fhh * 0.74);
    const doorX = glazing === 'panoramic' ? b.x + b.w * 0.14 : b.x + b.w / 2 - 13;
    // убрать окна, которые пересекают дверь
    for (let i = out.length - 1; i >= 0; i--) {
      const o = out[i];
      if (o.y + o.h > G - fhh && o.x < doorX + 30 && o.x + o.w > doorX - 4) out.splice(i, 1);
    }
    out.push({ x: doorX, y: G - dh, w: 26, h: dh, door: true });
  }
  return out;
}

export default function HouseArt({ type = 'modern', mode = 'render', sky = 'day', hide = [], className = '', title, showDims = true, bare = false, fit = 'slice' }) {
  const id = useId().replace(/:/g, '');
  const t = HOUSE_TYPES[type] || HOUSE_TYPES.modern;
  const bp = mode === 'blueprint';
  const pal = t.palette;
  const dusk = sky === 'dusk';
  const minX = Math.min(...t.blocks.map((b) => b.x));
  const maxX = Math.max(...t.blocks.map((b) => b.x + b.w));
  const maxTop = Math.min(...t.blocks.map((b) => G - b.h - (b.rh || 9)));
  const vis = (layer) => (hide.includes(layer) ? 0 : 1);

  const stroke = bp ? '#CFDCF2' : 'none';
  const sw = bp ? 1 : 0;

  return (
    <svg viewBox="0 0 480 300" className={className} role="img" aria-label={title || 'Иллюстрация дома'} preserveAspectRatio={`xMidYMid ${fit}`}>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKIES[sky][0]} />
          <stop offset="1" stopColor={SKIES[sky][1]} />
        </linearGradient>
        <linearGradient id={`glass${id}`} x1="0" y1="0" x2="1" y2="1">
          {dusk ? (
            <>
              <stop offset="0" stopColor="#FFD48A" />
              <stop offset="1" stopColor="#F29A4A" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#9DB6D1" />
              <stop offset="0.55" stopColor="#5E7896" />
              <stop offset="1" stopColor="#2F4258" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`ground${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dusk ? '#2D3A2C' : '#8FA36E'} />
          <stop offset="1" stopColor={dusk ? '#1E271E' : '#6E8653'} />
        </linearGradient>
        <pattern id={`grid${id}`} width="12" height="12" patternUnits="userSpaceOnUse">
          <path d="M12 0H0V12" fill="none" stroke="rgba(159,179,212,.14)" strokeWidth="0.6" />
        </pattern>
        <radialGradient id={`glow${id}`}>
          <stop offset="0" stopColor="#FFC774" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFC774" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Фон */}
      {bare ? null : bp ? (
        <>
          <rect width="480" height="300" fill="#0F1F3D" />
          <rect width="480" height="300" fill={`url(#grid${id})`} />
        </>
      ) : (
        <>
          <rect width="480" height="300" fill={`url(#sky${id})`} />
          {sky === 'sunset' && <circle cx="395" cy="92" r="30" fill="#FFE2C0" opacity="0.9" />}
          {sky === 'day' && <circle cx="410" cy="60" r="18" fill="#FFFFFF" opacity="0.7" />}
          {dusk && [40, 90, 160, 330, 440, 260].map((x, i) => <circle key={x} cx={x} cy={24 + ((i * 37) % 70)} r="1" fill="#fff" opacity="0.7" />)}
          <path d={`M0 ${G - 30} Q120 ${G - 58} 240 ${G - 34} T480 ${G - 40} V${G} H0Z`} fill={dusk ? '#26314A' : '#B8C6B3'} opacity="0.7" />
        </>
      )}

      {/* Участок / земля */}
      <g data-layer="site">
        {bp ? (
          <path d={`M10 ${G} H470`} stroke="#CFDCF2" strokeWidth="1.2" />
        ) : (
          <>
            <rect y={G} width="480" height={300 - G} fill={`url(#ground${id})`} />
            <path d={`M${minX + 40} 300 L${minX + 58} ${G + 2} H${minX + 84} L${minX + 92} 300Z`} fill={dusk ? '#4b4b46' : '#D9D4C7'} opacity="0.9" />
          </>
        )}
      </g>

      {/* Разбивка участка — колышки */}
      <g data-layer="survey" opacity={vis('survey')}>
        <path d={`M${minX - 14} ${G + 8} H${maxX + 14}`} stroke="#F26B1D" strokeWidth="1" strokeDasharray="5 4" />
        {[minX - 14, (minX + maxX) / 2, maxX + 14].map((x) => (
          <g key={x}>
            <path d={`M${x} ${G + 10} V${G - 22}`} stroke={bp ? '#CFDCF2' : '#6B4E33'} strokeWidth="2" />
            <path d={`M${x} ${G - 22} l12 4 l-12 4 Z`} fill="#F26B1D" />
          </g>
        ))}
      </g>

      {/* Фундамент */}
      <g data-layer="foundation" opacity={vis('foundation')}>
        <rect x={minX - 6} y={G - 10} width={maxX - minX + 12} height="16" fill={bp ? 'none' : '#9A9892'} stroke={stroke} strokeWidth={sw} />
        {bp && <path d={`M${minX - 6} ${G + 6} l10 -16 M${minX + 20} ${G + 6} l10 -16 M${maxX - 20} ${G + 6} l10 -16`} stroke="#CFDCF2" strokeWidth="0.6" opacity="0.6" />}
      </g>

      {/* Стены */}
      <g data-layer="walls" opacity={vis('walls')}>
        {!bp && dusk && <ellipse cx={(minX + maxX) / 2} cy={G - 40} rx={(maxX - minX) * 0.7} ry="90" fill={`url(#glow${id})`} />}
        {t.blocks.map((b, i) => (
          <path key={i} d={wallShape(b, G - 10 - b.h + 10)} fill={bp ? 'none' : b.tone === 'alt' ? pal.alt : pal.wall} stroke={stroke} strokeWidth={sw} />
        ))}
        {/* фактура — вертикальная доска для барнхауса */}
        {!bp && type === 'barn' &&
          Array.from({ length: 24 }).map((_, i) => (
            <path key={i} d={`M${t.blocks[0].x + 10 * i} ${G} V${G - t.blocks[0].h}`} stroke="#3A3F47" strokeWidth="1" />
          ))}
        {!bp && type === 'classic' &&
          Array.from({ length: 12 }).map((_, i) => (
            <path key={i} d={`M${t.blocks[0].x} ${G - 10 - i * 10} H${t.blocks[0].x + t.blocks[0].w}`} stroke="#A15840" strokeWidth="0.6" />
          ))}
      </g>

      {/* Кровля */}
      <g data-layer="roof" opacity={vis('roof')}>
        {t.blocks.map((b, i) => (
          <path key={i} d={roofShape(b, G - b.h)} fill={bp ? 'none' : pal.roof} stroke={stroke} strokeWidth={sw} />
        ))}
        {!bp && type === 'barn' && (
          <path d={`M${t.blocks[0].x + t.blocks[0].w / 2 - 22} ${G - t.blocks[0].h - 4} L${t.blocks[0].x + t.blocks[0].w / 2} ${G - t.blocks[0].h - 40} L${t.blocks[0].x + t.blocks[0].w / 2 + 22} ${G - t.blocks[0].h - 4}Z`} fill={`url(#glass${id})`} />
        )}
      </g>

      {/* Окна и двери */}
      <g data-layer="windows" opacity={vis('windows')}>
        {t.blocks.flatMap((b, bi) =>
          windowsFor(b, t.glazing, bi).map((w, wi) => (
            <g key={`${bi}-${wi}`}>
              <rect x={w.x} y={w.y} width={w.w} height={w.h} fill={bp ? 'none' : w.door ? pal.trim : `url(#glass${id})`} stroke={bp ? '#CFDCF2' : pal.trim} strokeWidth={bp ? 0.8 : 1.5} />
              {!w.door &&
                Array.from({ length: (w.split || 1) - 1 }).map((_, k) => (
                  <path key={k} d={`M${w.x + (w.w / w.split) * (k + 1)} ${w.y} V${w.y + w.h}`} stroke={bp ? '#CFDCF2' : pal.trim} strokeWidth={bp ? 0.6 : 1.2} />
                ))}
              {bp && !w.door && <path d={`M${w.x} ${w.y} L${w.x + w.w} ${w.y + w.h}`} stroke="#CFDCF2" strokeWidth="0.4" opacity="0.5" />}
              {!bp && !w.door && !dusk && <path d={`M${w.x + w.w * 0.15} ${w.y + w.h} L${w.x + w.w * 0.55} ${w.y}`} stroke="#fff" strokeOpacity="0.22" strokeWidth={Math.max(2, w.w * 0.08)} />}
              {w.door && <circle cx={w.x + w.w - 6} cy={w.y + w.h * 0.55} r="1.6" fill={bp ? '#CFDCF2' : '#F26B1D'} />}
            </g>
          ))
        )}
      </g>

      {/* Благоустройство */}
      <g data-layer="extras" opacity={vis('extras')}>
        {!bp && (
          <>
            <g fill={dusk ? '#1E2A1F' : '#55704A'}>
              <ellipse cx="34" cy={G - 32} rx="22" ry="40" />
              <ellipse cx="452" cy={G - 26} rx="18" ry="34" />
              <ellipse cx="60" cy={G - 16} rx="14" ry="22" opacity="0.8" />
            </g>
            <path d={`M34 ${G} V${G - 10} M452 ${G} V${G - 8}`} stroke="#5A4634" strokeWidth="3" />
            {dusk && <circle cx={minX + 70} cy={G - 6} r="2" fill="#FFD48A" />}
          </>
        )}
        {bp && showDims && (
          <g fontFamily="ui-monospace, monospace" fontSize="8" fill="#9FB3D4" letterSpacing="1">
            <path d={`M${minX - 6} ${G + 22} H${maxX + 6} M${minX - 6} ${G + 18} v8 M${maxX + 6} ${G + 18} v8`} stroke="#F26B1D" strokeWidth="0.8" />
            <text x={(minX + maxX) / 2} y={G + 36} textAnchor="middle">{((maxX - minX + 12) * 40).toLocaleString('ru-RU')}</text>
            <path d={`M${maxX + 30} ${maxTop} V${G} M${maxX + 26} ${maxTop} h8 M${maxX + 26} ${G} h8`} stroke="#F26B1D" strokeWidth="0.8" />
            <text x={maxX + 44} y={(maxTop + G) / 2} textAnchor="middle" transform={`rotate(90 ${maxX + 44} ${(maxTop + G) / 2})`}>
              {((G - maxTop) * 40).toLocaleString('ru-RU')}
            </text>
            <rect x="330" y="14" width="136" height="30" fill="none" stroke="#CFDCF2" strokeWidth="0.6" />
            <text x="338" y="26">ФАСАД А–А</text>
            <text x="338" y="38" fill="#F26B1D">М 1:100</text>
          </g>
        )}
      </g>
    </svg>
  );
}
