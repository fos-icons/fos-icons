import { optimize } from 'svgo';
import { catalogEasing } from './catalog-motion.mjs';
import { scopeArtworkIds } from './animate-modifiers.mjs';

const ease = 'cubic-bezier(.27,.65,.38,1)';
const sequence = (parts, { span = .7, retract = .76, dur = 2.2, reverse } = {}) => ({
  type: 'draw', parts, span, retract, dur, ease, ...(reverse ? { reverse } : {}),
});
const write = (parts, options) => [sequence(parts, options)];
const frames = (parts, values, options = {}) => ({ type: 'keyframes', parts, dur: 2.2, ease, frames: values, ...options });
const step = (parts, stagger = .12) => frames(parts, {
  '0%,100%': 'opacity:1', '14%,22%': 'opacity:.14', '33%': 'opacity:1',
}, { stagger });
const blink = (parts) => frames(parts, {
  '0%,39%,72%,100%': 'opacity:1', '43%,68%': 'opacity:0',
});
const move = (parts, x, y, { at = '34%,49%', stagger, dur = 2.2 } = {}) => frames(parts, {
  '0%,12%,75%,100%': 'transform:none',
  [at]: `transform:translate(${x}px,${y}px)`,
}, { dur, ...(stagger ? { stagger } : {}) });
const turn = (parts, deg, origin) => frames(parts, {
  '0%,12%,73%,100%': 'transform:none', '36%,49%': `transform:rotate(${deg}deg)`,
}, { origin });
const range = (start, end) => Array.from({ length: end - start + 1 }, (_, i) => start + i);
const type = (parts) => write(parts, { span: .74, retract: .91 });
const lines = write([0, 1, 2, 3, 4], { span: .83, retract: .9 });
const brackets = (left, right, slash) => [
  move([left], 1, 0), move([right], -1, 0),
  { ...sequence([slash], { span: .53, retract: .84 }), delay: .27 },
];
const prompt = (chevron, caret) => [sequence([chevron], { span: .44 }), blink([caret])];
const splitPlane = (a, b, x, y) => [move([a], x, y), move([b], -x, -y)];

const cropInset = 1.15;
const cropScale = 1 - cropInset / (12 - 7.8125);
const cropFrames = (inset) => ({
  '0%,12%,79%,100%': 'transform:none',
  '37%,49%': `transform:${inset}`,
});

function cut(a, b, origin, degrees, guides = []) {
  const jaw = (parts, deg) => frames(parts, {
    '0%,12%,66%,100%': 'transform:rotate(0deg)',
    '25%,34%': `transform:rotate(${deg}deg)`,
  }, { origin });
  return [jaw(a, degrees), jaw(b, -degrees),
    ...(guides.length ? [{ ...sequence(guides, { span: .57, retract: .91 }), delay: .63 }] : [])];
}

