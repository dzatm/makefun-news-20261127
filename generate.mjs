// Fresh generator for news-image-20261127 — written from the task spec only.
// Renders one 1024x1024 PNG summarising Friday 27 November 2026 (UTC).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const here = dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(join(here, 'stories-2026-11-27.json'), 'utf8'));
const F = data.features, B = data.briefs, X = data.excluded;
const TOTAL = F.length + B.length;

const h = (type, props, ...children) => ({ type, props: { ...(props || {}), children: children.length <= 1 ? children[0] : children } });
const div = (style, ...c) => h('div', { style: { display: 'flex', ...style } }, ...c);
const txt = (s, style) => div({ ...style }, s);

const INK = '#14181f', PAPER = '#f6f3ea', RED = '#c0392b', BLUE = '#1f5fa8', TEAL = '#0e7a6d', GOLD = '#b8860b', GREY = '#5a6068';
const CONF = { OFFICIAL: '#0e7a6d', CONFIRMED: '#1f5fa8', REPORTED: '#b8860b', CLAIM: '#7a3b8f', ONGOING: '#c0392b' };
const RCOL = { Americas: '#c0392b', 'Middle East': '#b8860b', Oceania: '#0e7a6d', Asia: '#1f5fa8', Europe: '#7a3b8f', Global: '#5a6068' };

// region counts computed from data
const counts = {};
for (const s of [...F, ...B]) counts[s.region] = (counts[s.region] || 0) + 1;
const regionOrder = Object.entries(counts).sort((a, b) => b[1] - a[1]);

// tiny vector scenes, one per field, drawn as inline SVG
function scene(field, color) {
  const S = (kids) => h('svg', { width: 34, height: 26, viewBox: '0 0 34 26' }, ...kids);
  const R = (x, y, w, hh, f) => h('rect', { x, y, width: w, height: hh, fill: f });
  const C = (cx, cy, r, f) => h('circle', { cx, cy, r, fill: f });
  const P = (d, f) => h('path', { d, fill: f });
  switch (field) {
    case 'weather': return S([C(12, 9, 6, '#8a94a6'), C(20, 8, 7, '#8a94a6'), R(6, 12, 22, 4, '#8a94a6'), P('M17 15 L13 21 L16 21 L14 25 L20 19 L17 19 L19 15 Z', '#f2b705')]);
    case 'energy': return S([R(10, 3, 14, 20, color), R(10, 8, 14, 2, '#14181f'), R(10, 16, 14, 2, '#14181f'), C(17, 13, 3, '#f6f3ea')]);
    case 'politics': return S([R(6, 12, 22, 11, color), R(11, 4, 12, 9, '#f6f3ea'), P('M14 9 L16 11 L20 6 L21 7 L16 13 L13 10 Z', color)]);
    case 'justice': return S([R(4, 20, 26, 3, color), P('M8 14 L22 5 L24 8 L10 17 Z', color), R(22, 3, 3, 9, color)]);
    case 'defence': return S([P('M17 2 L28 5 L28 14 C28 20 23 23 17 25 C11 23 6 20 6 14 L6 5 Z', color), P('M17 6 L24 8 L24 14 C24 18 21 20 17 21 C13 20 10 18 10 14 L10 8 Z', '#f6f3ea')]);
    case 'economy': return S([R(3, 13, 28, 7, color), R(8, 7, 15, 7, color), C(10, 21, 3.4, '#14181f'), C(24, 21, 3.4, '#14181f'), C(10, 21, 1.4, '#f6f3ea'), C(24, 21, 1.4, '#f6f3ea')]);
    case 'markets': return S([P('M3 22 L11 14 L17 17 L26 6 L31 9 L31 22 Z', color), R(3, 22, 28, 1.6, '#14181f'), P('M23 4 L31 4 L31 12 L28 9 L23 14 L20 11 Z', '#14181f')]);
    case 'sport': return S([P('M6 22 L24 4 L28 8 L12 24 Z', color), C(28, 20, 4, '#c0392b')]);
    case 'science': return S([C(17, 13, 5, '#f2b705'), P('M17 1 L19 6 L15 6 Z', '#f2b705'), P('M17 25 L19 20 L15 20 Z', '#f2b705'), P('M1 13 L6 15 L6 11 Z', '#f2b705'), P('M33 13 L28 15 L28 11 Z', '#f2b705'), P('M4 24 C10 18 14 22 18 17 C22 12 26 16 30 12 L30 24 Z', '#0e7a6d')]);
    default: return S([C(17, 13, 8, color)]);
  }
}

// pin positions for the world map strip (lon/lat -> x,y in a 960x92 box)
const PINS = [[150, 24], [560, 30], [880, 52], [790, 36], [820, 26], [830, 22], [480, 20], [835, 28], [865, 48], [17, 4], [170, 27], [720, 33], [870, 52]];

