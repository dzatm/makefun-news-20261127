// news-image-20261127 v2 — hero-layout revision, authored 2026-11-28.
// Renders Friday 27 November 2026 (UTC) as one 1024x1024 PNG.
// v2 changes vs v1: giant date band (>=64px), hero pin map (~976x150,
// 24px pins) directly under the date, compact two-column DATE CHECK.
// Story data is read unchanged from stories-2026-11-27.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const HERE = dirname(fileURLToPath(import.meta.url));
const DAY = JSON.parse(readFileSync(join(HERE, 'stories-2026-11-27.json'), 'utf8'));
const FEAT = DAY.features;
const BRIEF = DAY.briefs;
const EXCL = DAY.excluded;
const N_STORIES = FEAT.length + BRIEF.length;

// ---- tiny element builders -------------------------------------------------
function node(tag, style, kids) {
  return { type: tag, props: { style, children: kids.length === 1 ? kids[0] : kids } };
}
const col = (style, ...kids) => node('div', { display: 'flex', flexDirection: 'column', ...style }, kids);
const row = (style, ...kids) => node('div', { display: 'flex', flexDirection: 'row', ...style }, kids);
const text = (s, style) => node('div', { display: 'flex', ...style }, [s]);
const svgEl = (tag, attrs, kids = []) => ({ type: tag, props: { ...attrs, children: kids } });

// ---- palette ---------------------------------------------------------------
const C = {
  ink: '#161a21', paper: '#f7f4ec', card: '#ffffff', line: '#d9d3c4',
  red: '#bf3527', blue: '#1d5da6', teal: '#0d7668', gold: '#a87a0a',
  grey: '#5b6169', body: '#333a44', sky: '#dcebf7', sea: '#c9def2', land: '#9db98a',
  amber: '#f2b705', dark: '#161a21',
};
const CONF_BG = { OFFICIAL: C.teal, CONFIRMED: C.blue, REPORTED: C.gold, CLAIM: '#7a3b8f', ONGOING: C.red };
const REG_BG = { Americas: C.red, 'Middle East': C.gold, Oceania: C.teal, Asia: C.blue, Europe: '#7a3b8f', Global: C.grey };

// ---- field glyphs (30x22 box), drawn fresh for v2 --------------------------
const GLYPH = {
  weather: (c) => [svgEl('circle', { cx: 11, cy: 8, r: 5.5, fill: '#8a94a6' }), svgEl('circle', { cx: 19, cy: 7, r: 6.5, fill: '#8a94a6' }), svgEl('rect', { x: 5, y: 11, width: 20, height: 3.5, fill: '#8a94a6' }), svgEl('path', { d: 'M15 14 L11.5 19.5 L14.5 19.5 L12.5 22 L18 17 L15.5 17 L17 14 Z', fill: C.amber })],
  energy: (c) => [svgEl('rect', { x: 9, y: 2, width: 12, height: 18, fill: c }), svgEl('rect', { x: 9, y: 7, width: 12, height: 1.8, fill: C.ink }), svgEl('rect', { x: 9, y: 14, width: 12, height: 1.8, fill: C.ink }), svgEl('circle', { cx: 15, cy: 11, r: 2.6, fill: C.paper })],
  politics: (c) => [svgEl('rect', { x: 5, y: 11, width: 20, height: 9, fill: c }), svgEl('rect', { x: 10, y: 3, width: 10, height: 8, fill: C.paper }), svgEl('path', { d: 'M12 8 L14 10 L18 5.5 L19 6.5 L14 11.5 L11 9 Z', fill: c })],
  justice: (c) => [svgEl('rect', { x: 3, y: 18, width: 24, height: 2.6, fill: c }), svgEl('path', { d: 'M7 12.5 L20 4.5 L22 7 L9 15 Z', fill: c }), svgEl('rect', { x: 20, y: 2.5, width: 2.6, height: 8, fill: c })],
  defence: (c) => [svgEl('path', { d: 'M15 1.5 L25 4 L25 12.5 C25 18 20.5 20.5 15 22 C9.5 20.5 5 18 5 12.5 L5 4 Z', fill: c }), svgEl('path', { d: 'M15 5 L21.5 6.8 L21.5 12.5 C21.5 16 18.8 18 15 19 C11.2 18 8.5 16 8.5 12.5 L8.5 6.8 Z', fill: C.paper })],
  economy: (c) => [svgEl('rect', { x: 2, y: 11.5, width: 26, height: 6.5, fill: c }), svgEl('rect', { x: 7, y: 5.5, width: 13, height: 6, fill: c }), svgEl('circle', { cx: 9, cy: 19, r: 3, fill: C.ink }), svgEl('circle', { cx: 21, cy: 19, r: 3, fill: C.ink }), svgEl('circle', { cx: 9, cy: 19, r: 1.2, fill: C.paper }), svgEl('circle', { cx: 21, cy: 19, r: 1.2, fill: C.paper })],
  markets: (c) => [svgEl('path', { d: 'M2.5 20 L10 12.5 L15.5 15 L24 5 L28 7.5 L28 20 Z', fill: c }), svgEl('rect', { x: 2.5, y: 20, width: 25.5, height: 1.4, fill: C.ink }), svgEl('path', { d: 'M21 3 L28 3 L28 10 L25.5 7.5 L21 12 L18.5 9.5 Z', fill: C.ink })],
  sport: (c) => [svgEl('path', { d: 'M5 20 L22 3 L26 7 L10.5 21.5 Z', fill: c }), svgEl('circle', { cx: 25.5, cy: 18, r: 3.6, fill: C.red })],
  science: (c) => [svgEl('circle', { cx: 15, cy: 11, r: 4.4, fill: C.amber }), svgEl('path', { d: 'M15 0.5 L16.8 5 L13.2 5 Z', fill: C.amber }), svgEl('path', { d: 'M15 21.5 L16.8 17 L13.2 17 Z', fill: C.amber }), svgEl('path', { d: 'M0.5 11 L5 12.8 L5 9.2 Z', fill: C.amber }), svgEl('path', { d: 'M29.5 11 L25 12.8 L25 9.2 Z', fill: C.amber }), svgEl('path', { d: 'M3.5 21 C9 15.5 12.5 19 16 14.5 C19.5 10 23 13.5 26.5 10 L26.5 21 Z', fill: C.teal })],
};
function glyph(field, color) {
  const draw = GLYPH[field] || ((c) => [svgEl('circle', { cx: 15, cy: 11, r: 7, fill: c })]);
  return svgEl('svg', { width: 30, height: 22, viewBox: '0 0 30 22' }, draw(color));
}