export const workspaceMotion = {
  // Arrow batch (2026-12-19)
  'stage-chain': [step([0, 1], .3)],
  // Fluent batch (2026-12-10)
  braces: [move([0], -.8, 0), move([1], .8, 0)],
  bug: [turn([2], -12, [10.5, 5.1]), turn([3], 12, [13.5, 5.1])],
  'case-sensitive': write([0, 1, 2, 3], { span: .8, retract: .9 }),
  desk: [move([4], 0, .6)],
  'git-compare': write([2, 3, 4, 5]),
  'git-pull-request-closed': write([5, 6]),
  'git-pull-request-draft': [step([4, 5, 6], .16)],
  kanban: write([1, 2, 3]),
  'list-unordered': write([0, 1, 2], { span: .8, retract: .9 }),
  molecule: write([3, 4, 5]),
  'pen-nib': [turn([0, 1, 2, 3], -8, [5, 19])],
  'spell-check': write([4]),
  'step-back': write([1, 2]),
  'step-into': [move([1, 2], 0, 1)],
  'step-out': [move([1, 2], 0, -1)],
  'step-over': write([1, 2]),
  'suite-fold': [step([0, 1], .16)],
  tap: [step([1])],
  'tap-double': [step([2, 1], .18)],

  abacus: [move([5], 2.4, 0), { ...move([13], 2.4, 0), delay: .3 }],
  'align-center': [move([1], -1, 0), move([3], 1, 0)],
  'align-justify': lines,
  angle: write([4, 6, 7, 8, 9, 5], { span: .76, reverse: [5] }),
  atom: [{ type: 'spin', parts: [0, 1, 2], deg: 180, origin: [12, 12], dur: 3, ease: 'linear' }],
  beaker: [move([4], 0, 1.1)],
  'bezier-curve': [sequence([0, 1], { span: .65, reverse: [0, 1] }), step([4, 6, 5], .16)],
  'binder-clip': [turn([5], -11, [9.49, 10.325]), turn([6], 11, [14.51, 10.325])],
  bold: type([0, 1]),
  'bold-square': type([1, 2]),
  'book-closed': write([1, 2], { span: .73 }),
  'book-open': write([2, 3], { span: .72, retract: .94, reverse: [3] }),
  'book-open-thin': write([1], { span: .72, retract: .94 }),
  'brackets-check': type([2]),
  'brackets-ellipses': [step([2, 3, 4], .18)],
  'brackets-minus': type([2]),
  'brackets-plus': type([2, 3, 4, 5]),
  'brackets-slash': type([2]),
  'brackets-x': type([2, 3, 5, 4]),
  briefcase: [step([4])],
  'briefcase-dollar': write([2, 3], { span: .72, retract: .94 }),
  brush: write([6, 5, 2], { span: .7, retract: .91 }),
  calculator: [step([2, 6, 4], .2), { ...step([1]), delay: .64 }],
  certificate: [step([2, 1], .14), { ...sequence([3, 4], { span: .56, retract: .66 }), delay: .37 }],
  'clear-formatting': [
    frames([0, 1], { '0%,100%': 'opacity:1', '32%,56%': 'opacity:.12', '72%': 'opacity:1' }),
    sequence([2], { span: .59, retract: .87 }),
  ],
  code: brackets(0, 1, 2),
  'code-circle': brackets(1, 2, 3),
  'code-dots': [step([2, 3], .19)],
  'code-snippet': brackets(4, 5, 6),
  'code-sparkles': [...brackets(0, 1, 2), { ...step([3]), delay: .82 }],
  'code-square': brackets(1, 2, 3),
  command: write([0, 1], { span: .83, retract: .75 }),
  container: [step([1, 2, 3, 4], .12)],
  'content-replace-sparkles': [step([0, 1, 3, 5, 9, 10, 11], .075), { ...step([12]), delay: .65 }],
  contrast: write([3, 5, 7], { span: .75, retract: .89 }),
  crop: [
    frames([0, 2], cropFrames(`translate(${cropInset}px,${cropInset}px)`)),
    frames([4, 5], cropFrames(`translate(${-cropInset}px,${-cropInset}px)`)),
    // Resize only the area between the handles; its corners follow the same inset.
    frames([1, 3], cropFrames(`scale(${cropScale.toFixed(5)})`), { origin: [12, 12] }),
  ],
  cursor: [move([0], -2.35, -1.6)],
  'cursor-box': [...cutCorners([0, 1, 2, 3]), move([4], -1.4, -1.2)],
  'cursor-busy': [
    frames([3, 5], { '0%,100%': 'opacity:1', '43%,62%': 'opacity:.22' }),
    frames([8, 10], { '0%,100%': 'opacity:1', '20%,43%': 'opacity:.18' }),
  ],
  'cursor-click': write([1, 2, 3, 4], { span: .39, retract: .91 }),
  'cursor-hand': [move([0], 0, -1.85)],
  'cursor-hand-click': [move([0], 0, -.7, { at: '21%,31%' }), sequence([1, 2, 3], { span: .44, reverse: [1, 2, 3] })],
  'cursor-lasso': [sequence([2, 3, 4, 0, 1], { span: .78, reverse: [0, 1] }), move([5], -1, -1.1)],
  'cursor-select': [step([0, 1, 2], .16), move([3], -1.3, -1.3)],
  'cursor-target': [sequence([0, 1], { span: .53, retract: .53 }), move([2], -1.4, -1.4)],
  'cursor-text': [blink([2, 3, 4])],
  'cursor-window': [move([2], -1.55, -1.2)],
  delete: write([1, 2, 4, 3], { span: .59, retract: .93, reverse: [3, 4] }),
  dotpoints: [sequence([0, 1, 2], { span: .8, retract: .92 }), step([3, 4, 5], .48)],
  'drafting-compass': [turn([2], 5, [12, 6.4]), turn([3, 4], -5, [12, 6.4])],
  drop: write([0], { span: .64, retract: .87, reverse: [0] }),
  eraser: [sequence([4], { span: .62, retract: .89, reverse: [4] }), move([0, 1, 2, 3], 1.1, -.65)],
  eyedropper: write([3, 2], { span: .66, reverse: [3] }),
  feather: write([1], { span: .69, reverse: [1] }),
  'flip-horizontal': splitPlane(0, 1, -1.4, 0),
  // Lucide gap batch 5
  'bug-play': [step([11])],
  'bug-stop': [step([10])],
  'weight-tilde': [move([0, 1, 2], 0, .7)],
  proportions: [move([1, 2], .6, -.6)],
  ratio: [move([1], .8, 0)],
  'lens-concave': [step([0])],
  'lens-convex': [step([0])],
  'table-of-contents': write([0, 1, 2]),
  // Lucide gap batch 4: books write their cover mark; lists act on their badge; scans sweep.
  'book-a': write([3, 4]),
  'book-audio': [step([3, 4, 5])],
  'book-dashed': [step([0, 2, 4, 6, 8, 10], .1)],
  'book-headphones': [step([3, 4, 5])],
  'book-heart': [step([3])],
  'book-image': [step([4, 5])],
  'book-open-text': write([2, 3, 4, 5]),
  'book-text': write([3, 4]),
  'book-type': write([3, 4]),
  'git-commit-vertical': [sequence([0, 1], { span: .68 }), { ...step([2]), delay: .45 }],
  'git-fork': [step([0, 1, 2])],
  'git-graph': [step([2, 3, 4])],
  'git-merge-conflict': [step([0, 1])],
  'git-pull-request-create': [step([6, 7])],
  'git-pull-request-create-arrow': [step([4, 5])],
  grab: [move([0, 1, 2, 3], .8, 0)],
  'list-check': write([3]),
  'list-checks': write([3, 4, 5]),
  'list-chevrons-down-up': [step([3, 4])],
  'list-chevrons-up-down': [step([3, 4])],
  'list-clock': [step([3, 4])],
  'list-collapse': [step([3, 4])],
  'list-end': [move([4], 0, .8)],
  'list-filter-plus': [step([3, 4])],
  'list-minus': [step([3])],
  'list-music': [step([3, 4])],
  'list-plus': [step([3, 4])],
  'list-restart': [step([3, 4])],
  'list-start': [move([4], 0, -.8)],
  'list-todo': write([2]),
  'list-tree': write([3, 4]),
  'list-video': [step([3])],
  'list-x': [step([3, 4])],
  'mouse-pointer-square-dashed': [move([9], .8, .8)],
  origami: [step([0, 1, 2])],
  'pencil-line': write([3]),
  'pencil-ruler': [step([0, 1, 2])],
  'pilcrow-left': [move([7], -.8, 0)],
  'pilcrow-right': [move([7], .8, 0)],
  'printer-3d': [move([2], 1.2, 0)],
  'ruler-dimension-line': [step([0])],
  'scale-3d': [move([2, 3], -.6, .6)],
  'scan-box': [step([4, 5, 6, 7])],
  'scan-line': [move([4], 0, -2.5)],
  'scan-square': [step([4])],
  'scan-text': write([4, 5, 6]),
  'scratch-blocks': [step([0, 1])],
  shredder: [move([2, 3, 4, 5], 0, .8, { stagger: .08 })],
  'spline-pointer': [step([1, 2, 3])],
  'text-align-justify-start': [move([3], -1, 0)],
  'text-align-justify-end': [move([3], 1, 0)],
  'text-align-justify-center': [step([3])],
  'text-quote': [step([4])],
  'text-search': [move([3, 4], .6, .6)],
  'text-select': [step([12, 13, 14])],
  'type-outline': write([0]),
  webhook: [step([0, 1, 2])],
  // Lucide gap batch 3: columns fill in turn; path tools pulse their anchors.
  'kanban-square-dashed': [step([12, 13, 14])],
  'vector-polygon': [step([0, 1, 2, 3, 4])],
  'vector-square': [step([4, 5, 6, 7])],
  'stroke-line-cap-butt': [step([0])],
  'stroke-line-cap-round': [step([0])],
  'stroke-line-cap-square': [step([0])],
  'stroke-line-join-bevel': [step([0, 3])],
  'stroke-line-join-miter': [step([0, 3])],
  'stroke-line-join-round': [step([0, 3])],
  'flip-vertical': splitPlane(0, 1, 0, -1.4),
  'flip-vertical-2': splitPlane(1, 0, 0, -1.4),
  'square-text-align-bottom-center': [move([1, 2], 0, 1.0, { stagger: .15 })],
  'square-text-align-bottom-left': [move([1, 2], -1.2, 1.0, { stagger: .15 })],
  'square-text-align-bottom-right': [move([1, 2], 1.2, 1.0, { stagger: .15 })],
  'square-text-align-middle-center': [step([1, 2])],
  'square-text-align-middle-left': [move([1, 2], -1.2, 0, { stagger: .15 })],
  'square-text-align-middle-right': [move([1, 2], 1.2, 0, { stagger: .15 })],
  'square-text-align-top-center': [move([1, 2], 0, -1.0, { stagger: .15 })],
  'square-text-align-top-left': [move([1, 2], -1.2, -1.0, { stagger: .15 })],
  'square-text-align-top-right': [move([1, 2], 1.2, -1.0, { stagger: .15 })],
  'fold-horizontal': splitPlane(0, 1, 1.55, 0),
  'fold-vertical': splitPlane(0, 1, 0, 1.55),
  'font-size': type([0, 1, 2, 3]),
  'git-branch': [sequence([5], { span: .62, retract: .9 }), { ...step([2]), delay: .55 }],
  'git-commit': [sequence([0, 1], { span: .68 }), { ...step([2]), delay: .45 }],
  'git-merge': write([5, 4], { span: .77, retract: .94, reverse: [5] }),
  'git-pull-request': write([4, 5], { span: .74, retract: .93, reverse: [4] }),
  glasses: write([3, 4], { span: .71, retract: .78, reverse: [3] }),
  'graduation-hat': [turn([2], -9, [20, 10])],
  heading: type([0, 1, 2]),
  'heading-square': type([1, 2, 3]),
  highlighter: [sequence([3], { span: .74, retract: .92 }), move([0, 1, 2], .95, -.7)],
  'intersect-circle': [move([0], 1.04, 0), move([1], -1.04, 0)],
  italic: type([0, 1, 2, 3, 4]),
  'italic-square': type([1, 3, 2]),
  'layers-rename-sparkles': [blink([0, 1, 2, 3, 4]), { ...step([7]), delay: .5 }],
  'left-indent': [move([5], -1.25, 0), move([2, 3, 4], -1.8, 0, { stagger: .045 })],
  'letter-spacing': splitPlane(3, 4, -1.2, 0),
  library: write([3, 4], { span: .76 }),
  'line-height': splitPlane(0, 2, 0, -1.15),
  'list-ordered': write([3, 0, 4, 1, 5, 2], { span: .87, retract: .89 }),
  magnet: write([1, 2], { span: .69, retract: .95 }),
  'magnet-zap': [sequence([1, 2], { span: .46 }), { ...sequence([3], { span: .46, retract: .94 }), delay: .54 }],
  marker: write([0, 2], { span: .71, reverse: [0, 2] }),
  microscope: [sequence([3]), turn([0], -6, [12, 7.5])],
  notebook: write([1, 2, 3], { span: .78, retract: .88 }),
  orbit: [{ type: 'spin', parts: [0, 1, 3, 4], deg: 180, origin: [12, 12], dur: 3, ease: 'linear' }],
  'paint-pour': [sequence([2, 3], { span: .83, retract: .91 })],
  'paint-roller': [sequence([3], { span: .62, retract: .86 })],
  paintbrush: write([3, 0], { span: .68, retract: .81 }),
  'paintbrush-round': write([3], { span: .58, retract: .93 }),
  palette: write([1, 2, 3, 4], { span: .81, retract: .68 }),
  'paragraph-spacing': [move([0, 1], 0, 1.2), move([2, 3], 0, -1.2)],
  'paragraph-wrap': write([2, 3], { span: .77, retract: .89, reverse: [3] }),
  'pen-tool': write([1, 2], { span: .78, retract: .85, reverse: [1] }),
  'pen-tool-minus': type([5]),
  'pen-tool-plus': type([5, 6, 7, 8]),
  pencils: write([2, 5], { span: .74, retract: .94 }),
  perspective: write([2, 6, 7, 8, 4, 9, 10], { span: .86, retract: .92 }),
  pilcrow: type([2, 1, 0, 3, 5, 4]),
  'pilcrow-square': type([3, 1, 2]),
  presentation: [move([0, 1], 0, 1.05)],
  printer: null,
  'puzzle-piece': [move([0], 1.35, 1.35, { at: '21%,27%' })],
  'qr-code': [step([3, 4, 5], .22), { ...sequence([6, 7, 8], { span: .56 }), delay: .52 }],
  quote: write([1, 0, 3, 2], { span: .84, reverse: [1, 3] }),
  reflect: [sequence([3, 4], { span: .73, retract: .88, reverse: [4] })],
  'right-indent': [move([5], 1.25, 0), move([2, 3, 4], 1.8, 0, { stagger: .045 })],
  ruler: write([2, 3, 1], { span: .69, retract: .93 }),
  scale: [sequence([2, 3], { span: .61, retract: .87 }), move([1], 1.1, -1.1)],
  scan: cutCorners([0, 1, 2, 3]),
  scissors: null,
  'scissors-circle': cut([1, 3], [2, 4], [12.5, 12.5], -14),
  'scissors-dashed': cut([0, 2], [1, 3], [8.294, 12], -16, [4, 5]),
  'scissors-selection': cut([0, 2], [1, 3], [7.088, 6.625], -16, range(4, 20)),
  'scissors-square': cut([1, 3], [2, 4], [12.394, 12.423], -14),
  'scissors-square-dashed': cut([1, 3], [2, 4], [12.39, 11.695], -14, [5, 6, 7, 8]),
  'scissors-square-left': cut([1, 3], [2, 4], [11.397, 12], 17),
  'selection-bottom': write([1, 2, 3, 4], { span: .83, retract: .83 }),
  'selection-copy': [move([16], 1.08, 1.08, { at: '35%,57%' })],
  'selection-corner': write([16], { span: .74, retract: .88 }),
  'selection-inner': write([16], { span: .74, retract: .84 }),
  'selection-left': write([1, 3, 4, 5, 6, 2], { span: .83, retract: .82 }),
  'selection-move': [sequence(range(6, 13), { span: .65, retract: .89 }), move([6, 7, 8, 9, 10, 11, 12, 13], -.75, -.75)],
  'selection-overlap': write([15, 16, 17, 18, 19, 20], { span: .8, retract: .79 }),
  'selection-square': write([16], { span: .74, retract: .74 }),
  'selection-top': write([1, 2, 3, 4], { span: .83, retract: .83 }),
  'selection-vertical': splitPlane(0, 1, -.95, 0),
  shovel: write([4], { span: .61, reverse: [4], retract: .88 }),
  skew: write([0, 2, 1], { span: .77, retract: .83 }),
  spray: write([2, 3, 4, 5], { span: .75, retract: .92 }),
  stamp: [move([0, 1], 0, 1.8, { at: '24%,32%' }), { ...sequence([2], { span: .45 }), delay: .36 }],
  stand: write([4, 2, 3], { span: .8, reverse: [2] }),
  strikethrough: type([2, 3]),
  'strikethrough-square': type([2]),
  subscript: [move([4], 0, -2.8, { at: '14%,23%' })],
  superscript: [move([4], 0, 2.8, { at: '14%,23%' })],
  swatchbook: [turn([0], -5, [12, 14]), turn([1], 7, [14, 17]), sequence([3, 4], { span: .71 })],
  telescope: [frames([4, 5], {
    '0%,12%,92%,100%': 'transform:rotate(0deg)',
    '31%,40%': 'transform:rotate(-13deg)',
    '68%,76%': 'transform:rotate(11deg)',
  }, { origin: [12.1788, 12.109], dur: 2.6 })],
  terminal: prompt(0, 1),
  'terminal-circle': prompt(1, 2),
  'terminal-square': prompt(1, 2),
  'text-align-left': [move([1, 3], 2.15, 0, { stagger: .15 })],
  'text-align-right': [move([1, 3], -2.15, 0, { stagger: .15 })],
  'text-color': [sequence([0, 1], { span: .58, retract: .91 }), { ...step([2]), delay: .57 }],
  'text-input': [blink([1, 2, 3, 4, 5])],
  tool: write([0], { span: .76, retract: .62 }),
  'tool-crossed': 'masked-tool',
  transform: cutCorners([1, 2, 4, 3]),
  type: type([1, 0]),
  'type-square': type([1, 2]),
  'type-strikethrough': type([2]),
  underline: type([1]),
  'underline-pen': [sequence([3], { span: .78, retract: .87 }), move([0, 1, 2], 1.1, 0)],
  'underline-square': type([2]),
  'unfold-vertical': splitPlane(0, 1, 0, 1.65),
  variable: type([2, 3, 5, 4]),
};

