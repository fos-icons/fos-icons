import { optimize } from 'svgo';
import { parseParts } from './animate-core.mjs';
import { scopeArtworkIds } from './animate-modifiers.mjs';
import { catalogEasing } from './catalog-motion.mjs';
import { wifiSignal } from './wifi-motion.mjs';

export const directionCategories = ['Arrows', 'Communication'];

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
const writeThrough = [{ type: 'draw', parts: [0], dur: 2.6, span: .63, ease: 'linear' }];
const rollAnnotation = {
  'annotation-7': { digits: [[1]], window: [7, 7.25, 10, 7.25] },
  'annotation-24': { digits: [[1], [2]], window: [7, 7.25, 10, 7.25] },
};

const buildingWindows = {
  building: [[3, 5, 10], [4, 6, 8], [7, 9, 11]],
  'building-apartment': [[3, 5, 7], [4, 6, 10], [8, 9]],
  'building-office': [[4, 7, 10], [5, 8, 11], [6, 9]],
  'building-store': [[8]],
  buildings: [[4, 7, 8], [5, 6, 9], [10, 11, 12]],
};
const switchLights = (groups) => groups.map((parts, i) => frames(parts, {
  '0%,100%': 'opacity:1',
  [`${14 + i * 18}%`]: 'opacity:0',
  [`${42 + i * 18}%`]: 'opacity:1',
}, { ease: 'steps(1)' }));

const buildingDetails = {
  barn: [0], bridge: [0], castle: [0], factory: [0],
  fence: [0], hotel: [0], monument: [0], school: [0], stadium: [0], tent: [0],
  warehouse: [0], 'water-tower': [0],
};

// Straight-style arrows added 2026-12-07: the arrow moves or draws, its anchor (bar, dot, frame, arc) stays.
function straightArrow(name, all) {
  const dir = (/-(up-left|up-right|down-left|down-right|up|down|left|right)(?:-|$)/.exec(name) || [])[1];
  const pen = (rest) => [accent([0], { span: .63 }), { ...mark(rest), delay: .32 }];
  let m = /^arrow-autofit-(up|down|left|right|height|width)$/.exec(name);
  if (m) return m[1] === 'height' || m[1] === 'width' ? trace([1, 2, 3]) : [follow([1, 2], m[1], .9)];
  if (/^arrow-(up|down|left|right)-dashed$/.test(name)) return [follow([0, 1], dir, .9), ...sequence([3, 2])];
  if (/^arrow-move-(up|down|left|right)-x$/.test(name)) return [follow([0, 1], dir, .9), mark([2, 3])];
  if (/^arrow-move-/.test(name)) return [follow([0, 1], dir, .9)];
  if (/^arrow-ramp-/.test(name)) return trace(all);
  if (/^arrow-(up|right)-tail$/.test(name)) return [follow(all, dir, .9)];
  if (/^arrow-(up|right|up-left|up-right)-(bar|circle|square|rhombus|from-arc|to-arc)$/.test(name)) return [follow([0, 1], dir, .9)];
  if (/^arrow-(rotary|roundabout|sharp-turn|wave)-|^arrow-zig-zag$/.test(name)) return pen(all.slice(1));
  if (/^arrows-(cross|diff|double-|diagonal-minimize)/.test(name)) return [accent(all.filter((i) => i % 2 === 0)), { ...mark(all.filter((i) => i % 2)), delay: .32 }];
  return undefined;
}

