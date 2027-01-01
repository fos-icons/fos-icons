import { parseParts } from './animate-core.mjs';

const range = (from, end) => Array.from({ length: end - from }, (_, i) => from + i);
const fade = (parts, start, peak, end, dur = 2.15) => ({
  type: 'keyframes', parts, dur, ease: 'cubic-bezier(.22,1,.36,1)',
  frames: { [`0%,${start}%`]: 'opacity:1', [`${peak}%`]: 'opacity:.1', [`${end}%,100%`]: 'opacity:1' },
});
const letters = {
  ab: [2, 1, 3, 4], ad: [2, 1, 4, 3], bc: [1, 2, 3], do: [2, 1, 3], ed: [1, 3, 2],
  no: [1, 2, 3], ok: [1, 2, 3, 4], on: [1, 2, 3], xy: [1, 2, 3, 4],
};
const filledGreek = new Set(['beta', 'phi', 'psi', 'xi', 'zeta']);
const reversedGreek = { mu: [0] };
const timing = 'cubic-bezier(.28,.55,.5,1)';
const writtenGlyphs = new Set([
  'ampersand', 'ampersands', 'asterism', 'braces-sigma', 'case-lower', 'case-upper', 'copyleft', 'creative-commons',
  'divide-circle', 'divide-square', 'dot-square', 'equal-approximately', 'equal-approximately-not', 'equal-square',
  'exclamation-mark', 'function-square', 'ligature', 'numbers', 'option', 'parentheses', 'radical', 'regex', 'section',
  'square-radical', 'tally-1', 'tally-2', 'tally-3', 'tally-4', 'tally-5', 'whole-word', 'x-line-top',
]);
const framedGlyphs = new Set(['copyleft', 'creative-commons', 'dot-square', 'function-square', 'square-radical']);

function writeInk(parts, { span = 64, reverse = [], dur = 2.15 } = {}) {
  const at = (i) => `${Number((span * i / parts.length).toFixed(3))}%`;
  return parts.map((part, i) => {
    const direction = reverse.includes([part].flat()[0]) ? -1 : 1;
    // Give the stroke a head start while hidden so its first visible mark is not a round cap.
    const dash = (offset, opacity) => `stroke-dasharray:1 2;stroke-dashoffset:${direction * offset};opacity:${opacity}`;
    return {
      type: 'keyframes', parts: [part].flat(), dur, ease: timing,
      frames: {
        [i ? `0%,${at(i)}` : '0%']: dash(1.08, 0),
        [at(i + .19)]: dash(.82, 0),
        [at(i + .29)]: dash(.73, 1),
        [`${at(i + 1)},100%`]: dash(0, 1),
      },
    };
  });
}

export function characterMotion(name, svg) {
  const shape = /-(?:square|circle)$/.test(name);
  const greek = /^greek-([a-z]+)(?:-circle|-square)?$/.exec(name);
  const pair = /^letters-([a-z]{2})(-off)?$/.exec(name);
  const star = /^asterisk(?:-(8|12))?-(?:square|circle)$/.exec(name);
  const filledLetter = greek && filledGreek.has(greek[1]) && !/stroke=/.test(parseParts(svg).at(-1)?.attrs ?? '');
  // The letters of an off icon are one filled shape: splitting it would paint the counters solid.
  const split = !filledLetter && !pair?.[2];
  const parts = parseParts(svg, { split });
  let motions;
  if (filledLetter) {
    if (parts.length !== Number(shape) + 1) throw new Error(`${name}: expected a single filled letter`);
    motions = [{
      type: 'keyframes', parts: [Number(shape)], dur: 2.15, ease: 'cubic-bezier(.22,1,.36,1)',
      frames: {
        '0%,5%': 'clip-path:inset(0 0 61% 0) view-box;opacity:0',
        '22%': 'clip-path:inset(0 0 42% 0) view-box;opacity:1',
        '59%,100%': 'clip-path:inset(0 0 0 0) view-box;opacity:1',
      },
    }];
  } else if (greek) {
    const start = Number(shape);
    motions = writeInk(range(start, parts.length), { reverse: (reversedGreek[greek[1]] ?? []).map((part) => part + start) });
  } else if (pair?.[2]) {
    motions = writeInk([parts.length - 1], { span: 52, dur: 1.95 });
  } else if (pair && Object.hasOwn(letters, pair[1])) {
    motions = writeInk(letters[pair[1]], { span: 69 });
  } else if (star) {
    const spokes = Number(star[1] ?? 6);
    motions = [{ type: 'spin', parts: range(1, parts.length), deg: 360 / spokes, hold: .65, dur: 1.7 }];
  } else if (/^hash-(?:square|circle)$/.test(name)) {
    // The source breaks strokes at crossings. Animate the fragments in complete pen-stroke groups.
    if (parts.length !== 13) throw new Error(`${name}: unexpected hash geometry`);
    motions = [[1, 2, 5], [8, 9, 11], [3, 4, 10], [6, 7, 12]]
      .map((group, i) => fade(group, 4 + 9 * i, 10 + 9 * i, 40 + 9 * i, 2));
  } else if (/^percent-(?:burst|square)$/.test(name)) {
    motions = [...writeInk([1], { span: 51 }), fade([2], 8, 16, 44), fade([3], 24, 32, 65)];
  } else if (/^letter-[a-z](?:-circle|-square)?$/.test(name) || writtenGlyphs.has(name)) {
    // Lucide gap (2026-12-23): the frame holds while the glyph writes in, stroke by stroke.
    const start = shape || framedGlyphs.has(name) ? 1 : 0;
    const ink = range(start, parts.length);
    const groups = Array.from({ length: Math.min(8, ink.length) }, (_, g, n = Math.min(8, ink.length)) =>
      ink.slice(Math.floor(g * ink.length / n), Math.floor((g + 1) * ink.length / n)));
    motions = writeInk(groups, { span: Math.min(69, 30 + 9 * groups.length) });
  } else {
    throw new Error(`${name}: missing Characters motion`);
  }
  return { split, motions };
}