function cutCorners(parts) {
  return parts.map((p, i) => move([p], [1, -1, -1, 1][i], [1, 1, -1, -1][i]));
}

export function animateCrossedTool(svg) {
  const prefix = 'fa-tool-crossed';
  return `${optimize(svg, { plugins: [{
    name: 'trace-crossed-wrench',
    fn(root) {
      const drawing = root.children.find(node => node.name === 'svg');
      const wrench = drawing?.children.find(node => node.name === 'path');
      if (!wrench || drawing.children.filter(node => node.name === 'path').length !== 1) {
        throw new Error('tool-crossed: expected one foreground wrench');
      }
      scopeArtworkIds(drawing, prefix);
      const css = `.${prefix}-0{animation:${prefix}-trace calc(2.2s / clamp(0.1,var(--fos-animation-speed,1),10)) ${ease} infinite;animation-timing-function:${catalogEasing('tool-crossed', { ease }, ease)}}`
        + `@keyframes ${prefix}-trace{0%,68%,100%{stroke-dasharray:1 2;stroke-dashoffset:0}30%{stroke-dasharray:1 2;stroke-dashoffset:.69}}`
        + `@media (prefers-reduced-motion:reduce){.${prefix} *{animation:none!important}}`;
      drawing.attributes.class = prefix;
      wrench.attributes.class = `${prefix}-0`;
      wrench.attributes.pathLength = '1';
      drawing.children.unshift({ type: 'element', name: 'style', attributes: {}, children: [{ type: 'text', value: css }] });
    },
  }] }).data}\n`;
}
