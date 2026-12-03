import { parseParts } from './animate-core.mjs';

export const commerceCategory = 'Data & commerce';

const dur = 2.4;
const ease = 'cubic-bezier(.65,0,.35,1)';
const frames = (parts, values, options) => ({ type: 'keyframes', parts, dur, ease, frames: values, ...options });
const one = (part) => [part];
const span = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);
const trace = (parts, options) => ({ type: 'draw', parts, dur, span: .78, retract: .91, ...options });
const focus = (groups, pace = 12) => groups.map((parts, i) => {
  const start = 10 + i * pace;
  return frames(parts, { '0%,100%': 'opacity:1', [`${start}%,${start + 8}%`]: 'opacity:.14', [`${start + 20}%`]: 'opacity:1' });
});
const change = (parts, peak, { origin, start = 10, hold = 39 } = {}) => frames(parts, {
  [`0%,${start}%,${hold + 23}%,100%`]: 'transform:none',
  [`${hold - 9}%,${hold}%`]: `transform:${peak}`,
}, { origin });
const shift = (parts, x, y, timing) => change(parts, `translate(${x}px,${y}px)`, timing);
const rock = (parts, origin, degrees) => frames(parts, {
  '0%,12%,80%,100%': 'transform:none',
  '36%,45%': `transform:rotate(${degrees}deg)`,
  '62%': `transform:rotate(${-Math.round(degrees / 4)}deg)`,
}, { origin });
const meter = (groups, baseline, axis = 'Y') => groups.map((parts, i) => change(parts, `scale${axis}(${[.63, .76, .64, .82][i % 4]})`, {
  origin: axis === 'Y' ? [0, baseline] : [baseline, 0],
  start: 8 + i * 7,
  hold: 33 + i * 9,
}));

// Each bridge starts on the edge of its left bar and tilts just enough to
// follow the right bar. The middle bar's two strokes travel as a unit.
const waterfallPoses = [
  ['0%,12%', [0, 0, 0]],
  ['33%', [-1.25, .6, -1.05]],
  ['53%', [.85, -1.2, .9]],
  ['73%,100%', [0, 0, 0]],
];
const waterfallFrames = (transform) => Object.fromEntries(waterfallPoses.map(([key, pose]) => [key, `transform:${transform(pose)}`]));
const waterfallBar = (parts, index) => frames(parts, waterfallFrames((ys) => `translateY(${ys[index]}px)`));
const waterfallBridge = (part, index, left, right) => frames([part], waterfallFrames((ys) => {
  const y = ys[index];
  const angle = Math.atan((ys[index + 1] - y) / (right - left)) * 180 / Math.PI;
  return `translateY(${y}px) skewY(${angle.toFixed(5)}deg)`;
}), { origin: [left, 0] });

