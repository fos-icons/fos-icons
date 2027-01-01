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
const horizontalMeter = (groups, baseline) => groups.map((parts, i) => change(parts, `scaleX(${[.63, .76, .64, .82][i % 4]})`, {
  origin: [baseline, 0],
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

const ink = (offset, opacity = 1) => `stroke-dasharray:1 2;stroke-dashoffset:${offset};opacity:${opacity}`;
const tucked = 'transform:translateY(-1.9px)';
const down = 'transform:none';
const paperFeed = { '0%,27%,100%': down, '42%': tucked, '57%': down };
const printLine = (part, start, end) => frames([part], {
  '0%,12%': `${down};${ink(0)}`,
  '27%': `${down};${ink(1, 0)}`,
  '42%': `${tucked};${ink(1, 0)}`,
  [`57%,${start - 1}%`]: `${down};${ink(1, 0)}`,
  [`${start}%`]: `${down};${ink(1)}`,
  [`${end}%,100%`]: `${down};${ink(0)}`,
});

function writeStroke(parts, start, end, { reverse = false, extra } = {}) {
  const hidden = reverse ? -1 : 1;
  return frames(parts, {
    '0%,8%': ink(0),
    [`19%,${start - 1}%`]: ink(hidden, 0),
    [`${start}%`]: ink(hidden),
    ...extra,
    [`${end}%,100%`]: ink(0),
  }, { ease: 'linear' });
}

const recipes = {
  // Fluent batch (2026-12-10)
  ballot: [trace([3])],
  'ballot-off': [trace([3]), ...focus([[4]])],
  'ballot-x': [trace([3, 4])],
  'bow-tie': [rock([0, 1, 2, 3], [12, 10], 6)],
  boxes: focus([[0, 3], [1, 4], [2, 5]]),
  'chart-sunburst': [trace([1, 2, 3])],
  'decimal-decrease': [shift([1, 2], -1, 0)],
  'decimal-increase': [shift([2, 3], 1, 0)],
  dress: [rock([0, 1], [12, 3.6], 4)],
  function: [trace([0, 1]), ...focus([[2, 3]])],
  'gift-card': [rock([3, 4], [8.5, 12.5], 8)],
  hanger: [rock([0, 1], [12, 5], 6)],
  'hanger-shirt': [rock([0, 1, 2], [11, 4.5], 5)],
  'letters-vip': [trace([1, 2, 3, 4, 5])],
  'plus-minus': focus([[0, 1], [2]]),
  'plus-minus-circle': focus([[1, 2], [4], [3]]),
  sandal: [rock([0, 1], [12, 20], 4)],
  'service-bell': [shift([2, 3], 0, 1)],
  shirt: [rock([0, 1], [12, 5.3], 3)],
  shoe: [rock([0, 1, 2, 3], [3.6, 16], -5)],
  'shoe-high-heel': [rock([0, 1], [4, 17], -5)],
  'table-bottom-row': focus([[1], [2, 3]]),
  'table-cell-select': focus([[5, 6, 7]]),
  'table-cells-merge': focus([span(7, 10)]),
  'table-cells-split': focus([span(7, 11)]),
  'table-freeze-column': focus([[4]]),
  'table-freeze-row': focus([[4]]),
  'table-insert-column': [trace([5, 6])],
  'table-insert-row': [trace([5, 6])],
  'table-move': [shift(span(5, 10), 1, 1)],
  'table-resize': [shift(span(5, 7), 1, 1)],
  'table-simple': [trace([1, 2])],
  'table-stack': focus([[0], span(1, 5)]),
  'table-switch': [trace(span(5, 8))],
  trousers: [rock([0, 1, 2], [12, 3.6], 3)],

  'binary-tree': [...focus([[0], [1, 2], [3, 4]]), trace([5, 6, 7, 8], { span: .7 })],
  'binary-tree-2': [...focus([[0], [1, 2], [3]]), trace([4, 5, 6], { span: .7 })],
  'currency-cent': [trace([0])],
  'currency-cent-circle': [trace([1])],
  'bank-note': focus([[2], [1], [3]]),
  'bar-chart-circle': [trace([1, 2, 3])],
  'bar-chart-square': [trace([1, 2, 3])],
  'bar-chart-square-down': [trace([1, 2], { span: .54 }), shift([3, 4], 0, 1)],
  'bar-chart-square-minus': [trace([1, 2], { span: .54 }), ...focus([[3]])],
  'bar-chart-square-plus': [trace([1, 2], { span: .54 }), trace(span(3, 6), { span: .65 })],
  'bar-chart-square-up': [trace([1, 2], { span: .54 }), shift([3, 4], 0, -1)],
  barcode: focus([[0], [1], [2], [3], [4]], 10),
  'bill-tag': [frames([1], paperFeed), printLine(2, 59, 70), printLine(3, 73, 84)],
  'chart-area': [trace([1], { reverse: [1] })],
  'chart-area-stacked': [trace([1], { span: .69 }), ...focus([[2], [3]])],
  'chart-bar-horizontal': horizontalMeter([[3], [2], [1]], 6.417),
  'chart-bar-stacked': focus([[1, 2, 3], [4, 5, 6]], 17),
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
  'chart-combo': [trace([1], { span: .63 }), ...focus([[4], [3], [2]])],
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
  'coins-stacks': focus([[0], [2], [3], [4], [6]], 10),
  'coins-swap': [trace([16, 17], { span: .92 }), ...focus([[1, 2, 3, 4, 5, 6, 7], [9, 10, 11, 12, 13, 14, 15]])],
  'credit-card': [trace([1]), ...focus([[2], [3]])],
  'credit-cards': [trace([2]), ...focus([[3]])],
  data: [trace([2, 5, 3, 6, 4, 7], { span: .9 })],
  database: [trace([0, 3], { span: .87 })],
  dataflow: [trace([3, 4, 5], { span: .83 }), ...focus([[0], [1, 2]])],
  'dataflow-vertical': [trace([3, 4, 5], { span: .83 }), ...focus([[0], [1, 2]])],
  'gauge-circle-low': [rock([2], [12, 15.8], 44)],
  'gauge-square': [rock([2], [12, 13.2], -55)],
  'gauge-window': [rock([3], [12, 17.2], -53)],
  'gift-bow': [rock([2], [12, 7.4], -9)],
  invoice: [trace([1, 2, 3, 4, 5, 6], { span: .91, retract: .98 })],
  handshake: [trace([6, 5, 4], { span: .66 })],
  money: [trace([1], { span: .88 })],
  'money-square': [trace([1, 2], { span: .88 })],
  'percent-up-right': [trace([0, 1]), ...focus([[2], [3]])],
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
  tag: [rock([0, 1], [8.2, 7.3], 8)],
  'tag-dollar': [rock([0, 1, 2, 3], [8.2, 7.3], 8)],
  'tag-percent': [rock([0, 1, 2, 3, 4], [8.2, 7.3], 8)],
  'badge-cent': [trace(span(1, 2), { span: .83, retract: .98 })],
  'badge-dollar': [trace(span(1, 8), { span: .83, retract: .98 })],
  'badge-euro': [trace(span(1, 7), { span: .83, retract: .98 })],
  'badge-franc': [trace(span(1, 6), { span: .83, retract: .98 })],
  'badge-lira': [trace(span(1, 7), { span: .83, retract: .98 })],
  'badge-pound': [trace(span(1, 4), { span: .83, retract: .98 })],
  'badge-ruble': [trace(span(1, 6), { span: .83, retract: .98 })],
  'badge-rupee': [trace(span(1, 6), { span: .83, retract: .98 })],
  'badge-yen': [trace(span(1, 8), { span: .83, retract: .98 })],
  'badge-percent': [trace([1]), ...focus([[2], [3]])],
  'paper-bag': [rock([0, 1], [13, 21], 5)],
  // Lucide gap batch 5: notes and receipts write their mark; currencies trace the glyph; graphs light node by node.
  banknote: focus([[1], [2, 3]]),
  'banknote-arrow-down': [shift([4, 5], 0, 1.1)],
  'banknote-arrow-up': [shift([4, 5], 0, -1.1)],
  'banknote-check': [trace([5])],
  'banknote-x': [trace([5, 6])],
  'belarusian-ruble': [trace([0, 1])],
  'boxes-linked': [trace([10, 11])],
  'chart-bell-curve': [trace([1])],
  'chart-column-decreasing': focus([[1], [2], [3]]),
  'chart-network': focus([[2], [3], [4], [5]]),
  'chart-no-axes-column-decreasing': focus([[0], [1], [2]]),
  'chart-no-axes-combined': [trace([4])],
  'chart-quadrant': focus([[2], [3], [5], [4]]),
  'credit-card-reader': focus([span(2, 4), span(5, 7), span(8, 10)]),
  currency: [rock([0, 1, 2, 3, 4], [12, 12], 12)],
  'currency-circle': [rock(span(1, 5), [12, 12], 12)],
  'currency-dram': [trace([0, 1, 2])],
  'currency-dram-circle': [trace([1, 2, 3])],
  'currency-lari': [trace([0, 1, 2, 3])],
  'currency-lari-circle': [trace([1, 2, 3, 4])],
  'currency-manat': [trace([0, 1])],
  'currency-manat-circle': [trace([1, 2])],
  'currency-naira': [trace([0, 1, 2])],
  'currency-naira-circle': [trace([1, 2, 3])],
  'currency-peso': [trace([0, 1, 2])],
  'currency-peso-circle': [trace([1, 2, 3])],
  'currency-taka': [trace([0, 1])],
  'currency-taka-circle': [trace([1, 2])],
  'currency-tenge': [trace([0, 1, 2])],
  'currency-tenge-circle': [trace([1, 2, 3])],
  'diagram-flow-vertical': [trace([3, 4, 5])],
  'diagram-sankey': [trace([0, 1])],
  'emirati-dirham': [trace([0, 1, 2])],
  'graph-path': [trace([0])],
  jacket: [shift([1], 0, .6)],
  'nepali-rupee': [trace([0, 1, 2])],
  'receipt-cent': [trace([1, 2], { span: .83, retract: .98 })],
  'receipt-dollar': [trace(span(1, 8), { span: .83, retract: .98 })],
  'receipt-euro': [trace(span(1, 7), { span: .83, retract: .98 })],
  'receipt-franc': [trace(span(1, 6), { span: .83, retract: .98 })],
  'receipt-lira': [trace(span(1, 7), { span: .83, retract: .98 })],
  'receipt-pound': [trace(span(1, 4), { span: .83, retract: .98 })],
  'receipt-ruble': [trace(span(1, 6), { span: .83, retract: .98 })],
  'receipt-rupee': [trace(span(1, 6), { span: .83, retract: .98 })],
  'receipt-yen': [trace(span(1, 8), { span: .83, retract: .98 })],
  'saudi-riyal': [trace([0, 1, 2, 3])],
  'table-columns-split': focus([span(7, 10)]),
  'table-config': [rock(span(5, 13), [18, 18], 30)],
  'table-dictionary': [trace([1, 2, 3], { span: .9 })],
  'table-properties': [trace([1, 2, 3], { span: .9 })],
  'table-rows-split': focus([span(7, 10)]),
  // The rest of the world's currencies trace their glyph too.
  'belarusian-ruble-circle': [trace([1, 2])],
  'currency-afghani': [trace([0, 1]), ...focus([[2]])],
  'currency-afghani-circle': [trace([1, 2]), ...focus([[3]])],
  'currency-baht': [trace([0, 1, 2])],
  'currency-baht-circle': [trace([1, 2, 3])],
  'currency-cedi': [trace([0, 1])],
  'currency-cedi-circle': [trace([1, 2])],
  'currency-colon': [trace([0, 1, 2])],
  'currency-colon-circle': [trace([1, 2, 3])],
  'currency-dong': [trace([0, 1, 2, 3])],
  'currency-dong-circle': [trace([1, 2, 3, 4])],
  'currency-guarani': [trace([0, 1])],
  'currency-guarani-circle': [trace([1, 2])],
  'currency-hryvnia': [trace([0, 1, 2])],
  'currency-hryvnia-circle': [trace([1, 2, 3])],
  'currency-kip': [trace([0, 1, 2])],
  'currency-kip-circle': [trace([1, 2, 3])],
  'currency-rial': [trace([0, 1, 2]), ...focus([[3, 4]])],
  'currency-riel': [trace([0, 1])],
  'currency-riel-circle': [trace([1, 2])],
  'currency-rufiyaa': [trace([0, 1, 2])],
  'currency-rufiyaa-circle': [trace([1, 2, 3])],
  'currency-rupee-generic': [trace([0, 1, 2])],
  'currency-rupee-generic-circle': [trace([1, 2, 3])],
  'currency-shekel': [trace([0, 1])],
  'currency-shekel-circle': [trace([1, 2])],
  'currency-som': [trace([0, 1])],
  'currency-som-circle': [trace([1, 2])],
  'currency-tugrik': [trace([0, 1, 2, 3])],
  'currency-tugrik-circle': [trace([1, 2, 3, 4])],
  'emirati-dirham-circle': [trace([1, 2, 3])],
  'nepali-rupee-circle': [trace([1, 2, 3])],
  'omani-rial': [trace([0, 1, 2])],
  'omani-rial-circle': [trace([1, 2, 3])],
  'saudi-riyal-circle': [trace([1, 2, 3, 4])],
  'diamond-percent': [rock([1, 2, 3], [12, 12], 10)],
  venn: [shift([0], -.65, .45), shift([1], .65, .45), shift([2], 0, -.65)],
  wallet: [trace([3])],
  'wallet-money': [shift([1, 2], 0, -.75), trace([5])],
};

// Each route is a pen stroke. A complemented index traverses a straight
// fragment backwards. The same routes fit the corresponding circle artwork.
const signStrokes = {
  bitcoin: [[0, 1, 3, 6], [2, 7, 9, ~5], [4], [~8], [11], [10], [12]],
  dollar: [[0, 1, 4, 6], [~2, 3, 5, 7]],
  ethereum: [[0], [1, ~2], [4, ~3], [5]],
  euro: [[0, 1, 4], [~2, 3], [~5, 6]],
  franc: [[0, 1, 4], [5], [~2, 3]],
  lira: [[0, 1, 4], [~2, 3], [~5, 6]],
  pound: [[0, 1], [~2, 3]],
  ruble: [[0, 1, 4, 5], [~2, 3]],
  rupee: [[0, 1], [2, 5], [3, 4]],
  won: [[0, 1, 4, 7, 9, 11, 13, 15, 17], [~2, 3, 10, 12, 18], [~5, 6, 8, 14, 16]],
  yen: [[0, 1, ~1, 2, 5], [~3, 4], [~6, 7]],
  yuan: [[0], [1, 2, 4], [3], [5]],
};

function penRoute(parts, route, name) {
  let d = '';
  let previous;
  for (const index of route) {
    const part = parts[index < 0 ? ~index : index];
    const [, x, y, commands] = /^M([-\d.]+) ([-\d.]+)(.+)$/.exec(part?.d ?? '') ?? [];
    if (!commands || part.attrs !== parts[0].attrs || part.translate.some((v, i) => v !== parts[0].translate[i])) {
      throw new Error(`${name}: unexpected currency path ${index}`);
    }
    let start = [x, y];
    let end = start;
    for (const [, command, args] of commands.matchAll(/([CHLV])([-\d. ]+)/g)) {
      end = command === 'H' ? [args, end[1]] : command === 'V' ? [end[0], args] : args.split(' ').slice(-2);
    }
    let tail = commands;
    if (commands.endsWith('Z')) {
      // These contours explicitly return to their start before Z.
      if (String(start) !== String(end)) throw new Error(`${name}: unexpected open contour before Z`);
      if (route.length > 1) tail = commands.slice(0, -1);
    }
    if (index < 0) {
      if (!/^(?:[HV][-\d.]+|L[-\d.]+ [-\d.]+)$/.test(commands)) throw new Error(`${name}: only straight fragments can reverse`);
      [start, end] = [end, start];
      tail = `L${end.join(' ')}`;
    }
    if (previous && String(previous) !== String(start)) throw new Error(`${name}: non-contiguous currency stroke at ${index}`);
    d += (previous ? '' : `M${start.join(' ')}`) + tail;
    previous = end;
  }
  return { ...parts[0], d };
}

function writeCurrency(name, sign, circle, source) {
  const parts = source.slice(Number(circle));
  const routes = signStrokes[sign];
  if (new Set(routes.flat().map((i) => i < 0 ? ~i : i)).size !== parts.length) throw new Error(`${name}: incomplete currency routes`);
  const paths = routes.map((route) => penRoute(parts, route, name));
  const order = sign === 'bitcoin' ? [[0], [1], [2], [3, 4], [5, 6]] : paths.map((_, i) => [i]);
  const timing = {
    bitcoin: [22, 38, 58, 68, 76, 84],
    ethereum: [22, 47, 59, 69, 84],
  }[sign] ?? (order.length === 2 ? [22, 64, 84] : order.length === 3 ? [22, 57, 70, 84] : [22, 39, 61, 72, 84]);
  const motions = order.map((stroke, i) => writeStroke(stroke.map((p) => p + Number(circle)), timing[i], timing[i + 1],
    // At the fork, the pen doubles back over ink already drawn. Get back to
    // the junction quickly so there is no visible pause before the downstroke.
    sign === 'yen' && i === 0 ? { extra: { '45%': ink(.478), '47%': ink(.217) } } : {}));
  const artwork = [...(circle ? source.slice(0, 1) : []), ...paths];
  const svg = `<svg>${artwork.map(({ attrs, d, translate }) => `<path ${attrs} d="${d}" transform="translate(${translate.join(' ')})"/>`).join('')}</svg>`;
  return { svg, split: false, motions };
}

export function commerceMotion(name, svg) {
  const parts = parseParts(svg, { split: true });
  const currency = /^currency-([a-z]+)(-circle)?$/.exec(name);
  if (currency && Object.hasOwn(signStrokes, currency[1])) return writeCurrency(name, currency[1], Boolean(currency[2]), parts);
  if (name === 'cryptocurrency') {
    // The circuit grows out from the diamond; its supporting hexagon never moves.
    return { svg, split: true, motions: [
      writeStroke([1], 22, 60), writeStroke([2, 4], 61, 83, { reverse: true }), writeStroke([3, 5], 61, 83),
    ] };
  }
  const motions = name === 'table-off'
    ? [trace([parts.length - 1]), ...focus([span(0, parts.length - 2)])]
    : recipes[name];
  if (!motions?.length || motions.some(({ parts: indices, type }) => !indices.length
    || indices.some((index) => !parts[index] || (type === 'draw' && !/\bstroke=/.test(parts[index].attrs))))) {
    throw new Error(`Missing or invalid Data & commerce motion for ${name}`);
  }
  return { svg, split: true, motions };
}