// ---- derived data ----------------------------------------------------------
const regionTally = {};
for (const s of [...FEAT, ...BRIEF]) regionTally[s.region] = (regionTally[s.region] || 0) + 1;
const regionRank = Object.entries(regionTally).sort((a, b) => b[1] - a[1]);

// pin spots for the 13 features in a 976x150 map box (lon/lat by story place)
const PIN_AT = {
  1: [262, 34],   // US Thanksgiving storm
  2: [638, 48],   // Strait of Hormuz
  3: [944, 118],  // New Zealand election
  4: [826, 72],   // Philippines (Duterte case)
  5: [806, 46],   // Taiwan
  6: [850, 28],   // Japan defence plan
  7: [478, 18],   // United Kingdom car output
  8: [878, 46],   // Tokyo markets (Nikkei)
  9: [936, 86],   // New Zealand cricket
  10: [392, 8],   // geomagnetic storm (global, high latitude)
  11: [226, 36],  // US Black Friday
  12: [698, 54],  // India (rupee)
  13: [848, 100], // Australia cricket
};

// day-in-numbers: eight figures pulled from the features themselves
const FIG_LABEL = { 1: 'US homes dark', 2: 'Brent / bbl', 3: 'NZ coalition seats', 6: 'Japan 5-yr defence', 7: 'UK car output', 10: 'geomagnetic storm', 11: 'holiday sales', 12: 'rupee / USD' };
const FIGURES = [1, 2, 3, 6, 7, 10, 11, 12].map((n) => {
  const f = FEAT.find((s) => s.n === n);
  return [f.key_figure, FIG_LABEL[n]];
});

// ---- sections --------------------------------------------------------------
function dateBand() {
  return col({ borderBottom: `4px solid ${C.ink}`, paddingBottom: 5, gap: 3 },
    text('FRIDAY 27 NOVEMBER 2026', { fontFamily: 'SerifB', fontSize: 66, letterSpacing: 0.5, color: C.ink }),
    row({ justifyContent: 'space-between', alignItems: 'center' },
      text(`THE WORLD IN ONE IMAGE · ${N_STORIES} STORIES (13 FEATURES + 18 BRIEFS) · ALL TIMES UTC`, { fontFamily: 'SansB', fontSize: 11.5, letterSpacing: 0.4, color: C.ink }),
      row({ gap: 4 }, ...regionRank.map(([r, c]) =>
        text(`${r.toUpperCase()} ${c}`, { fontFamily: 'SansB', fontSize: 9.5, color: '#ffffff', backgroundColor: REG_BG[r] || C.ink, padding: '2px 7px', borderRadius: 8 })))));
}