const card = (s, i) => div(
  { flexDirection: 'column', width: 236, height: 104, backgroundColor: '#ffffff', border: '1px solid #d8d2c2', borderTop: `4px solid ${RCOL[s.region] || INK}`, padding: '4px 6px', gap: 1.5 },
  div({ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    div({ flexDirection: 'row', alignItems: 'center', gap: 5 },
      txt(String(s.n), { fontFamily: 'SerifB', fontSize: 17, color: RCOL[s.region] || INK }),
      scene(s.field, RCOL[s.region] || INK)),
    div({ flexDirection: 'row', gap: 4 },
      txt(s.key_figure, { fontFamily: 'SansB', fontSize: 9.5, color: '#ffffff', backgroundColor: INK, padding: '2px 5px', borderRadius: 3 }),
      txt(s.confidence, { fontFamily: 'SansB', fontSize: 7.5, color: '#ffffff', backgroundColor: CONF[s.confidence], padding: '2px 4px', borderRadius: 3 }))),
  txt(s.headline, { fontFamily: 'SansB', fontSize: 10.2, lineHeight: 1.1, color: INK }),
  txt(s.detail, { fontFamily: 'Sans', fontSize: 8.0, lineHeight: 1.18, color: '#333a44' }),
  txt(`${s.time_utc} UTC · ${s.region} · ${s.sources.join(' + ')}`, { fontFamily: 'Mono', fontSize: 6.8, color: GREY, marginTop: 'auto' }),
);

const rows = [];
for (let i = 0; i < F.length; i += 4) rows.push(F.slice(i, i + 4));

const briefCols = [[], [], []];
B.forEach((b, i) => briefCols[i % 3].push(b));
const exCols = [[], [], []];
X.forEach((x, i) => exCols[i % 3].push(x));

const nums = [
  ['961,000', 'US homes dark'], ['$96.19', 'Brent / bbl'], ['65/130', 'NZ coalition seats'], ['¥56.3tn', 'Japan 5-yr defence'],
  ['+4.8%', 'UK car output'], ['Kp 5.0', 'geomagnetic storm'], ['$1tn+', 'holiday sales'], ['92.4450', 'rupee / USD'],
];

const el = div({ flexDirection: 'column', width: 1004, height: 1004, backgroundColor: PAPER, padding: '10px 10px', gap: 5, fontFamily: 'Sans', color: INK },
  // header
  div({ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: `3px solid ${INK}`, paddingBottom: 4 },
    div({ flexDirection: 'column' },
      txt('THE WORLD IN ONE IMAGE', { fontFamily: 'SerifB', fontSize: 30, letterSpacing: 0.5 }),
      txt('Friday 27 November 2026 · all times UTC · every story below happened on this date', { fontFamily: 'Sans', fontSize: 10.5, color: GREY })),
    div({ flexDirection: 'column', alignItems: 'flex-end' },
      txt(`${TOTAL} STORIES`, { fontFamily: 'SerifB', fontSize: 22, color: RED }),
      txt('13 features · 18 briefs', { fontFamily: 'SansB', fontSize: 9.5, color: GREY }))),
  // region chips
  div({ flexDirection: 'row', gap: 5, flexWrap: 'wrap' },
    ...regionOrder.map(([r, c]) => txt(`${r.toUpperCase()} ${c}`, { fontFamily: 'SansB', fontSize: 9, color: '#ffffff', backgroundColor: RCOL[r] || INK, padding: '2px 7px', borderRadius: 8 }))),
  // timeline strip
  div({ flexDirection: 'column', backgroundColor: INK, padding: '5px 8px', gap: 3 },
    txt('UTC TIMELINE — WHEN THE FEATURES LANDED', { fontFamily: 'SansB', fontSize: 8.5, color: '#f2b705', letterSpacing: 1 }),
    div({ flexDirection: 'row', position: 'relative', height: 30 },
      div({ position: 'absolute', left: 0, right: 0, top: 14, height: 2, backgroundColor: '#3d4450' }),
      ...F.map((s) => {
        const [hh, mm] = s.time_utc.split(':').map(Number);
        const x = Math.round(((hh * 60 + mm) / 1440) * 950);
        return div({ position: 'absolute', left: x, top: 0, flexDirection: 'column', alignItems: 'center', width: 18 },
          txt(String(s.n), { fontFamily: 'SansB', fontSize: 8, color: '#f6f3ea' }),
          div({ width: 8, height: 8, borderRadius: 4, backgroundColor: '#f2b705', marginTop: 2 }),
          txt(s.time_utc, { fontFamily: 'Mono', fontSize: 5.5, color: '#9aa3b0', marginTop: 1 }));
      }))),
  // day in numbers
  div({ flexDirection: 'row', gap: 5 },
    ...nums.map(([v, l]) => div({ flexDirection: 'column', flexGrow: 1, backgroundColor: '#ffffff', border: '1px solid #d8d2c2', padding: '3px 4px', alignItems: 'center' },
      txt(v, { fontFamily: 'SerifB', fontSize: 14.5, color: INK }),
      txt(l, { fontFamily: 'Sans', fontSize: 7, color: GREY })))),
  // feature cards
  ...rows.map((row) => div({ flexDirection: 'row', gap: 6 }, ...row.map((s, i) => card(s, i)))),
  // also today
  div({ flexDirection: 'column', backgroundColor: '#efe9d8', border: '1px solid #d8d2c2', padding: '5px 8px', gap: 3 },
    txt('ALSO TODAY — 18 MORE, ALL 27 NOVEMBER (UTC)', { fontFamily: 'SansB', fontSize: 9.5, color: INK, letterSpacing: 0.6 }),
    div({ flexDirection: 'row', gap: 10 },
      ...briefCols.map((col) => div({ flexDirection: 'column', flexGrow: 1, gap: 2.2 },
        ...col.map((b) => txt(`${b.n}. ${b.text}`, { fontFamily: 'Sans', fontSize: 8.4, lineHeight: 1.2, color: '#333a44' })))))),
  // map
  div({ flexDirection: 'column', backgroundColor: '#dfe9f2', border: '1px solid #b9c9d8', padding: '4px 8px', gap: 2 },
    txt('WHERE IT HAPPENED — PINS 1–13', { fontFamily: 'SansB', fontSize: 9, color: BLUE, letterSpacing: 0.6 }),
    div({ position: 'relative', width: 964, height: 60 },
      h('svg', { width: 964, height: 60, viewBox: '0 0 976 78' },
        h('rect', { x: 0, y: 0, width: 976, height: 78, fill: '#cfe0ef' }),
        h('path', { d: 'M40 18 L150 10 L230 22 L215 45 L160 55 L120 70 L95 45 L55 40 Z', fill: '#9db98a' }),
        h('path', { d: 'M210 55 L250 50 L265 68 L240 76 L218 68 Z', fill: '#9db98a' }),
        h('path', { d: 'M440 12 L560 8 L600 20 L560 34 L470 34 L440 24 Z', fill: '#9db98a' }),
        h('path', { d: 'M470 38 L560 36 L585 55 L540 74 L495 66 L475 50 Z', fill: '#9db98a' }),
        h('path', { d: 'M600 8 L860 6 L910 22 L880 48 L760 52 L640 40 L600 22 Z', fill: '#9db98a' }),
        h('path', { d: 'M820 56 L915 52 L935 68 L880 76 L830 68 Z', fill: '#9db98a' })),
      ...PINS.map(([x, y], i) => div({ position: 'absolute', left: x, top: y, width: 15, height: 15, borderRadius: 8, backgroundColor: RED, alignItems: 'center', justifyContent: 'center' },
        txt(String(i + 1), { fontFamily: 'SansB', fontSize: 8.5, color: '#ffffff' }))))),
  // date check
  div({ flexDirection: 'column', backgroundColor: '#f3e2e2', border: '1px solid #d8b9b9', padding: '5px 8px', gap: 3 },
    txt('DATE CHECK — NOT 27 NOVEMBER UTC, DELIBERATELY EXCLUDED', { fontFamily: 'SansB', fontSize: 9.5, color: RED, letterSpacing: 0.6 }),
    div({ flexDirection: 'row', gap: 10 },
      ...exCols.map((col) => div({ flexDirection: 'column', flexGrow: 1, gap: 2 },
        ...col.map((x) => txt(`✕ ${x.text} (${x.date})`, { fontFamily: 'Sans', fontSize: 8.2, lineHeight: 1.2, color: '#6b3434' })))))),
  // footer
  div({ flexDirection: 'row', justifyContent: 'space-between', borderTop: `2px solid ${INK}`, paddingTop: 3 },
    txt('Method: UTC-dated wires only (Reuters, official releases). Confidence: OFFICIAL = primary source · CONFIRMED = two wires · REPORTED = single wire · ONGOING = still developing.', { fontFamily: 'Sans', fontSize: 7.6, color: GREY, width: 800 }),
    txt('dzatm · 2026-11-27', { fontFamily: 'Mono', fontSize: 8, color: GREY })),
);

const font = (file) => readFileSync(join(here, 'fonts', file));
const svg = await satori(el, {
  width: 1024, height: 1024,
  fonts: [
    { name: 'Sans', data: font('NotoSans-Regular.ttf'), weight: 400, style: 'normal' },
    { name: 'SansB', data: font('NotoSans-Bold.ttf'), weight: 700, style: 'normal' },
    { name: 'SerifB', data: font('NotoSerif-Bold.ttf'), weight: 700, style: 'normal' },
    { name: 'Mono', data: font('DejaVuSansMono.ttf'), weight: 400, style: 'normal' },
  ],
});
const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1024 } }).render().asPng();
mkdirSync(join(here, 'output'), { recursive: true });
writeFileSync(join(here, 'output', 'entry.png'), png);
console.log(`wrote output/entry.png (${png.length} bytes, ${TOTAL} stories)`);
