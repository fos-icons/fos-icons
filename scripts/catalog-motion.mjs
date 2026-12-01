import { cubicBezier, spring } from 'motion';

const precise = { stiffness: 440, damping: 34 };
const click = { stiffness: 630, damping: 34 };
const soft = { stiffness: 320, damping: 30 };
const duration = 2200;
const round = (n) => Math.round(n * 1000) / 1000;

function settle(parts, { from = 0, to, start = 100, travel = 410, hold = 220, back = 480,
  physics = precise, draw, origin, limits = [-Infinity, Infinity] }) {
  const frames = {};
  const frame = (ms, value) => {
    frames[`${round(ms * 100 / duration)}%`] = `transform:${draw(round(value))}`;
  };
  const sweep = (offset, time, a, b, profile) => {
    const curve = spring({ keyframes: [a, b], ...profile, restDelta: .0001, restSpeed: .002 });
    for (let ms = 0; ms < time; ms += 24) {
      frame(offset + ms, Math.min(limits[1], Math.max(limits[0], curve.next(ms).value)));
    }
    frame(offset + time, b);
  };
  frame(0, from);
  sweep(start, travel, from, to, physics);
  sweep(start + travel + hold, back, to, from, precise);
  frame(duration, from);
  return { type: 'keyframes', parts, dur: duration / 1000, ease: 'linear', ...(origin ? { origin } : {}), frames };
}

const x = (n) => `translateX(${n}px)`;
const y = (n) => `translateY(${n}px)`;
const scale = (n) => `scale(${1 + n})`;

export const springStudy = [
  ['toggle-on', 'The thumb snaps across the track, then settles without moving the outline.', [
    settle([1], { to: -7.08, start: 130, travel: 430, hold: 330, physics: click, limits: [-7.5, 0], draw: x }),
  ]],
  ['layout-sidebar-left-open', 'The chevron leads; the divider follows a beat later.', [
    settle([2], { to: 2.4, start: 85, travel: 360, hold: 290, physics: click, draw: x }),
    settle([1], { to: 2.15, start: 170, travel: 420, hold: 175, physics: soft, draw: x }),
  ]],
  ['align-left', 'The lighter block reaches the guide first. The wider block catches up.', [
    settle([1], { to: -2.45, start: 210, travel: 440, hold: 160, physics: soft, draw: x }),
    settle([2], { to: -2.45, start: 95, travel: 420, hold: 295, physics: click, draw: x }),
  ]],
  ['grid-2x2', 'The tiles press in reading order, each around its own centre.', [
    ...[[6.88, 6.88], [17.12, 6.88], [6.88, 17.12], [17.12, 17.12]].map((origin, i) =>
      settle([i], { to: -.33, start: 80 + i * 165, travel: 260, hold: 65, back: 330,
        physics: click, limits: [-.37, 0], draw: scale, origin })),
  ]],
  ['layers', 'The sheets fan vertically, then close back into one stack.', [
    settle([2], { to: -.9, start: 85, travel: 400, hold: 190, physics: soft, draw: y }),
    settle([0], { to: .25, start: 130, travel: 410, hold: 150, draw: y }),
    settle([1], { to: 1.15, start: 180, travel: 420, hold: 110, physics: soft, draw: y }),
  ]],
  ['browser-code', 'The angle brackets open together; the slash tips in after them.', [
    settle([4], { to: -1.02, travel: 375, hold: 180, physics: click, draw: x }),
    settle([5], { to: 1.02, travel: 375, hold: 180, physics: click, draw: x }),
    settle([6], { to: 11, start: 195, travel: 360, hold: 110, origin: [12, 14.33],
      draw: (n) => `rotate(${n}deg)` }),
  ]],
];

export const interfaceChoreography = new Map(springStudy.map(([name, , motions]) => [name, motions]));

const cue = (parts, frames, origin, ease = 'cubic-bezier(.22,1,.36,1)') => ({
  type: 'keyframes', parts, dur: 2, ease, ...(origin ? { origin } : {}), frames,
});
const traceStroke = (parts, retract = .83, span = .56, reverse) => ({
  type: 'draw', parts, retract, span, dur: 2, ...(reverse ? { reverse } : {}),
});
const pose = (parts, value, origin) => cue(parts, { '12%,60%': 'transform:none', '31%,42%': value }, origin);

// From the left shoulder across the crown, each ray grows from its inner tip.
export const lightbulbRays = [
  [7, [4.6, 10.4]], [5, [6.85, 5.75]], [4, [12, 4]],
  [6, [17.15, 5.75]], [8, [19.4, 10.4]],
].map(([part, origin], i) => {
  const start = 16 + i * 7;
  return cue([part], {
    '0%': 'transform:none;opacity:1',
    [`11%,${start}%`]: 'transform:scale(.12);opacity:0',
    [`${start + 6}%,100%`]: 'transform:none;opacity:1',
  }, origin);
});

