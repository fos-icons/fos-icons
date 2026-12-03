import { optimize } from 'svgo';
import { parseParts } from './animate-core.mjs';
import { scopeArtworkIds } from './animate-modifiers.mjs';
import { catalogEasing } from './catalog-motion.mjs';

export const directionCategories = ['Navigation', 'Communication'];

const dur = 2.4;
const ease = 'cubic-bezier(.26,.65,.38,1)';
const frames = (parts, values, options) => ({ type: 'keyframes', parts, dur, ease, frames: values, ...options });
const accent = (parts, { span = .68, retract = .83, reverse, delay } = {}) => ({
  type: 'draw', parts, dur, span, retract, ...(reverse && { reverse }), ...(delay && { delay }),
});
const trace = (parts, options) => [accent(parts, options)];
const go = (parts, x, y, { peak = '35%,46%', start = 10, end = 74 } = {}) => frames(parts, {
  [`0%,${start}%,${end}%,100%`]: 'transform:none', [peak]: `transform:translate(${x}px,${y}px)`,
});
const turn = (parts, angle, origin) => frames(parts, {
  '0%,12%,75%,100%': 'transform:none', '36%,47%': `transform:rotate(${angle}deg)`,
}, { origin });
const mark = (parts) => frames(parts, {
  '0%,12%,74%,100%': 'opacity:1', '26%,40%': 'opacity:.22',
});
const hopDots = (parts) => parts.map((part, i) => go([part], 0, -.85, {
  start: 9 + i * 10, peak: `${22 + i * 10}%,${28 + i * 10}%`, end: 42 + i * 10,
}));
const sequence = (parts) => parts.map((part, i) => frames([part], {
  '0%,75%,100%': 'opacity:1', [`${8 + i * 11}%,${15 + i * 11}%`]: 'opacity:.25',
  [`${27 + i * 11}%`]: 'opacity:1',
}));
const arrive = (parts) => frames(parts, {
  '0%,12%,74%,100%': 'transform:none', '27%': 'transform:translateY(-1.6px)', '43%,55%': 'transform:none',
});

const vectors = {
  down: [0, 1], left: [-1, 0], right: [1, 0], up: [0, -1],
  'down-left': [-.71, .71], 'down-right': [.71, .71], 'up-left': [-.71, -.71], 'up-right': [.71, -.71],
};
const follow = (parts, direction, distance) => {
  const [x, y] = vectors[direction];
  return go(parts, x * distance, y * distance);
};
const opposing = (a, b, first, second, distance = 1) => [follow(a, first, distance), follow(b, second, distance)];
const approach = (part, dx, dy) => go([part], dx, dy);

const buildingDetails = {
  barn: [0], bridge: [0], building: [0], 'building-apartment': [0], 'building-bank': [0],
  'building-office': [0], 'building-store': [0], buildings: [0], castle: [0], factory: [0],
  fence: [0], hotel: [0], monument: [0], school: [0], stadium: [0], tent: [0],
  warehouse: [0], 'water-tower': [0],
};