function navigation(name, all) {
  const straight = straightArrow(name, all);
  if (straight) return straight;
  if (Object.hasOwn(buildingWindows, name)) return switchLights(buildingWindows[name]);
  let match = /^arrow-(block|circle-broken|circle|square)-(down|left|right|up)(?:-(left|right))?$/.exec(name);
  if (match) {
    const [, frame, axis, diagonal] = match;
    const fixed = frame === 'block' ? 0 : frame === 'circle-broken' ? 2 : 1;
    return [follow(all.slice(fixed), diagonal ? `${axis}-${diagonal}` : axis, fixed ? 1.25 : 1.05)];
  }
  match = /^arrow-block-(down|left|right|up)-lines$/.exec(name);
  if (match) return [follow([0], match[1], 1.05)];
  match = /^arrow-(up|right|down|left)-to-line$/.exec(name);
  if (match) return [follow([0, 1], match[1], 1.4)];
  match = /^arrows-(up|right|down|left)$/.exec(name);
  if (match) return [[0, 1], [2, 3]].map((parts, i) => ({ ...follow(parts, match[1], 1.05), delay: i * .15 }));
  if (/^arrow-(turn|uturn)-/.test(name)) return [accent([0], { span: .63 }), { ...mark(all.slice(1)), delay: .32 }];

  const motion = {

    // Lucide gap batch 1 (2026-12-23): anchors (frame, bar, dot, axis) stay; arrows travel.
    'arrow-circle-out-down-left': [follow([1, 2], 'down-left', 1)],
    'arrow-circle-out-down-right': [follow([1, 2], 'down-right', 1)],
    'arrow-circle-out-up-left': [follow([1, 2], 'up-left', 1)],
    'arrow-circle-out-up-right': [follow([1, 2], 'up-right', 1)],
    'arrow-square-out-down-left': [follow([1, 2], 'down-left', 1)],
    'arrow-square-out-down-right': [follow([1, 2], 'down-right', 1)],
    'arrow-square-out-up-left': [follow([1, 2], 'up-left', 1)],
    'arrow-down-from-line': [follow([1, 2], 'down', 1.2)],
    'arrow-left-from-line': [follow([1, 2], 'left', 1.2)],
    'arrow-right-from-line': [follow([1, 2], 'right', 1.2)],
    'arrow-up-from-line': [follow([1, 2], 'up', 1.2)],
    'arrows-up-from-line': [[1, 2], [3, 4]].map((parts, i) => ({ ...follow(parts, 'up', 1.05), delay: i * .15 })),
    'arrow-down-to-dot': [follow([0, 1], 'down', .9)],
    'arrow-up-from-dot': [follow([0, 1], 'up', .9)],
    import: [follow([0, 1], 'down', .9)],
    'arrow-square-down-enter': [follow([2, 3], 'down', 1)],
    'arrow-square-down-exit': [follow([2, 3], 'down', 1)],
    'arrow-square-down-left-enter': [follow([2, 3], 'down-left', 1)],
    'arrow-square-down-right-enter': [follow([2, 3], 'down-right', 1)],
    'arrow-square-left-enter': [follow([2, 3], 'left', 1)],
    'arrow-square-left-exit': [follow([2, 3], 'left', 1)],
    'arrow-square-right-enter': [follow([2, 3], 'right', 1)],
    'arrow-square-right-exit': [follow([2, 3], 'right', 1)],
    'arrow-square-up-enter': [follow([2, 3], 'up', 1)],
    'arrow-square-up-exit': [follow([2, 3], 'up', 1)],
    'arrow-square-up-left-enter': [follow([2, 3], 'up-left', 1)],
    'arrow-square-up-right-enter': [follow([2, 3], 'up-right', 1)],
    'arrows-from-axis-horizontal': opposing([1, 2], [3, 4], 'up', 'down', .9),
    'carets-from-axis-dashed-horizontal': opposing([0], [1], 'up', 'down', .8),
    'carets-from-axis-dashed-vertical': opposing([0], [1], 'left', 'right', .8),
    'carets-from-axis-horizontal': opposing([0], [1], 'up', 'down', .8),
    'carets-from-axis-vertical': opposing([0], [1], 'left', 'right', .8),
    'carets-to-axis-horizontal': opposing([0], [1], 'down', 'up', .8),
    'chevrons-from-axis-dashed-horizontal': opposing([0], [1], 'up', 'down', .8),
    'chevrons-from-axis-dashed-vertical': opposing([0], [1], 'left', 'right', .8),
    'chevrons-from-axis-horizontal': opposing([0], [1], 'up', 'down', .8),
    'chevrons-from-axis-vertical': opposing([0], [1], 'left', 'right', .8),
    'chevron-first': [follow([0], 'left', .9)],
    'chevron-last': [follow([0], 'right', .9)],
    'chevrons-circle-left': [[2], [1]].map((parts, i) => ({ ...follow(parts, 'left', .8), delay: i * .15 })),
    'chevrons-circle-right': [[2], [1]].map((parts, i) => ({ ...follow(parts, 'right', .8), delay: i * .15 })),
    'chevrons-circle-up': [[2], [1]].map((parts, i) => ({ ...follow(parts, 'up', .8), delay: i * .15 })),
    'chevrons-square-right': [[2], [1]].map((parts, i) => ({ ...follow(parts, 'right', .8), delay: i * .15 })),
    'chevrons-square-up': [[2], [1]].map((parts, i) => ({ ...follow(parts, 'up', .8), delay: i * .15 })),
    'chevrons-down-up-offset': opposing([0], [1], 'down', 'up', .8),
    'chevrons-right-left-offset': opposing([0], [1], 'left', 'right', .8),
    'chevrons-left-right-ellipsis': [...opposing([0], [1], 'left', 'right', .8), ...hopDots([2, 3, 4])],
    forward: [follow([0, 1], 'right', .9)],
    'circle-fading-arrow-up': [follow([6, 7], 'up', .9)],
    'iteration-ccw': [follow([1, 2], 'left', .9)],
    'iteration-cw': [follow([1, 2], 'right', .9)],
    'layer-arrow-down': [follow([1, 2], 'down', .9)],
    'layer-arrow-up': [follow([1, 2], 'up', .9)],
    'move-3d': trace([0, 1, 2], { span: .9 }),
    'move-horizontal': opposing([1], [2], 'left', 'right', .85),
    'move-vertical': opposing([1], [2], 'up', 'down', .85),
    'refresh-ccw-dot': [turn([0, 1, 2, 3], -22, [12, 12])],
    replace: sequence([1, 0]),
    'replace-all': sequence([1, 0]),
    'rotate-ccw-square': [turn(all, -22, [12, 12])],
    'rotate-cw-square': [turn(all, 22, [12, 12])],
    'rotate-cw-fading-clock': [turn([0, 1], 22, [12, 12]), ...sequence([3, 4, 5])],
    'stairs-arrow-down-left': [follow([1, 2], 'down-left', .9)],
    'stairs-arrow-up-right': [follow([1, 2], 'up-right', .9)],
    'trending-up-down': trace([0, 2]),
    'unfold-horizontal': opposing([0], [1], 'left', 'right', .85),

    // Fluent batch (2026-12-10)
    'arrow-squares-up-right': [follow([2, 3], 'up-right', 1)],
    bed: [go([0], 0, -.6)],
    broom: [turn(all, 10, [18.9, 3.2])],
    'building-government': trace([4, 5, 6, 7]),
    'caret-down': [follow(all, 'down', .8)],
    'caret-left': [follow(all, 'left', .8)],
    'caret-right': [follow(all, 'right', .8)],
    'caret-up': [follow(all, 'up', .8)],
    elevator: opposing([1], [2], 'up', 'down', .7),
    'globe-americas': [turn(all, 10, [12, 12])],
    'repeat-off': [mark([0, 1, 2, 3]), accent([4])],
    'repeat-one': [...trace([0, 2, 1, 3]), mark([4, 5])],
    'shuffle-off': [mark([0, 1, 2, 3, 4]), accent([5])],
    signpost: [turn([0], 4, [12, 5.75])],
    'signpost-double': [turn([0], 4, [12, 5]), { ...turn([1], -4, [12, 11.25]), delay: .2 }],
    sofa: [go([1], 0, -.5)],
    toilet: trace([1]),
    'washing-machine': [...sequence([2, 3]), accent([5])],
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
      go([1, 2], .72, .72), go([3, 4], -.72, .72),
      go([5, 6], .72, -.72), go([7, 8], -.72, -.72),
    ],
    'arrows-triangle': trace([0, 1, 2, 3, 4, 5]),
    'arrows-vertical': trace([0, 1, 2], { reverse: [1] }),
    'arrows-vertical-circle': trace([1, 2, 3]),
    'arrows-vertical-square': trace([1, 2, 3]),
    'beach-umbrella': [turn(all, 5, [12, 19])],
    'building-bank': trace([3, 5, 6, 7, 4], { span: .84, retract: .93 }),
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
    flag: [frames([1], {
      '0%,12%,75%,100%': 'transform:none',
      '23%,51%': 'transform:skewY(-7deg)',
      '36%,63%': 'transform:skewY(5deg)',
    }, { origin: [4.796, 8] })],
    home: trace([0]),
    'home-cabin': trace([0, 8]),
    'home-database': [follow([2], 'up', .7)],
    'home-door': trace([2, 3, 4]),
    'home-garage': [follow([3], 'up', 1.05)],
    'home-open': trace([1]),
    'home-signal': [...sequence([2, 3, 4])],
    'home-smile': trace([2]),
    'home-user': trace([2, 3]),
    'home-wifi': wifiSignal([4, 3, 2]),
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
  'annotation-check': [0], 'annotation-dismiss': [0, 1, 2, 3],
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

    // Fluent batch (2026-12-10)
    'address-book': [...sequence([4, 5, 6]), go([2, 3], 0, -.5)],
    'bell-snooze': trace([2]),
    broadcast: sequence([0, 1, 2, 3]),
    dialpad: hopDots([1, 4, 7]),
    'face-angry': [blink([1, 2]), go([3, 4], 0, .4)],
    'face-surprised': [blink([1, 2]), go([3], 0, .5)],
    fax: sequence([4, 5, 6]),
    'heart-broken': opposing([0], [1], 'left', 'right', .6),
    mailbox: [turn([3], -25, [15.25, 11.15])],
    messages: bubbles(0, 1),
    newspaper: trace([2, 3, 4]),
    'reply-all': [go(all, -1, 0)],
    reply: [go(all, -1, 0)],
    'user-fold': [go([1, 2], 0, -.6)],
    'walkie-talkie': sequence([2, 3, 4]),
    annotation: [go([0], 0, -.85)],
    lectern: [accent([4]), { ...mark([2]), delay: .32 }],
    'annotation-alert': [accent([0]), mark([2])],
    'annotation-info': [mark([2]), { ...accent([0]), delay: .28 }],
    'annotation-question': [accent([0]), { ...mark([2]), delay: .39 }],
    'at-sign': writeThrough,
    'bell-minus': trace([2]),
    'bell-off': [accent([2]), mark([0, 1])],
    'bell-plus': trace([2, 3, 4, 5]),
    'face-content': [blink([1, 2]), accent([3])],
    'face-frown': [go([3], 0, .75), blink([1, 2])],
    'face-happy': [frames([3], {
      '0%,12%,75%,100%': 'transform:none',
      '25%,50%': 'transform:translateY(-.95px)',
      '37%,61%': 'transform:translateY(.58px)',
    })],
    'face-neutral': [blink([1, 2])],
    'face-sad': [go([3], 0, .7), blink([1, 2]), ...(all.length > 4 ? [mark(all.slice(4))] : [])],
    'face-smile': [blink([1, 2]), accent([3])],
    'face-wink': [blink([2]), accent([3])],
    'head-profile': trace([1]),
    'head-profile-man': trace([4]),
    'head-profile-woman': trace([1]),
    inbox: trace([0]),
    'inbox-full': [[2, 10], [3, 22]].map(([part, start]) => frames([part], {
      '0%,100%': 'transform:none;opacity:1',
      [`${start}%`]: 'transform:none;opacity:1',
      [`${start + 13}%`]: 'transform:translateY(7px);opacity:0',
      [`${start + 17}%`]: 'transform:translateY(7px);opacity:1',
      [`${start + 38}%,88%`]: 'transform:none;opacity:1',
    })),
    'mail-letter': [frames([1, 2, 4, 5], {
      '0%,10%,76%,100%': 'transform:none',
      '24%': 'transform:translateY(3.8px)',
      '39%,51%': 'transform:translateY(-1px)',
    })],
    'mail-open': trace([3, 0]),
    megaphone: [turn([0], -6, [12, 12]), ...(all.length > 1 ? [accent(all.slice(1))] : [])],
    'message-alert-circle': [accent([0]), mark([2])],
    'message-alert-square': [accent([0]), mark([2])],
    'message-chat-circle': bubbles(0, 1),
    'message-chat-square': bubbles(0, 1),
    'message-check-side': trace([1]),
    'message-circle': [go([0], 0, -.9)],
    'message-dots-circle': hopDots([1, 2, 3]),
    'message-dots-square': hopDots([1, 2, 3]),
    'message-heart-side': [mark([1])],
    'message-info-side': [accent([1]), mark([2])],
    'message-question-circle': [accent([0]), { ...mark([2]), delay: .39 }],
    'message-question-square': [accent([1]), { ...mark([2]), delay: .39 }],
    'message-side': [go([0], 0, -.9)],
    'message-smile-circle': [accent([0]), blink([2, 3])],
    'message-smile-square': [accent([1]), blink([2, 3])],
    'message-square': [go([0], 0, -.9)],
    'message-text-side': trace([1, 2, 3]),
    'messages-side': bubbles(0, 1),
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
    team: [go([5], 0, -.85), { ...go([2, 3], 0, -.6), delay: .2 }],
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
    voicemail: writeThrough,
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
  if (Object.hasOwn(rollAnnotation, name)) return { svg: regular, motions: [], roll: rollAnnotation[name] };
  // The merged arrow has two source paths rotated around the center.
  const svg = name === 'arrow-merge'
    ? optimize(regular, { plugins: [{ name: 'convertPathData', params: { applyTransforms: true, applyTransformsStroked: true } }] }).data
    : penPaths[name] ? singleStroke(regular, penPaths[name]) : regular;
  const parts = parseParts(svg, { split: true });
  const all = parts.map((_, i) => i);
  const motions = category === 'Arrows' ? navigation(name, all) : communication(name, all);
  if (!motions?.length || motions.some(({ parts: indices, type }) => !indices.length
    || indices.some((index) => !parts[index] || (type === 'draw' && !/\bstroke=/.test(parts[index].attrs))))) {
    throw new Error(`Missing or invalid ${category} motion for ${name}`);
  }
  return { svg, motions };
}