function mapSection() {
  const W = 968, H = 150;
  const land = (d) => svgEl('path', { d, fill: C.land });
  const world = svgEl('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` }, [
    svgEl('rect', { x: 0, y: 0, width: W, height: H, fill: C.sea }),
    land('M38 34 L150 18 L236 42 L222 84 L168 102 L128 132 L102 84 L52 74 Z'),          // North America
    land('M214 104 L258 96 L276 128 L248 146 L224 128 Z'),                                // South America
    land('M436 22 L562 14 L606 38 L566 64 L468 64 L436 44 Z'),                            // Europe
    land('M466 72 L566 68 L592 104 L544 142 L492 126 L472 94 Z'),                         // Africa
    land('M602 14 L866 10 L916 40 L886 90 L762 98 L642 74 L602 40 Z'),                    // Asia
    land('M818 104 L918 98 L940 128 L884 144 L828 128 Z'),                                // Oceania
  ]);
  const pins = FEAT.map((s) => {
    const [x, y] = PIN_AT[s.n];
    return node('div', {
      display: 'flex', position: 'absolute', left: x, top: y, width: 24, height: 24,
      borderRadius: 12, backgroundColor: C.red, border: '2px solid #ffffff',
      alignItems: 'center', justifyContent: 'center',
    }, [text(String(s.n), { fontFamily: 'SansB', fontSize: 12, color: '#ffffff' })]);
  });
  const caption = node('div', {
    display: 'flex', position: 'absolute', left: 6, top: 6, backgroundColor: C.paper,
    border: `1px solid ${C.blue}`, padding: '2px 7px',
  }, [text('WHERE IT HAPPENED — FEATURES 1–13 PINNED', { fontFamily: 'SansB', fontSize: 11, color: C.blue, letterSpacing: 0.6 })]);
  return col({ backgroundColor: C.sky, border: '1px solid #b9c9d8', padding: '6px 8px' },
    node('div', { display: 'flex', position: 'relative', width: W, height: H }, [world, caption, ...pins]));
}

function timeline() {
  const W = 968;
  const byTime = [...FEAT].sort((a, b) => a.time_utc.localeCompare(b.time_utc));
  let lastX = -21;
  const marks = byTime.map((s, i) => {
    const [hh, mm] = s.time_utc.split(':').map(Number);
    // exact position, nudged right when two features land minutes apart
    const x = Math.max(Math.round(((hh * 60 + mm) / 1440) * (W - 20)), lastX + 21);
    lastX = x;
    const num = text(String(s.n), { fontFamily: 'SansB', fontSize: 9, color: C.paper });
    const dot = node('div', { display: 'flex', width: 9, height: 9, borderRadius: 5, backgroundColor: C.amber, marginTop: 2, marginBottom: 2 }, []);
    const when = text(s.time_utc, { fontFamily: 'Mono', fontSize: 6, color: '#9aa3b0' });
    // alternate label above/below the dot so close times stay readable
    const kids = i % 2 === 0 ? [num, dot, when] : [when, dot, num];
    return col({ position: 'absolute', left: x, top: 0, alignItems: 'center', width: 20 }, ...kids);
  });
  return col({ backgroundColor: C.dark, padding: '5px 8px', gap: 3 },
    text('UTC TIMELINE — WHEN THE FEATURES LANDED', { fontFamily: 'SansB', fontSize: 9, color: C.amber, letterSpacing: 1 }),
    node('div', { display: 'flex', position: 'relative', height: 32 }, [
      node('div', { display: 'flex', position: 'absolute', left: 0, right: 0, top: 15, height: 2, backgroundColor: '#3d4450' }, []),
      ...marks,
    ]));
}

function numbersRow() {
  return row({ gap: 5 }, ...FIGURES.map(([v, l]) =>
    col({ flexGrow: 1, backgroundColor: C.card, border: `1px solid ${C.line}`, padding: '3px 4px', alignItems: 'center' },
      text(v, { fontFamily: 'SerifB', fontSize: 15, color: C.ink }),
      text(l, { fontFamily: 'Sans', fontSize: 7.5, color: C.grey }))));
}