// Compress only the crease toward the fold hinge. The ink around the page stays pinned.
const fold = cue([1], {
  '8%,49%': 'transform:none', '26%': 'transform:scale(.44,.67)',
}, [13.5, 3.5]);
const shell = {
  fold: [fold],
  label: [fold],
  add: [traceStroke([2, 3, 4, 5], .92, .64, [4])],
  attach: [pose([3], 'transform:translateY(1.25px)')],
  bookmark: [cue([2], { '12%': 'transform:scaleY(.68)', '43%,100%': 'transform:none' }, [11.1, 3.7])],
  cancel: [cue([2], { '18%': 'opacity:.22', '42%,100%': 'opacity:1' })],
  chart: [2, 3, 4].map((p, i) => cue([p], {
    [`${10 + i * 5}%`]: 'transform:scaleY(.22)', [`${28 + i * 7}%,100%`]: 'transform:none',
  }, [12, 17.6])),
  check: [traceStroke([2], .94)],
  code: [cue([2], { '14%': 'transform:translateX(1.65px)', '37%,100%': 'transform:none' }),
    cue([3], { '14%': 'transform:translateX(-1.65px)', '37%,100%': 'transform:none' }),
    cue([4], { '23%': 'transform:rotate(-18deg);opacity:.45', '48%,100%': 'transform:none;opacity:1' }, [12, 13.8])],
  download: [cue([2, 3], {
    '12%,18%': 'transform:translateY(-1.85px)', '37%,100%': 'transform:none',
  }), cue([4], { '30%,42%': 'opacity:.48', '50%,100%': 'opacity:1' })],
  export: [cue([2], {
    '14%': 'transform:translate(-1px,1px);opacity:.45', '42%,100%': 'transform:none;opacity:1',
  })],
  heart: [cue([2], {
    '12%': 'transform:scale(1.17)', '22%': 'transform:none',
    '32%': 'transform:scale(1.09)', '47%,100%': 'transform:none',
  }, [12, 14])],
  lock: [settle([3], {
    to: -1.65, start: 130, travel: 270, hold: 190, back: 260, physics: click,
    limits: [-1.72, 0], draw: y,
  })],
  minus: [traceStroke([2], .94, .46)],
  question: [traceStroke([2], .72, .43), cue([3], { '26%,36%': 'opacity:.16', '48%,100%': 'opacity:1' })],
  remove: [cue([2, 3], { '15%': 'transform:scale(.09)', '32%,100%': 'transform:none' }, [12, 14.77]),
    cue([4, 5], { '20%,28%': 'transform:scale(.09)', '46%,100%': 'transform:none' }, [12, 14.77])],
  ruler: [traceStroke([3, 4, 5], .7, .64)],
  search: [cue([2, 3], { '22%': 'transform:translate(-1.8px,.4px)', '43%': 'transform:translate(.75px,.9px)', '60%,100%': 'transform:none' })],
  settings: [cue([2], { '12%,65%': 'transform:none', '36%,45%': 'transform:rotate(24deg)' }, [17.75, 17.75])],
  shield: [cue([2], { '14%': 'transform:scale(.92) translateY(.5px)', '37%,100%': 'transform:none' }, [17.75, 17.75])],
  sparkles: [traceStroke([2, 3], .37, .57),
    cue([4], { '15%': 'transform:scale(.6)', '33%': 'transform:scale(1.12)', '48%,100%': 'transform:none' }, [17.75, 6.25])],
  text: [traceStroke([2, 3])],
};

export function fileMotion(recipe) {
  if (!Object.hasOwn(shell, recipe)) throw new Error(`Unknown file motion: ${recipe}`);
  return shell[recipe];
}

function springEasing(physics, window) {
  const curve = spring({ keyframes: [0, 1], ...physics, restDelta: .0001, restSpeed: .002 });
  const end = curve.next(window).value;
  const stops = Array.from({ length: 11 }, (_, i) =>
    round(Math.max(0, Math.min(1, curve.next(window * i / 10).value / end))));
  return `linear(${stops.join(',')})`;
}

// Keep shared endpoints and opacity bounds intact. The six authored studies
// above handle any overshoot explicitly in their keyframes instead.
const snap = springEasing({ stiffness: 550, damping: 47 }, 385);
const glide = springEasing({ stiffness: 320, damping: 36 }, 425);
const trace = springEasing({ stiffness: 260, damping: 33 }, 395);

const namedCurves = new Map([
  ['linear', [0, 0, 1, 1]],
  ['ease', [.25, .1, .25, 1]],
  ['ease-in', [.42, 0, 1, 1]],
  ['ease-out', [0, 0, .58, 1]],
  ['ease-in-out', [.42, 0, .58, 1]],
]);
const sampledCurves = new Map();
function sampleCssCurve(ease) {
  if (!sampledCurves.has(ease)) {
    const points = namedCurves.get(ease)
      ?? /^cubic-bezier\(([^)]+)\)$/.exec(ease)?.[1].split(',').map(Number);
    if (!points) return undefined;
    const curve = cubicBezier(...points);
    const stops = ease === 'linear' ? [curve(0), curve(1)]
      : Array.from({ length: 25 }, (_, i) => round(curve(i / 24)));
    sampledCurves.set(ease, `linear(${stops.join(',')})`);
  }
  return sampledCurves.get(ease);
}

export function catalogEasing(name, motion, originalEase, { isInterface = false } = {}) {
  // Keep precise step boundaries native. The sampled Interface choreography
  // already contains position samples, so its intervals should stay linear.
  if (originalEase.startsWith('steps(') || interfaceChoreography.get(name)?.includes(motion)) return undefined;
  if (motion.ease || originalEase === 'linear'
    || (!isInterface && ['keyframes', 'blink', 'swing', 'travel'].includes(motion.type))) {
    return sampleCssCurve(originalEase);
  }
  if (['draw', 'fade', 'twinkle', 'reveal'].includes(motion.type)) return trace;
  return /^(align|flex-align|layout|layers?|stack|sort|spacing|distribute)/.test(name) ? glide : snap;
}