// Keep the Regular contours, but order them the way a pen would draw them.
const penPaths = {
  'at-sign': 'M271.403 360.479V363.12C271.403 357.838 263.48 358.718 263.48 364C263.48 369.282 270.962 368.402 271.403 363.12V364.88C271.109 366.641 271.696 367.521 273.163 367.521C278.445 367.521 277.565 356.077 267.881 356.077C257.317 356.077 256.437 371.923 267.881 371.923C270.346 371.923 272.308 371.348 273.766 370.197',
  voicemail: 'M198.375 3823.75C196.304 3823.75 194.625 3822.07 194.625 3820C194.625 3817.93 196.304 3816.25 198.375 3816.25C200.446 3816.25 202.125 3817.93 202.125 3820C202.125 3822.07 200.446 3823.75 198.375 3823.75H209.625C211.696 3823.75 213.375 3822.07 213.375 3820C213.375 3817.93 211.696 3816.25 209.625 3816.25C207.554 3816.25 205.875 3817.93 205.875 3820C205.875 3822.07 207.554 3823.75 209.625 3823.75',
};

function singleStroke(svg, d) {
  const [part] = parseParts(svg);
  return `<svg><path ${part.attrs} d="${d}" transform="translate(${part.translate.join(' ')})"/></svg>`;
}