function featureCard(s) {
  const rc = REG_BG[s.region] || C.ink;
  return col({
    width: 241, height: 88, backgroundColor: C.card, border: `1px solid ${C.line}`,
    borderTop: `4px solid ${rc}`, padding: '4px 6px', gap: 1.5,
  },
    row({ justifyContent: 'space-between', alignItems: 'center' },
      row({ alignItems: 'center', gap: 5 },
        text(String(s.n), { fontFamily: 'SerifB', fontSize: 16, color: rc }),
        glyph(s.field, rc)),
      row({ gap: 4 },
        text(s.key_figure, { fontFamily: 'SansB', fontSize: 9.5, color: '#ffffff', backgroundColor: C.ink, padding: '2px 5px', borderRadius: 3 }),
        text(s.confidence, { fontFamily: 'SansB', fontSize: 7.5, color: '#ffffff', backgroundColor: CONF_BG[s.confidence], padding: '2px 4px', borderRadius: 3 }))),
    text(s.headline, { fontFamily: 'SansB', fontSize: 9.8, lineHeight: 1.12, color: C.ink }),
    text(s.detail, { fontFamily: 'Sans', fontSize: 7.4, lineHeight: 1.14, color: C.body }),
    text(`${s.time_utc} UTC · ${s.region} · ${s.sources.join(' + ')}`, { fontFamily: 'Mono', fontSize: 6.6, color: C.grey, marginTop: 'auto' }));
}

function cardGrid() {
  const lines = [];
  for (let i = 0; i < FEAT.length; i += 4) lines.push(FEAT.slice(i, i + 4));
  return col({ gap: 5 }, ...lines.map((ln) => row({ gap: 6 }, ...ln.map(featureCard))));
}

function briefsSection() {
  const cols = [[], [], []];
  BRIEF.forEach((b, i) => cols[i % 3].push(b));
  return col({ backgroundColor: '#efe9d8', border: `1px solid ${C.line}`, padding: '5px 8px', gap: 3 },
    text('ALSO TODAY — 18 MORE, ALL 27 NOVEMBER (UTC)', { fontFamily: 'SansB', fontSize: 10, color: C.ink, letterSpacing: 0.6 }),
    row({ gap: 10 }, ...cols.map((c) => col({ flexGrow: 1, gap: 1.8 },
      ...c.map((b) => text(`${b.n}. ${b.text}`, { fontFamily: 'Sans', fontSize: 7.9, lineHeight: 1.15, color: C.body }))))));
}

function dateCheck() {
  const cols = [[], [], []];
  EXCL.forEach((x, i) => cols[i % 3].push(x));
  return col({ backgroundColor: '#f3e2e2', border: '1px solid #d8b9b9', padding: '5px 8px', gap: 3 },
    text('DATE CHECK — NOT 27 NOVEMBER UTC, DELIBERATELY EXCLUDED', { fontFamily: 'SansB', fontSize: 10, color: C.red, letterSpacing: 0.6 }),
    row({ gap: 10 }, ...cols.map((c) => col({ flexGrow: 1, gap: 1.6 },
      ...c.map((x) => text(`✕ ${x.text} (${x.date})`, { fontFamily: 'Sans', fontSize: 7.8, lineHeight: 1.12, color: '#6b3434' }))))));
}

function footer() {
  return row({ justifyContent: 'space-between', borderTop: `2px solid ${C.ink}`, paddingTop: 3 },
    text('Method: UTC-dated wires only (Reuters, official releases). Confidence: OFFICIAL = primary source · CONFIRMED = two wires · REPORTED = single wire · ONGOING = still developing.', { fontFamily: 'Sans', fontSize: 7.6, color: C.grey, width: 820 }),
    text('dzatm · 2026-11-27', { fontFamily: 'Mono', fontSize: 8, color: C.grey }));
}

// ---- compose + render --------------------------------------------------------
const page = col({
  width: 1004, height: 1004, backgroundColor: C.paper, padding: '10px 10px',
  gap: 4, fontFamily: 'Sans', color: C.ink,
},
  dateBand(),
  mapSection(),
  timeline(),
  numbersRow(),
  cardGrid(),
  briefsSection(),
  dateCheck(),
  footer(),
);

const loadFont = (file) => readFileSync(join(HERE, 'fonts', file));
const svg = await satori(page, {
  width: 1024, height: 1024,
  fonts: [
    { name: 'Sans', data: loadFont('NotoSans-Regular.ttf'), weight: 400, style: 'normal' },
    { name: 'SansB', data: loadFont('NotoSans-Bold.ttf'), weight: 700, style: 'normal' },
    { name: 'SerifB', data: loadFont('NotoSerif-Bold.ttf'), weight: 700, style: 'normal' },
    { name: 'Mono', data: loadFont('DejaVuSansMono.ttf'), weight: 400, style: 'normal' },
  ],
});
const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1024 } }).render().asPng();
mkdirSync(join(HERE, 'output'), { recursive: true });
writeFileSync(join(HERE, 'output', 'entry.png'), png);
console.log(`wrote output/entry.png (${png.length} bytes, ${N_STORIES} stories)`);
