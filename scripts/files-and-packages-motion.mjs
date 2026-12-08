import { spring } from 'motion';

const draw = (parts, { span = .63, reverse, dur = 2.15 } = {}) => ({
  type: 'draw', parts, dur, span, retract: .96, ...(reverse && { reverse }),
});
const pose = (parts, peak, { origin, dur = 2.1, ease = 'cubic-bezier(.22,1,.36,1)', at = '28%,38%' } = {}) => ({
  type: 'keyframes', parts, dur, origin, ease,
  frames: { '0%,7%,65%,100%': 'transform:none', [at]: `transform:${peak}` },
});

function flap(part, origin, angle) {
  const springTo = (from, to) => spring({ keyframes: [from, to], stiffness: 260, damping: 29 });
  const frames = { '0%,8%,66%,100%': 'transform:rotate(0deg)' };
  const sample = (curve, start, span) => {
    for (let i = 1; i <= 8; i++) {
      const value = i === 8 ? curve.next(650).value : curve.next(56 * i).value;
      frames[`${start + span * i / 8}%`] = `transform:rotate(${Number(value.toFixed(3))}deg)`;
    }
  };
  sample(springTo(0, angle), 8, 22);
  frames['39%'] = `transform:rotate(${angle}deg)`;
  sample(springTo(angle, 0), 39, 23);
  return { type: 'keyframes', parts: [part], dur: 2.3, origin, ease: 'linear', frames };
}

export const filesAndPackagesMotion = {
  attachment: [draw([0, 1])],
  'book-bookmark': [draw([4], { reverse: [4] })],
  'bookmark-block': [draw([1, 2])],
  'bookmark-off': [draw([1])],
  'bookmark-square': [draw([1])],
  'bookmark-x': [draw([1, 2])],
  bookmarks: [pose([1], 'translate(.55px,-.65px)')],
  box: [draw([1, 2, 3, 4], { span: .68 })],
  clipboard: [draw([1])],
  files: [draw([3, 4])],
  folder: [draw([0], { span: .68 })],
  'folder-open': [pose([1], 'rotate(-5deg)', { origin: [5.486, 19.91] })],
  note: [draw([1], { reverse: [1] })],
  package: [draw([2, 1, 3, 4], { span: .76, reverse: [1, 3], dur: 2.3 })],
  'package-open': [flap(1, [4.5, 10], -10), flap(2, [19.5, 10], 10), draw([3], { span: .54, dur: 2.3 })],
  'package-search': [pose([4, 5], 'translate(.85px,-.55px)')],
  'package-x': [draw([4, 5, 6, 7], { reverse: [6] })],
  paperclip: [draw([0], { span: .74 })],
  'sticker-circle': [draw([1], { reverse: [1] })],
  'sticker-square': [draw([1], { reverse: [1] })],
};