function navigation(name, all) {
  let match = /^arrow-(block|circle-broken|circle|square)-(down|left|right|up)(?:-(left|right))?$/.exec(name);
  if (match) {
    const [, frame, axis, diagonal] = match;
    const fixed = frame === 'block' ? 0 : frame === 'circle-broken' ? 2 : 1;
    return [follow(all.slice(fixed), diagonal ? `${axis}-${diagonal}` : axis, fixed ? 1.25 : 1.05)];
  }
  match = /^arrow-(up|right|down|left)-to-line$/.exec(name);
  if (match) return [follow([0, 1], match[1], 1.4)];
  match = /^arrows-(up|right|down|left)$/.exec(name);
  if (match) return [[0, 1], [2, 3]].map((parts, i) => ({ ...follow(parts, match[1], 1.05), delay: i * .15 }));
  if (/^arrow-(turn|uturn)-/.test(name)) return [accent([0], { span: .63 }), { ...mark(all.slice(1)), delay: .32 }];

  const motion = {
    anchor: [turn(all, 8, [12, 5.5])],
    'arrow-enter': [follow([1, 2], 'right', 1.4)],
    'arrow-exit': [follow([1, 2], 'right', 1.4)],
    'arrow-merge': trace([1, 0, 2], { reverse: [0] }),
    'arrow-split': trace([0, 1, 2, 3]),
    'arrow-sort-down': [follow([0, 1], 'down', .85), ...sequence([2, 3, 4])],
    'arrow-sort-up': [follow([0, 1], 'up', .85), ...sequence([4, 3, 2])],
    'arrow-wave-right': [accent([0]), follow(all.slice(1), 'right', .75)],
    'arrows-diagonal': [follow(all, 'up-right', .8)],
    'arrows-diagonal-reverse': [follow(all, 'up-left', .8)],
    'arrows-diagonal-square': [follow(all.slice(1), 'up-right', .9)],
    'arrows-fit-horizontal': opposing([3], [4], 'left', 'right', .85),
    'arrows-fit-vertical': opposing([3], [4], 'up', 'down', .85),
    'arrows-horizontal': trace([0, 1, 2], { reverse: [1] }),
    'arrows-swap-horizontal': opposing([0, 1], [2, 3], 'right', 'left'),
    'arrows-swap-vertical': opposing([0, 1], [2, 3], 'down', 'up'),
    'arrows-swap-vertical-circle': opposing([1, 3], [2, 4], 'down', 'up'),
    'arrows-swap-vertical-square': opposing([1, 3], [2, 4], 'down', 'up'),
    'arrows-to-circle': [
      approach(1, .85, .85), approach(2, -.85, .85), approach(3, .85, -.85), approach(4, -.85, -.85),
      ...sequence([5, 6, 8, 7]),
    ],
    'arrows-triangle': trace([0, 1, 2, 3, 4, 5]),
    'arrows-vertical': trace([0, 1, 2], { reverse: [1] }),
    'arrows-vertical-circle': trace([1, 2, 3]),
    'arrows-vertical-square': trace([1, 2, 3]),
    'beach-umbrella': [turn(all, 5, [12, 19])],
    collapse: opposing([0, 2], [1, 3], 'down-right', 'up-left'),
    'collapse-circle': opposing([1, 3], [2, 4], 'down-right', 'up-left'),
    'collapse-circle-reverse': opposing([1, 3], [2, 4], 'up-left', 'down-right'),
    'collapse-dot': [
      ...opposing([0, 4], [3, 7], 'down-right', 'up-left'),
      ...opposing([1, 5], [2, 6], 'down-left', 'up-right'),
    ],
    'collapse-four': [
      ...opposing([0, 4], [1, 5], 'down-right', 'up-left'),
      ...opposing([2, 6], [3, 7], 'down-left', 'up-right'),
    ],
    'collapse-reverse': opposing([0, 2], [1, 3], 'up-left', 'down-right'),
    'collapse-square': opposing([1, 3], [2, 4], 'down-right', 'up-left'),
    'collapse-square-reverse': opposing([1, 3], [2, 4], 'up-left', 'down-right'),
    'compass-square': [turn([1], 24, [12, 12])],
    door: trace([0]),
    expand: opposing([0, 2], [1, 3], 'up-left', 'down-right'),
    flag: trace([0]),
    home: trace([0]),
    'home-cabin': trace([0, 13]),
    'home-door': trace([2, 3, 4]),
    'home-open': trace([1]),
    'home-signal': [...sequence([2, 3, 4])],
    'home-smile': trace([2]),
    'home-user': trace([1, 2]),
    'home-wifi': sequence([4, 3, 2]),
    lighthouse: [mark([4, 5]), { ...mark([6, 7]), delay: .26 }],
    map: trace([3, 1]),
    'marker-pin': [arrive(all)],
    'marker-pin-add': [arrive(all)],
    move: trace([0, 1, 2, 3, 4, 5, 6, 7], { span: .94 }),
    'navigation-pointer': [follow(all, 'up-right', 1.35)],
    'navigation-pointer-off': [mark([0, 1]), accent([2])],
    pin: [arrive(all)],
    redo: trace([0, 1]),
    'refresh-off': [mark([0, 1, 2, 3]), accent([4])],
    repeat: trace([0, 2, 1, 3]),
    'resize-horizontal': opposing([1], [2], 'left', 'right', .85),
    'resize-vertical': opposing([1], [2], 'up', 'down', .85),
    'rotate-clockwise': [turn(all, 22, [12, 12])],
    'rotate-counterclockwise': [turn(all, -22, [12, 12])],
    route: [mark([0]), { ...accent([2], { reverse: [2] }), delay: .16 }, { ...mark([1]), delay: .61 }],
    shuffle: trace([1, 2, 4, 0, 3]),
    'trend-down': trace([0, 1]),
    'trend-up': trace([0, 1]),
    undo: trace([0, 1]),
    unpin: [accent([7]), mark([0, 1, 2, 3, 4, 5, 6])],
  }[name];
  return motion ?? (Object.hasOwn(buildingDetails, name) ? trace(buildingDetails[name]) : undefined);
}