const recipes = {
  'bank-note': focus([[2], [1], [3]]),
  'bar-chart-circle': meter([[1], [2], [3]], 15.75),
  'bar-chart-square': meter([[1], [2], [3]], 15.722),
  'bar-chart-square-down': [...meter([[1], [2]], 15.722), shift([3, 4], 0, 1)],
  'bar-chart-square-minus': [...meter([[1], [2]], 15.722), ...focus([[3]])],
  'bar-chart-square-plus': [...meter([[1], [2]], 15.722), trace(span(3, 6), { span: .65 })],
  'bar-chart-square-up': [...meter([[1], [2]], 15.722), shift([3, 4], 0, -1)],
  barcode: focus([[0], [1], [2], [3], [4]], 10),
  'bill-tag': [trace([2, 3])],
  'chart-area': [trace([1], { reverse: [1] })],
  'chart-area-stacked': [trace([1], { span: .69 }), ...focus([[2], [3]])],
  'chart-bar-horizontal': meter([[3], [2], [1]], 6.417, 'X'),
  'chart-bar-stacked': meter([[1, 2, 3], [4, 5, 6]], 17.5834),
  'chart-boxplot': [
    change([5, 6, 7], 'scaleX(.75)', { origin: [7.312, 12] }),
    change([8, 9, 10], 'scaleX(.73)', { origin: [16.688, 12], hold: 49 }),
    shift([0], 1, 0, { hold: 47 }),
  ],
  'chart-breakout-circle': [trace([1]), ...focus([[2]])],
  'chart-breakout-square': [trace([1]), ...focus([[2]])],
  'chart-bubble': [
    shift([1], 0, -1.25), shift([2], 0, .9, { start: 17, hold: 48 }),
    shift([3], 0, -1.1, { start: 27, hold: 57 }),
  ],
  'chart-candlestick': [
    shift(span(0, 3), 0, -.95), shift(span(4, 7), 0, 1.15, { start: 16, hold: 47 }),
    shift(span(8, 11), 0, -.95, { start: 23, hold: 58 }),
  ],
  'chart-combo': [trace([1], { span: .63 }), ...meter([[4], [3], [2]], 17.5832)],
  'chart-donut': [trace([1], { span: .93, retract: .98 })],
  'chart-funnel': focus([[2], [1], [0]]),
  'chart-gantt': [
    shift([2], 1.25, 0), shift([1], -1, 0, { start: 18, hold: 45 }),
    shift([0], 1.2, 0, { start: 27, hold: 55 }),
  ],
  'chart-gauge': [rock([1], [12, 17.504], -59)],
  'chart-heatmap': focus([[9, 4], [10, 7, 1], [11, 3, 5]]),
  'chart-histogram': [trace([0, 1, 5, 8], { span: .87, reverse: [5] })],
  'chart-line': [trace([1], { span: .91 })],
  'chart-line-multiple': [trace([1, 2], { span: .92 })],
  'chart-line-smooth': [trace([1], { span: .91 })],
  'chart-pie': [shift([1], -.75, .75)],
  'chart-radar': [trace([6, 7, 8, 9, 10], { span: .92 })],
  'chart-scatter': focus([[1, 6], [2, 3], [4, 5]]),
  'chart-sparkles': [trace([0, 1, 2]), ...focus([[3]])],
  'chart-sparkline': [trace([0], { span: .91 })],
  'chart-treemap': focus([[4, 6], [3, 8], [5, 7]]),
  'chart-venn': [shift([0], 0, -.7), shift([1], -.65, .35), shift([2], .65, .35)],
  'chart-waterfall': [
    waterfallBar([1], 0), waterfallBridge(2, 0, 9.20832, 12),
    waterfallBar([3, 4], 1), waterfallBridge(5, 1, 14.7916, 17.5833), waterfallBar([6], 2),
  ],
  coins: [trace([2]), ...focus([[1]])],
  'coins-hand': [shift([3], 0, 1.15), shift([4], 0, 1.05, { start: 21, hold: 51 })],
  'coins-stacked': focus([[0], [2], [3]]),
  'coins-swap': [trace([16, 17], { span: .92 }), ...focus([[1, 2, 3, 4, 5, 6, 7], [9, 10, 11, 12, 13, 14, 15]])],
  'credit-card': [trace([1]), ...focus([[2], [3]])],
  cryptocurrency: [trace([1, 3, 5], { span: .86 })],
  data: [trace([2, 5, 3, 6, 4, 7], { span: .9 })],
  database: [trace([0, 3], { span: .87 })],
  dataflow: [trace([3, 4, 5], { span: .83 }), ...focus([[0], [1, 2]])],
  'dataflow-vertical': [trace([3, 4, 5], { span: .83 }), ...focus([[0], [1, 2]])],
  'gauge-circle-low': [rock([2], [12, 15.8], 44)],
  'gauge-square': [rock([2], [12, 13.2], -55)],
  'gauge-window': [rock([3], [12, 17.2], -53)],
  'gift-bow': [rock([2], [12, 7.4], -9)],
  handshake: [trace([6, 5, 4], { span: .66 })],
  money: [trace([1], { span: .88 })],
  'money-square': [trace([1, 2], { span: .88 })],
  'piggy-bank': [rock([1], [4.527, 11.6], -13), ...focus([[3]])],
  'presentation-chart': [trace([5], { span: .94 })],
  receipt: [trace([1, 2, 3], { span: .91, retract: .98 })],
  'receipt-check': [trace([1], { span: .83, retract: .98 })],
  safe: [rock(span(2, 6), [12, 12], 70)],
  sale: [trace([3]), ...focus([[1], [2]])],
  'scan-barcode': focus([[4], [5], [6], [7]]),
  'shopping-bag': [trace([1], { span: .87 })],
  'shopping-basket': [trace([4, 5], { span: .73 }), ...focus([[1, 2, 3]])],
  table: [trace([2, 3, 4, 8, 9, 10], { span: .9 })],
  'table-off': [trace([6]), ...focus([[0, 1, 2, 3, 4, 5]])],
  tag: [rock([0, 1], [8.2, 7.3], 8)],
  venn: [shift([0], -.65, .45), shift([1], .65, .45), shift([2], 0, -.65)],
  wallet: [trace([3])],
  'wallet-money': [shift([1, 2], 0, -.75), trace([5])],
};

const signOrder = {
  bitcoin: [0, 7, 9, 10, 3, 4, 5, 1, 2, 6, 8, 11, 12],
  dollar: [0, 1, 4, 5, 2, 3, 6, 7],
  ethereum: [1, 2, 0, 3, 4, 5],
  euro: [0, 1, 2, 3, 4, 5, 6],
  franc: [0, 4, 5, 1, 2, 3],
  lira: [0, 1, 2, 3, 4, 5, 6],
  pound: [0, 1, 2, 3],
  ruble: [0, 4, 5, 1, 2, 3],
  rupee: [0, 1, 2, 3, 4, 5],
  won: [0, 1, 4, 7, 9, 11, 13, 15, 17, 2, 3, 5, 6, 8, 10, 12, 14, 16, 18],
  yen: [0, 1, 2, 3, 4, 5, 6, 7],
  yuan: [0, 1, 2, 3, 4, 5],
};

export function commerceMotion(name, svg) {
  const parts = parseParts(svg, { split: true });
  const currency = /^currency-([a-z]+)(-circle)?$/.exec(name);
  const sign = currency && signOrder[currency[1]];
  const motions = sign ? [trace(sign.map((index) => index + Number(Boolean(currency[2]))), { span: .94 })] : recipes[name];
  if (!motions?.length || motions.some(({ parts: indices, type }) => !indices.length
    || indices.some((index) => !parts[index] || (type === 'draw' && !/\bstroke=/.test(parts[index].attrs))))) {
    throw new Error(`Missing or invalid Data & commerce motion for ${name}`);
  }
  return { split: true, motions };
}
