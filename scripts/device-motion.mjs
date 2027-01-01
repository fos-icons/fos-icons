import { signalDuration, signalEase, wifiSignal } from './wifi-motion.mjs';

const dur = 2.4;
const ease = 'cubic-bezier(.26,.65,.38,1)';
const frames = (parts, values, options) => ({
  type: 'keyframes', parts, dur, ease, frames: values, ...options,
});
const dim = (parts, start = 8, off = 18, on = 32, min = .2) => frames(parts, {
  [`0%,${start}%,${on}%,100%`]: 'opacity:1', [`${off}%,${off + 5}%`]: `opacity:${min}`,
});
const blinkTwice = (parts, first, second, min = .12) => {
  const [a, b, c] = first;
  const [d, e, f] = second;
  return frames(parts, {
    [`0%,${a}%,${c}%,${d}%,${f}%,100%`]: 'opacity:1',
    [`${b}%,${b + 4}%,${e}%,${e + 4}%`]: `opacity:${min}`,
  });
};
const chase = (parts, step = 9) => parts.map((part, i) => dim([part].flat(), 8 + i * step, 17 + i * step, 32 + i * step));
const move = (parts, transform, origin) => frames(parts, {
  '0%,9%,56%,100%': 'transform:none', '26%,33%': `transform:${transform}`,
}, { origin });
const press = (part, origin, scale = .8) => move([part], `scale(${scale})`, origin);
const trace = (parts, { span = .65, retract = .86, reverse } = {}) => ({
  type: 'draw', parts, dur, span, retract, ...(reverse && { reverse }),
});
const cancel = (subject, slash) => [dim(subject, 6, 16, 58, .38), trace([slash], { span: .45, retract: .94 })];
const charge = (parts) => parts.map((part, i) => frames([part], {
  '0%,7%,100%': 'opacity:1',
  [`15%,${23 + i * 7}%`]: 'opacity:0',
  [`${27 + i * 7}%,75%`]: 'opacity:1',
}));
const emptyBattery = frames([2], {
  '0%,12%,44%,100%': 'opacity:0', '21%,31%': 'opacity:1',
}, { base: 'opacity:0' });
const notes = (parts) => parts.map((part, i) => dim([part], 9 + i * 8, 20 + i * 8, 37 + i * 8, .26));

// Advance exactly one perforation pitch per cycle. The incoming pair replaces
// the outgoing pair, fading at the rounded ends without moving the film frame.
const filmPitch = 4.188;
const filmAdvance = (parts, values, base) => frames(parts, values, { dur: 1, ease: 'linear', ...(base && { base }) });
const filmFeed = {
  add: [{ icon: 'film', split: true, parts: [3, 6] }],
  motions: [
    filmAdvance([3, 4, 6, 7], { '0%': 'transform:translateX(0px)', '100%': `transform:translateX(${filmPitch}px)` }),
    filmAdvance([5, 8], {
      '0%': 'transform:translateX(0px);opacity:1',
      '32%': 'opacity:0',
      '100%': `transform:translateX(${filmPitch}px);opacity:0`,
    }),
    filmAdvance([9, 10], {
      '0%': `transform:translateX(-${filmPitch}px);opacity:0`,
      '68%': 'opacity:0',
      '100%': 'transform:translateX(0px);opacity:1',
    }, 'opacity:0'),
  ],
};

const rocketLift = (body, exhaust, x, y, origin) => [
  { type: 'nudge', parts: body, x, y, dur: 1.8 },
  { type: 'keyframes', parts: [exhaust], origin, dur: 1.8, frames: {
    '25%': `transform:translate(${x}px,${y}px) scale(1.25);opacity:0.35`,
    '50%': `transform:translate(${x}px,${y}px) scale(0.85);opacity:1`,
    '75%': `transform:translate(${x * .4}px,${y * .4}px) scale(1.15);opacity:0.45`,
  } },
];