const marks = {
  'annotation-24': [1, 2], 'annotation-7': [1], 'annotation-check': [0], 'annotation-dismiss': [0, 1, 2, 3],
  'annotation-heart': [1], 'annotation-plus': [0, 1, 2, 3],
  'message-check-circle': [0], 'message-check-square': [0],
  'message-dismiss-circle': [0, 1], 'message-dismiss-square': [0, 1, 2, 3],
  'message-heart-circle': [1], 'message-heart-square': [1],
  'message-plus-circle': [0, 1], 'message-plus-square': [0, 1, 2, 3],
  'message-text-circle': [0, 1], 'message-text-square': [0, 1],
  'phone-dismiss': [1, 2, 3, 4], 'phone-plus': [1, 2, 3, 4],
};
const bubbles = (a, b) => [go([a], -.7, .55), go([b], .7, -.55, { start: 28, peak: '54%,64%', end: 86 })];
const blink = (parts) => frames(parts, {
  '0%,25%,45%,100%': 'opacity:1', '33%,36%': 'opacity:.12',
});
const fly = (parts, x, y) => frames(parts, {
  '0%,12%,78%,100%': 'transform:none;opacity:1',
  '21%': `transform:translate(${-x * .35}px,${-y * .35}px);opacity:1`,
  '48%': `transform:translate(${x}px,${y}px);opacity:0`,
  '49%': `transform:translate(${-x * .55}px,${-y * .55}px);opacity:0`,
}, { ease: 'cubic-bezier(.47,0,.35,1)' });

