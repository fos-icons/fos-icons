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
  // Lucide gap batch 6: the page or folder stays; its content draws in.
  'clipboard-clock': [draw([2, 3])],
  'clipboard-type': [draw([2, 3])],
  'file-alert': [draw([2, 3])],
  'file-axis-3d': [draw([2, 3])],
  'file-bar-chart-2': [draw([2, 3, 4])],
  'file-box': [draw([2, 3, 4, 5])],
  'file-chart-line': [draw([2])],
  'file-chart-pie': [draw([2, 3])],
  'file-clock': [draw([2, 3])],
  'file-diff': [draw([2, 3, 4])],
  'file-digit': [draw([2, 3])],
  'file-image': [draw([2, 3])],
  'file-play': [draw([2])],
  'file-scan': [draw([2, 3, 4, 5, 6])],
  'file-signal': [draw([2, 3, 4])],
  'file-sliders': [draw([2, 3, 4, 5])],
  'file-terminal': [draw([2, 3])],
  'file-type': [draw([2, 3])],
  'file-type-2': [draw([3, 4, 5])],
  'file-badge': [pose([2], 'rotate(-8deg)', { origin: [6.25, 16.8] })],
  'file-volume': [draw([2, 3, 4])],
  'folder-bookmark': [draw([1])],
  'folder-box': [draw([1, 2, 3, 4])],
  'folder-clock': [draw([1, 2])],
  'folder-closed': [draw([1])],
  'folder-git': [draw([1, 2, 3])],
  'folder-git-2': [draw([2, 3, 4, 5])],
  'folder-heart': [draw([1])],
  'folder-input': [pose([2, 3], 'translate(.8px,0)')],
  'folder-kanban': [draw([1, 2, 3])],
  'folder-network': [draw([1, 2, 3])],
  'folder-output': [pose([2, 3], 'translate(-.8px,0)')],
  'folder-root': [draw([1, 2])],
  'folder-tree': [draw([2, 3])],
  'library-square': [draw([1, 2, 3])],
  'notebook-text': [draw([5, 6, 7])],
  'notepad-text': [draw([4, 5, 6])],
  'notepad-text-dashed': [draw([15, 16, 17])],
  'sticky-notes': [pose([2], 'translate(.5px,-.5px)')],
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