export const deviceMotion = {
  modem: [
    frames([6], { '0%,24%,100%': 'opacity:1', '8%,17%': 'opacity:0' }, { dur: signalDuration, ease: signalEase }),
    ...wifiSignal([4, 3], { start: 28, afterPower: 24 }),
  ],
  'modem-wired': [blinkTwice([2], [8, 15, 25], [32, 39, 50]), ...chase([3, 4, 5], 9)],
  'air-conditioner': [dim([3]), ...[4, 5, 6].map((part, i) => frames([part], {
    [`0%,${9 + 5 * i}%,${58 + 5 * i}%,100%`]: 'transform:none;opacity:1',
    [`${26 + 5 * i}%,${34 + 5 * i}%`]: 'transform:translateY(.9px);opacity:.2',
  }))],
  'folder-file': [trace([4], { span: .55 })],
  folders: [move([0], 'translateY(-.75px)')],
  'battery-empty': { add: [{ icon: 'battery-low', parts: [2] }], motions: [emptyBattery] },
  'battery-low': charge([2]),
  'battery-mid': charge([2, 3, 4]),
  'battery-full': charge([2, 3, 4, 5, 6]),
  'network-3g': wifiSignal([0, 1, 2, 3]),
  'network-4g': wifiSignal([0, 1, 2, 3]),
  'network-5g': wifiSignal([0, 1, 2, 3]),
  'network-6g': wifiSignal([0, 1, 2, 3]),
  'bluetooth-connect': [dim([4, 5], 8, 18, 38)],
  'bluetooth-off': cancel([0, 1, 2], 3),
  'bluetooth-on': [dim([0, 1, 2, 3], 8, 18, 40)],
  rss: wifiSignal([2, 1, 0]),
  podcast: wifiSignal([2, 1, 0]),
  'satellite-dish': [blinkTwice([6], [8, 18, 30], [38, 48, 62])],
  airplay: [move([1], 'translateY(-1.35px)'), dim([0], 24, 33, 54)],
  'audio-focus': chase([0, 3, 2, 4, 1], 6),
  'camera-lens': [press(1, [12, 12], .7)],
  'camera-off': cancel([2, 3], 5),
  webcam: [press(1, [12, 9.36], .72)],
  clapperboard: [move([1, 2, 3], 'rotate(8deg)', [4.1, 7.9])],
  film: filmFeed,
  flash: [blinkTwice([0], [6, 12, 23], [27, 33, 45])],
  'flash-off': cancel([0, 1], 2),
  'cpu-chip': [dim([1]), ...chase([9, 3, 12, 6], 8)],
  disc: [move([2, 3], 'rotate(15deg)', [12, 12])],
  'game-controller': [press(3, [16.3, 11.1], .58), dim([4], 24, 34, 51)],
  'gaming-pad': [press(3, [14.1, 11.3], .58), dim([4], 24, 34, 51)],
  'hard-drive': [blinkTwice([3], [8, 18, 32], [34, 42, 57])],
  server: chase([2, 3], 14),
  'headphones-audio': chase([4, 3, 5], 7),
  'headset-mic': [dim([4])],
  image: [trace([2], { span: .65 }), dim([1], 8, 18, 49)],
  keyboard: chase([1, 6, 4, 8], 9),
  'lightbulb-ai': chase([3, 4, [5, 6, 7]], 7),
  'lightbulb-bolt': [blinkTwice([3], [8, 16, 32], [36, 44, 58])],
  'lightbulb-classic-sparkle': [press(3, [12, 9.35], .6)],
  'lightbulb-filament': [dim([3, 4], 8, 18, 40)],
  'lightbulb-off': [trace([3])],
  'lightbulb-sparkle': [press(3, [12, 9.35], .6)],
  microphone: [blinkTwice([0], [8, 17, 30], [36, 44, 57], .4)],
  'mobile-phone': [dim([2], 7, 17, 40)],
  'mouse-scroll': [move([1], 'translateY(1.3px)'), dim([2], 17, 24, 45)],
  'fast-backward': [move([0, 1], 'translateX(-.6px)')],
  'pause-circle': [move([1], 'translateX(1px)'), move([2], 'translateX(-1px)')],
  'pause-square': [move([1], 'translateX(1px)'), move([2], 'translateX(-1px)')],
  play: [move([0], 'translateX(1.05px)')],
  'play-circle': [move([1], 'translateX(1.05px)')],
  'play-square': [move([1], 'translateX(1.05px)')],
  recording: [dim([1], 8, 18, 46, .06)],
  speaker: [press(1, [12, 14.8]), press(2, [12, 6.4], .7)],
  stop: [press(0, [12, 12])],
  'stop-circle': [press(1, [12, 12])],
  'stop-square': [press(1, [12, 12])],
  tablet: [dim([2], 7, 17, 40)],
  'video-recorder': [dim([1], 8, 18, 43)],
  'video-recorder-off': cancel([0, 1], 2),
  'volume-min': [dim([1], 8, 18, 45)],
  rocket: rocketLift([0, 1, 2, 3], 4, 1, -1, [7.3, 16.7]),
  missile: rocketLift([0, 1, 2, 3], 4, 0, -1, [12, 18.9]),
  'space-shuttle': rocketLift([0, 1, 2, 3], 4, 0, -1, [12, 18.7]),

  'beer-mug': [move([2], 'translateY(-.55px)'), ...chase([3, 4], 10)],
  'glass-water': [move([1], 'rotate(3deg)', [12, 12])],
  tea: [frames([5, 6], {
    '0%,9%,58%,100%': 'transform:none;opacity:1',
    '27%,34%': 'transform:translateY(-.85px);opacity:.28',
  })],
  'wine-glass': [move([3], 'rotate(3deg)', [12, 8.3])],
  bee: [move([1], 'rotate(13deg)', [8.4, 9.25]), move([2], 'rotate(-13deg)', [15.6, 9.25])],
  butterfly: [
    move([0, 1], 'scaleX(.58)', [11.4, 12]),
    move([2, 3], 'scaleX(.58)', [12.6, 12]),
  ],
  bird: [trace([4], { span: .55 })],
  seedling: [trace([2], { span: .45, reverse: [2] }), ...chase([0, 1], 8)],
  accordion: chase([2, 3, 4], 9),
  drum: [move([1], 'rotate(7deg)', [5.3, 3.6]), dim([5], 24, 31, 51)],
  'drum-kit': chase([3, 6, 1], 14),
  'music-clef-treble': { motions: [trace([0], { span: .77 })], split: false },
  'music-note': notes([4, 5]),
  'music-note-half': notes([0]),
  'music-note-single': notes([0]),
  'music-sharp': [trace([0, 1, 2, 3])],
  tambourine: chase([2, 5, 3, 4], 8),
  xylophone: { split: false, motions: [move([1], 'translateY(.65px)')] },
  // Chess batch (2026-12-19): the piece lifts off its base and sets down.
  'chess-bishop': [move([0, 1, 3, 4], 'translateY(-1px)')],
  'chess-king': [move([0, 1, 3, 4, 5], 'translateY(-1px)')],
  'chess-knight': [move([0, 2, 3], 'translateY(-1px)')],
  'chess-pawn': [move([0, 1, 3], 'translateY(-1px)')],
  'chess-queen': [move([0, 1, 3], 'translateY(-1px)')],
  'chess-rook': [move([0, 2], 'translateY(-1px)')],
};