function communication(name, all) {
  if (Object.hasOwn(marks, name)) return trace(marks[name]);
  return {
    annotation: [go([0], 0, -.85)],
    'annotation-alert': [accent([0]), mark([2])],
    'annotation-info': [mark([2]), { ...accent([0]), delay: .28 }],
    'annotation-question': [accent([0]), { ...mark([2]), delay: .39 }],
    'at-sign': trace([0]),
    'bell-minus': trace([2]),
    'bell-off': [accent([2]), mark([0, 1])],
    'bell-plus': trace([2, 3, 4, 5]),
    'face-content': [blink([1, 2]), accent([3])],
    'face-frown': [go([3], 0, .75), blink([1, 2])],
    'face-happy': trace([1, 2, 3]),
    'face-neutral': [blink([1, 2])],
    'face-sad': [go([3], 0, .7), blink([1, 2]), ...(all.length > 4 ? [mark(all.slice(4))] : [])],
    'face-smile': [blink([1, 2]), accent([3])],
    'face-wink': [blink([2]), accent([3])],
    'head-profile': trace([1]),
    'head-profile-man': trace([4]),
    'head-profile-woman': trace([1]),
    inbox: trace([0]),
    'inbox-full': trace([2, 3], { span: .73 }),
    'mail-letter': [accent([5]), accent([3], { span: .5, delay: .46 })],
    'mail-open': trace([3, 0]),
    megaphone: [turn([0], -6, [12, 12]), ...(all.length > 1 ? [accent(all.slice(1))] : [])],
    'message-alert-circle': [accent([0]), mark([2])],
    'message-alert-square': [accent([0]), mark([2])],
    'message-chat-circle': bubbles(0, 1),
    'message-chat-square': bubbles(0, 1),
    'message-circle': [go([0], 0, -.9)],
    'message-dots-circle': hopDots([1, 2, 3]),
    'message-dots-square': hopDots([1, 2, 3]),
    'message-question-circle': [accent([0]), { ...mark([2]), delay: .39 }],
    'message-question-square': [accent([1]), { ...mark([2]), delay: .39 }],
    'message-smile-circle': [accent([0]), blink([2, 3])],
    'message-smile-square': [accent([1]), blink([2, 3])],
    'message-square': [go([0], 0, -.9)],
    'person-burst': sequence(all.slice(1)),
    phone: [turn([0], -9, [8, 17])],
    'phone-hang-up': [go(all, 0, 1.2)],
    'phone-in': [follow([1], 'down-left', .9)],
    'phone-incoming': [follow([1, 2], 'down-left', .9)],
    'phone-missed': [follow([1], 'up-left', .8), accent([2])],
    'phone-out': [follow([1], 'up-right', .9)],
    'phone-outgoing': [follow([1, 2], 'up-right', .9)],
    'phone-pause': sequence([1, 2]),
    'phone-ringing': [turn(all.slice(2), -8, [8, 17]), ...sequence([1, 0])],
    'send-folded': [fly(all, 2.1, -2.1)],
    'send-right': [fly(all, 3.2, 0)],
    'send-up': [fly(all, 0, -3.2)],
    sms: trace(all.slice(1), { span: .82 }),
    user: [go([0], 0, -.85)],
    'user-badge': trace([1, 2]),
    'user-circle': [go([1], 0, -.75)],
    'user-focus': [
      ...opposing([0], [2], 'down-right', 'up-left'),
      ...opposing([1], [3], 'down-left', 'up-right'),
    ],
    'user-headset': [accent([3]), { ...mark([4, 5]), delay: .43 }],
    'user-identity': trace([0, 1]),
    'user-square': [go([1], 0, -.75)],
    'user-voice': sequence([2, 3]),
    users: trace(all.slice(2)),
    voicemail: [accent([2]), mark([0]), { ...mark([1]), delay: .38 }],
  }[name];
}

// Keep the masked house fixed; only the two foreground profile paths move.
function animateHomeProfile(svg) {
  const prefix = 'fa-home-profile';
  return `${optimize(svg, { plugins: [{
    name: 'animate-home-profile',
    fn(root) {
      const drawing = root.children.find((node) => node.name === 'svg');
      const group = drawing?.children.find((node) => node.name === 'g');
      const badge = group?.children.filter((node) => node.name === 'path');
      if (badge?.length !== 2) throw new Error('home-profile: expected two foreground badge paths');
      scopeArtworkIds(drawing, prefix);
      drawing.attributes.class = prefix;
      badge.forEach((part) => { part.attributes.class = `${prefix}-0`; });
      const timing = catalogEasing('home-profile', { ease }, ease);
      const css = `.${prefix}-0{animation:${prefix}-ack calc(${dur}s / clamp(0.1,var(--fos-animation-speed,1),10)) ${ease} infinite;animation-timing-function:${timing}}`
        + `@keyframes ${prefix}-ack{0%,12%,72%,100%{transform:none}32%,44%{transform:translateY(-.7px)}}`
        + `@media (prefers-reduced-motion:reduce){.${prefix} *{animation:none!important}}`;
      drawing.children.unshift({ type: 'element', name: 'style', attributes: {}, children: [{ type: 'text', value: css }] });
    },
  }] }).data}\n`;
}

export function directionMotion(name, category, regular) {
  if (name === 'home-profile') return { artwork: animateHomeProfile(regular) };
  // The merged arrow has two source paths rotated around the center.
  const svg = name === 'arrow-merge'
    ? optimize(regular, { plugins: [{ name: 'convertPathData', params: { applyTransforms: true, applyTransformsStroked: true } }] }).data
    : regular;
  const parts = parseParts(svg, { split: true });
  const all = parts.map((_, i) => i);
  const motions = category === 'Navigation' ? navigation(name, all) : communication(name, all);
  if (!motions?.length || motions.some(({ parts: indices, type }) => !indices.length
    || indices.some((index) => !parts[index] || (type === 'draw' && !/\bstroke=/.test(parts[index].attrs))))) {
    throw new Error(`Missing or invalid ${category} motion for ${name}`);
  }
  return { svg, motions };
}
