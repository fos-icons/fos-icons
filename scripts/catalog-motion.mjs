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