export function clipPaper(svg, name) {
  const isInbox = name === 'inbox-full';
  const isBill = name === 'bill-tag';
  const prefix = `fa-${name}`;
  const parts = new Set((isBill ? [1, 2, 3] : isInbox ? [2, 3] : [1, 2, 4, 5]).map((part) => `${prefix}-${part}`));
  const window = isBill ? { y: '4.2', width: '24', height: '19.8' } : { width: '24', height: isInbox ? '12.3' : '10.15' };
  const element = (name, attributes, children = []) => ({ type: 'element', name, attributes, children });
  return `${optimize(svg, { plugins: [{
    name: 'clip-paper',
    fn(root) {
      const drawing = root.children.find((node) => node.name === 'svg');
      const pages = drawing.children.filter((node) => parts.has(node.attributes?.class));
      if (pages.length !== parts.size) throw new Error(`${name}: unexpected paper parts`);
      drawing.children = drawing.children.filter((node) => !pages.includes(node));
      const id = `${prefix}-slot`;
      drawing.children.splice(1, 0,
        element('defs', {}, [element('clipPath', { id }, [element('rect', window)])]),
        element('g', { 'clip-path': `url(#${id})` }, pages));
    },
  }] }).data}\n`;
}

// The pen route changes a join on the @ and voicemail glyphs. Keep the exact
// Regular drawing as the still/hold pose; show the continuous route only while writing.
export function holdPenDrawing(svg, regular, name) {
  const prefix = `fa-${name}`;
  const still = regular.trim().replace(/^<svg\b[^>]*>/, '').replace(/<\/svg>$/, '');
  const pen = `.${prefix}-0{opacity:0;animation:${prefix}-m0-0 ${penDuration} linear infinite,${prefix}-pen ${penDuration} steps(1) infinite}`;
  const rest = `.${prefix}-1{animation:${prefix}-still ${penDuration} steps(1) infinite}`;
  const switchPoses = `@keyframes ${prefix}-pen{0%{opacity:1}63%,100%{opacity:0}}@keyframes ${prefix}-still{0%{opacity:0}63%,100%{opacity:1}}`;
  // The draw compiler emits one rule for the one path. Replace its shorthand
  // to add the pen visibility animation without changing the trace itself.
  return svg.replace(new RegExp(`\\.${prefix}-0\\{[^}]+\\}`), pen.replace('{opacity:0;', '{stroke-dasharray:1;opacity:0;'))
    .replace('</style>', `${rest}${switchPoses}</style>`)
    .replace('</svg>', `<g class="${prefix}-1">${still}</g></svg>`);
}

const penDuration = 'calc(2.6s / clamp(0.1,var(--fos-animation-speed,1),10))';
