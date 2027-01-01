/**
 * Pure animation compiler for Fos icons: no Node or DOM APIs, so the same
 * file runs in scripts/animate.mjs and, copied verbatim by the website sync,
 * in the fosicons.com MCP server. See scripts/animate.mjs for the rules every
 * output follows.
 */
export const MOTION_TYPES = ['draw', 'reveal', 'spin', 'pulse', 'swing', 'nudge', 'travel', 'fade', 'twinkle', 'blink', 'flicker', 'keyframes'];
const EASE = 'cubic-bezier(.65,0,.35,1)';
const NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const num = (n) => {
  if (typeof n !== 'number' || !Number.isFinite(n) || Math.abs(n) > 1e6) throw new Error(`Invalid number: ${n}`);
  return String(Math.round(n * 1000) / 1000);
};
// Caller-supplied CSS (keyframes and easing) lands inside <style>: allow only
// the properties a motion needs, and nothing that could close the block.
const FRAME_KEY_RE = /^(?:from|to|\d{1,3}(?:\.\d+)?%)(?:\s*,\s*(?:from|to|\d{1,3}(?:\.\d+)?%))*$/;
const DECL_RE = /^(?:transform|opacity|stroke-dasharray|stroke-dashoffset)\s*:\s*[-\w\s.,()%+]+$/;
const INSET_RE = /^clip-path:inset\((?:0|100%|\d{1,2}(?:\.\d+)?%)(?: (?:0|100%|\d{1,2}(?:\.\d+)?%)){0,3}\) view-box$/;
const EASE_RE = /^(?:linear|ease|ease-in|ease-out|ease-in-out|cubic-bezier\(\s*-?[\d.]+\s*(?:,\s*-?[\d.]+\s*){3}\)|steps\(\d{1,3}(?:,\s*(?:start|end|jump-\w+))?\))$/;
function safeFrames(frames) {
  if (!frames || typeof frames !== 'object' || Array.isArray(frames)) throw new Error('keyframes needs a frames object');
  const out = {};
  for (const [at, decl] of Object.entries(frames)) {
    if (!FRAME_KEY_RE.test(at.trim())) throw new Error(`Invalid keyframe selector: ${at}`);
    const decls = String(decl).split(';').map((d) => d.trim()).filter(Boolean);
    for (const d of decls) if (!DECL_RE.test(d) && !INSET_RE.test(d)) throw new Error(`Unsupported keyframe declaration: ${d}`);
    out[at.trim()] = decls.join(';');
  }
  return out;
}
const pct = (f) => `${num(f * 100)}%`;
const px = ([x, y]) => `${num(x)}px ${num(y)}px`;

// A composed preset (scripts/compose_svg.py at 24px): the base drawing clipped
// by the modifier's clearance, then the badge in its own nested <svg>.
const PRESET_RE = /^<defs><clipPath id="([\w-]+)" clipPathUnits="userSpaceOnUse"><path fill-rule="(evenodd|nonzero)" d="([-\d.+,\sAaCcEeHhLlMmQqSsTtVvZz]+)" clip-rule="\2"\/><\/clipPath><\/defs><g clip-path="url\(#\1\)"><svg width="24" height="24" fill="none" viewBox="0 0 24 24">([\s\S]*?)<\/svg><\/g><svg width="(\d+(?:\.\d+)?)" height="(\d+(?:\.\d+)?)" x="(-?[\d.]+)" y="(-?[\d.]+)"[^>]*viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)">([\s\S]*?)<\/svg>$/;
const STENCIL_RE = /^<defs><mask id="([\w-]+)"[^<>]*><rect[^<>]*\/><svg[^<>]*>(?:<(?:path|rect|circle)[^<>]*\/>)+<\/svg><\/mask><\/defs><g mask="url\(#\1\)">(?:<(?:path|rect|circle)[^<>]*\/>)+<\/g>$/;
const STENCIL_ATTR = /^(?:id|mask|width|height|x|y|viewBox|fill|fill-rule|clip-rule|mask-type|maskContentUnits|maskUnits|stroke(?:-width|-linecap|-linejoin)?|d|rx|ry|cx|cy|r)$/;

/**
 * Split an icon's SVG into drawable parts, each with its absolute translate.
 * Preset parts keep their clearance: base parts carry `clip` (the clip path
 * data), and the badge's paths follow as separate parts placed at the badge.
 */
export function parseParts(svg, { split = false } = {}) {
  const body = svg.trim().replace(/^<svg\b[^>]*>/, '').replace(/<\/svg>$/, '');
  const preset = PRESET_RE.exec(body);
  if (preset) {
    const [, , clipRule, clip, base, w, h, x, y, vw, vh, badge] = preset;
    if (Number(w) !== Number(vw) || Number(h) !== Number(vh)) throw new Error('Unsupported artwork: scaled preset badge');
    const wrap = (inner) => `<svg>${inner}</svg>`;
    const stencil = STENCIL_RE.exec(badge);
    if (stencil) {
      for (const [, attributes] of badge.matchAll(/<[a-zA-Z]+([^<>]*?)\/?>/g)) {
        const left = attributes.replace(/\s+([\w-]+)="[-\w.\s#(),+]*"/g, (attr, key) => STENCIL_ATTR.test(key) ? '' : attr);
        if (left.trim()) throw new Error('Unsupported stencil badge attributes');
      }
    }
    // A cutout and its painted badge travel together; separating the paths would lose the mask.
    const badgeParts = stencil ? [{
      d: '', attrs: '', translate: [Number(x), Number(y)],
      stencil: { markup: badge, id: stencil[1], width: w, height: h },
    }] : parseParts(wrap(badge), { split }).map((p) => ({
      ...p, translate: [p.translate[0] + Number(x), p.translate[1] + Number(y)],
    }));
    return [
      ...parseParts(wrap(base), { split }).map((p) => ({ ...p, clip, clipRule })),
      ...badgeParts,
    ];
  }
  let outer = [0, 0];
  let inner = body;
  const group = /^<g transform="translate\(([-\d.]+)(?:[ ,]([-\d.]+))?\)">([\s\S]*)<\/g>$/.exec(body);
  if (group) {
    outer = [Number(group[1]), Number(group[2] ?? 0)];
    inner = group[3];
  }
  const drawing = /<(path|circle|rect)\b([^>]*)\/>/g;
  const shapes = [...inner.matchAll(drawing)];
  const leftover = inner.replace(drawing, '');
  if (!shapes.length || leftover.trim()) throw new Error('Unsupported artwork: only paths, circles and rectangles, optionally in one translated group');
  const parts = [];
  for (const [, tag, attrs] of shapes) {
    const own = /\stransform="translate\(([-\d.]+)(?:[ ,]([-\d.]+))?\)"/.exec(attrs);
    if (/\stransform="(?!translate\()/.test(attrs)) throw new Error('Unsupported transform');
    const tx = outer[0] + Number(own?.[1] ?? 0);
    const ty = outer[1] + Number(own?.[2] ?? 0);
    let d;
    let rest;
    const readNumber = (name, fallback = NaN) => {
      const attr = new RegExp(`\\s${name}="([^"]*)"`).exec(attrs)?.[1];
      return attr === undefined ? fallback : /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(attr) ? Number(attr) : NaN;
    };
    if (tag === 'circle') {
      const [x, y, r] = ['cx', 'cy', 'r'].map((key) => readNumber(key));
      if (![x, y, r].every(Number.isFinite) || r <= 0) throw new Error('Unsupported circle geometry');
      d = `M${num(x + r)} ${num(y)}A${num(r)} ${num(r)} 0 1 1 ${num(x - r)} ${num(y)}A${num(r)} ${num(r)} 0 1 1 ${num(x + r)} ${num(y)}Z`;
      rest = attrs.replace(/\s(?:cx|cy|r|transform)="[^"]*"/g, '').trim();
    } else if (tag === 'rect') {
      const x = readNumber('x', 0);
      const y = readNumber('y', 0);
      const w = readNumber('width');
      const h = readNumber('height');
      const rx = readNumber('rx', readNumber('ry', 0));
      const ry = readNumber('ry', rx);
      if (![x, y, w, h, rx, ry].every(Number.isFinite) || w <= 0 || h <= 0 || rx < 0 || ry < 0) {
        throw new Error('Unsupported rectangle geometry');
      }
      const a = Math.min(rx, w / 2);
      const b = Math.min(ry, h / 2);
      const arc = (cx, cy) => `A${num(a)} ${num(b)} 0 0 1 ${num(cx)} ${num(cy)}`;
      d = a && b
        ? `M${num(x + a)} ${num(y)}H${num(x + w - a)}${arc(x + w, y + b)}V${num(y + h - b)}${arc(x + w - a, y + h)}H${num(x + a)}${arc(x, y + h - b)}V${num(y + b)}${arc(x + a, y)}Z`
        : `M${num(x)} ${num(y)}H${num(x + w)}V${num(y + h)}H${num(x)}Z`;
      rest = attrs.replace(/\s(?:x|y|width|height|rx|ry|transform)="[^"]*"/g, '').trim();
    } else {
      d = /\sd="([^"]+)"/.exec(attrs)?.[1];
      if (!d) throw new Error('Unsupported path geometry');
      rest = attrs.replace(/\s(?:d|transform)="[^"]*"/g, '').trim();
    }
    const pieces = split ? d.split(/(?=M)/).map((s) => s.trim()).filter(Boolean) : [d];
    for (const piece of pieces) parts.push({ attrs: rest, d: piece, translate: [tx, ty] });
  }
  return parts;
}

/**
 * Compile one motion into CSS. Every preset reduces to keyframes whose
 * omitted 0%/100% frames fall back to the rest pose.
 */
function compileMotion(motion, sel, key, playback, name) {
  if (!motion || typeof motion !== 'object') throw new Error('Each motion must be an object');
  const parts = motion.parts ?? [];
  if (!Array.isArray(parts) || !parts.length) throw new Error(`${motion.type}: parts must list at least one part`);
  const dur = motion.dur ?? 1.6;
  if (!(dur > 0 && dur <= 60)) throw new Error('dur must be between 0 and 60 seconds');
  if (motion.ease !== undefined && !EASE_RE.test(String(motion.ease))) throw new Error(`Invalid easing: ${motion.ease}`);
  if (motion.origin !== undefined && !(Array.isArray(motion.origin) && motion.origin.length === 2)) throw new Error('origin must be [x, y]');
  const origin = motion.origin ?? [12, 12];
  const delay = motion.delay ?? 0;
  /** The animation shorthand; `fallback` is the preset's own easing when the motion sets none. */
  const sec = (seconds) => playback.speed
    ? `calc(${num(seconds)}s / clamp(0.1,var(--fos-animation-speed,1),10))`
    : `${num(seconds)}s`;
  const loop = (key, fallback = EASE, forcedEase) => {
    const ease = forcedEase ?? motion.ease ?? fallback;
    const sampled = playback.easing?.(name, motion, ease);
    return `animation:${key} ${sec(dur)} ${ease} ${delay ? `${sec(delay)} ` : ''}infinite`
      + (sampled ? `;animation-timing-function:${sampled}` : '');
  };
  const box = (o = origin) => `transform-box:view-box;transform-origin:${px(o)};`;
  const fmt = (obj) => Object.entries(obj).map(([at, decl]) => `${at}{${decl}}`).join('');
  const block = (selector, f, rule) => `${selector}{${rule}}@keyframes ${key}{${fmt(f)}}`;
  const all = parts.map(sel).join(',');

  switch (motion.type) {
    case 'draw': {
      // Parts draw one after another within the first `span` of the cycle.
      const span = motion.span ?? 0.5;
      const retract = motion.retract;
      if (retract !== undefined && !(typeof retract === 'number' && retract > 0 && retract < 1)) {
        throw new Error('draw retract must be a fraction between 0 and 1 (exclusive)');
      }
      const reverse = new Set(motion.reverse ?? []);
      return parts.map((p, k) => {
        const a = (k * span) / parts.length;
        const b = ((k + 1) * span) / parts.length;
        const start = reverse.has(p) ? -1 : 1;
        if (retract !== undefined) {
          // Keep the full stroke outside the tracing interval, including reduced motion.
          const dash = 'stroke-dasharray:1 2;stroke-dashoffset:';
          const f = {
            [`0%${a ? `,${pct(a)}` : ''}`]: `${dash}0`,
            [pct(a + (b - a) * .38)]: `${dash}${num(start * retract)}`,
            [`${pct(b)}${b < 1 ? ',100%' : ''}`]: `${dash}0`,
          };
          return `${sel(p)}{${loop(`${key}-${k}`)}}@keyframes ${key}-${k}{${fmt(f)}}`;
        }
        const f = { [`0%${a ? `,${pct(a)}` : ''}`]: `stroke-dashoffset:${start}`, [`${pct(b)},100%`]: 'stroke-dashoffset:0' };
        return block(sel(p), f, `stroke-dasharray:1;${loop(`${key}-${k}`)}`).replace(`@keyframes ${key}{`, `@keyframes ${key}-${k}{`);
      }).join('');
    }
    case 'reveal': {
      // Parts appear one after another (0 → all), then hold until the loop restarts.
      const span = motion.span ?? 0.6;
      return parts.map((p, k) => {
        const a = (k * span) / parts.length;
        const b = a + (span / parts.length) * 0.6;
        const f = { [`0%${a ? `,${pct(a)}` : ''}`]: 'opacity:0', [`${pct(b)},100%`]: 'opacity:1' };
        return `${sel(p)}{${loop(`${key}-${k}`, 'ease-out')}}@keyframes ${key}-${k}{${fmt(f)}}`;
      }).join('');
    }
    case 'spin': {
      // Rotate by `deg` then rest for `hold` of the cycle; pick a symmetric `deg` for a seamless loop.
      const hold = motion.hold ?? 0;
      if (motion.steps !== undefined && !(Number.isInteger(motion.steps) && motion.steps > 0 && motion.steps <= 60)) throw new Error('steps must be 1-60');
      const steps = motion.steps ? `steps(${motion.steps})` : null;
      const f = { '0%': 'transform:rotate(0)', [`${pct(1 - hold)}${hold ? ',100%' : ''}`]: `transform:rotate(${num(motion.deg ?? 360)}deg)` };
      return block(all, f, box() + loop(key, hold ? EASE : 'linear', steps));
    }
    case 'pulse': {
      const s = motion.scale ?? 1.14;
      const f = { '12%': `transform:scale(${num(s)})`, '26%': `transform:scale(${num(1 + (s - 1) * 0.45)})`, '40%': 'transform:none' };
      return block(all, f, box() + loop(key, 'ease-in-out'));
    }
    case 'swing': {
      const deg = motion.deg ?? 14;
      const f = {
        '10%': `transform:rotate(${num(deg)}deg)`, '20%': `transform:rotate(${num(-deg * 0.85)}deg)`,
        '30%': `transform:rotate(${num(deg * 0.55)}deg)`, '40%': `transform:rotate(${num(-deg * 0.3)}deg)`, '50%': 'transform:none',
      };
      return block(all, f, box() + loop(key, 'ease-in-out'));
    }
    case 'nudge': {
      const f = { '50%': `transform:translate(${num(motion.x ?? 0)}px,${num(motion.y ?? 0)}px)` };
      return block(all, f, loop(key));
    }
    case 'travel': {
      // Leave along (x, y), then re-enter from the opposite side.
      const x = motion.x ?? 0;
      const y = motion.y ?? 0;
      const f = {
        '40%': `transform:translate(${num(x)}px,${num(y)}px);opacity:0`,
        '41%': `transform:translate(${num(-x)}px,${num(-y)}px);opacity:0`,
        '80%,100%': 'transform:none;opacity:1',
      };
      return block(all, f, loop(key));
    }
    case 'fade': {
      // A wave of dimming across parts, in the order listed.
      const stagger = motion.stagger ?? 0.15;
      const f = { '25%': `opacity:${num(motion.min ?? 0.2)}` };
      return `${all}{${loop(key, 'ease-in-out')}}@keyframes ${key}{${fmt(f)}}`
        + parts.map((p, k) => (k ? `${sel(p)}{animation-delay:${sec(delay + k * stagger)}}` : '')).join('');
    }
    case 'twinkle': {
      const stagger = motion.stagger ?? 0.25;
      const origins = motion.origins ?? parts.map(() => origin);
      const f = { '30%': `transform:scale(${num(motion.scale ?? 0.5)})`, '60%': 'transform:none' };
      return `${all}{transform-box:view-box;${loop(key, 'ease-in-out')}}@keyframes ${key}{${fmt(f)}}`
        + parts.map((p, k) => `${sel(p)}{transform-origin:${px(origins[k])}${k ? `;animation-delay:${sec(delay + k * stagger)}` : ''}}`).join('');
    }
    case 'blink': {
      const f = { '0%,12%': 'opacity:1', '16%,19%': 'opacity:0', '26%,100%': 'opacity:1' };
      return block(all, f, loop(key, 'ease-in-out'));
    }
    case 'flicker': {
      const f = { '10%': 'opacity:.2', '20%': 'opacity:1', '30%': 'opacity:.4', '40%': 'opacity:1' };
      return block(all, f, loop(key, 'linear'));
    }
    case 'keyframes': {
      // Escape hatch: explicit frames (rest pose implied at 0%/100% unless given).
      const stagger = motion.stagger ?? 0;
      // `base` is the parts' resting style, for parts hidden at rest (it must be the rest pose).
      const frames = safeFrames(motion.frames);
      const base = motion.base === undefined ? '' : `${Object.values(safeFrames({ '0%': motion.base }))[0]};`;
      const usesTransform = [...Object.values(frames), base].some((v) => v.includes('transform'));
      return block(all, frames, (usesTransform ? box() : '') + base + loop(key))
        + (stagger ? parts.map((p, k) => (k ? `${sel(p)}{animation-delay:${sec(delay + k * stagger)}}` : '')).join('') : '');
    }
    default:
      throw new Error(`Unknown motion type: ${motion.type}`);
  }
}

const COORD = '(-?(?:\\d+(?:\\.\\d+)?|\\.\\d+))';
const RAIL = new RegExp(`^M\\s*${COORD}[ ,]+${COORD}\\s*([HVL])\\s*${COORD}(?:[ ,]+${COORD})?\\s*$`);

function sliderMotions(name, parts, { rail, knob, axis = 'x', distance, dur, delay }) {
  const dimension = axis === 'x' ? 0 : axis === 'y' ? 1 : -1;
  const fail = (reason) => { throw new Error(`${name}: ${reason}`); };
  if (dimension < 0 || !Array.isArray(rail) || rail.length !== 2
    || new Set([...rail, knob]).size !== 3
    || ![...rail, knob].every((i) => Number.isInteger(i) && parts[i] && !parts[i].clip && !parts[i].stencil)
    || !Number.isFinite(distance) || distance === 0) fail('invalid slider parts, axis or distance');
  const rails = rail.map((i) => {
    const part = parts[i];
    const m = RAIL.exec(part.d);
    if (!m || !/\bstroke="/.test(part.attrs) || /\bstroke-dash/.test(part.attrs)) fail('slider rails must be straight, solid strokes');
    const [, x, y, command, a, b] = m;
    if ((command === 'L') !== (b !== undefined)) fail('invalid slider rail endpoint');
    const start = [Number(x), Number(y)];
    const end = command === 'H' ? [Number(a), start[1]] : command === 'V' ? [start[0], Number(a)] : [Number(a), Number(b)];
    const fixed = 1 - dimension;
    if (start[fixed] !== end[fixed]) fail('slider rail is not aligned with its axis');
    const [lo, hi] = [start[dimension], end[dimension]].sort((a, b) => a - b);
    return { i, part, lo, hi, cross: start[fixed] };
  });
  const [low, high] = rails;
  if (low.cross !== high.cross || low.part.translate.some((n, i) => n !== high.part.translate[i])
    || low.lo >= low.hi || low.hi >= high.lo || high.lo >= high.hi
    || low.hi + distance <= low.lo || high.lo + distance >= high.hi) fail('slider travel must stay between aligned rails');

  const common = { type: 'keyframes', dur: dur ?? 2.2, delay };
  const frames = (base, peak) => ({ '0%,36%,100%': base, '14%,19%': peak });
  const length = high.hi - low.lo;
  // Dash each rail from its fixed outer end so the moving endpoints keep their original round caps.
  return [
    { ...common, parts: [knob], frames: frames('transform:none', `transform:translate${axis.toUpperCase()}(${num(distance)}px)`) },
    ...rails.map(({ i, part, cross }, side) => {
      const start = side ? high.hi : low.lo;
      const end = side ? low.lo : high.hi;
      const point = dimension === 0 ? `${num(start)} ${num(cross)}` : `${num(cross)} ${num(start)}`;
      part.d = `M${point}${dimension === 0 ? 'H' : 'V'}${num(end)}`;
      part.attrs += ' stroke-dasharray="1 2"';
      const offset = (delta) => {
        const visible = side ? high.hi - (high.lo + delta) : low.hi + delta - low.lo;
        return `stroke-dashoffset:${Number((1 - visible / length).toFixed(7))}`;
      };
      return { ...common, parts: [i], base: offset(0), frames: frames(offset(0), offset(distance)) };
    }),
  ];
}

/**
 * Animate one icon. `svg` is the source artwork (Regular `spec.source`, or
 * the icon itself); `extras` maps each icon in `spec.add` to its artwork.
 * `playback` is an optional build policy. Its easing callback returns trusted CSS.
 */
export function animateSvg(name, svg, spec, extras = {}, playback = {}) {
  if (!NAME_RE.test(name)) throw new Error(`Invalid name: ${name}`);
  if (!spec || !Array.isArray(spec.motions) || spec.motions.length > 8) throw new Error('motions must be an array of at most 8');
  const parts = parseParts(svg, spec);
  // `cuts` ({ part: commandIndex }) splits a part before one of its absolute
  // commands, so one stroke can move as two (a clock's hands). The drawing is
  // unchanged: the second piece starts where the first ends.
  for (const [at, index] of Object.entries(spec.cuts ?? {}).sort((x, y) => Number(y[0]) - Number(x[0]))) {
    const part = parts[Number(at)];
    if (!part) throw new Error(`${name}: no part ${at} to cut`);
    if (part.stencil) throw new Error(`${name}: cannot cut a stencil badge`);
    const commands = part.d.match(/[A-Za-z][^A-Za-z]*/g);
    if (!Number.isInteger(index) || index < 1 || index >= commands.length) throw new Error(`${name}: bad cut ${at}:${index}`);
    if (commands.slice(0, index + 1).some((c) => c[0] !== c[0].toUpperCase())) throw new Error(`${name}: cuts need absolute commands`);
    const prev = commands[index - 1];
    const coords = prev.slice(1).trim().split(/[\s,]+/).map(Number);
    if (!'MLCSQT'.includes(prev[0]) || coords.length < 2) throw new Error(`${name}: cut ${at}:${index} must follow M, L, C, S, Q or T`);
    const point = coords.slice(-2).join(' ');
    const tail = commands.slice(index);
    if (/^Z$/i.test(tail.at(-1)?.trim())) {
      // The new subpath starts at the cut, but must close to the original start.
      const start = commands[0].slice(1).trim().split(/[\s,]+/).map(Number);
      if (commands[0][0] !== 'M' || start.length !== 2 || !start.every(Number.isFinite)
        || tail.slice(0, -1).some((command) => /^\s*[MmZz]/.test(command))) {
        throw new Error(`${name}: cuts on closed strokes need a single absolute move`);
      }
      tail[tail.length - 1] = `L${start.join(' ')}`;
    }
    parts.splice(Number(at), 1,
      { ...part, d: commands.slice(0, index).join('').trim() },
      { ...part, d: `M${point}${tail.join('').trim()}` });
  }
  for (const extra of spec.add ?? []) {
    if (!extras[extra.icon]) throw new Error(`${name}: missing artwork for added icon ${extra.icon}`);
    const from = parseParts(extras[extra.icon], extra);
    for (const i of extra.parts) {
      if (!from[i]) throw new Error(`${name}: ${extra.icon} has no part ${i}`);
      parts.push(from[i]);
    }
  }
  const prefix = `fa-${name}`;
  const motions = [...spec.motions];
  const label = spec.letterBadge;
  const letterParts = new Set(Array.isArray(label?.letters) ? label.letters.flat() : []);
  if (label) {
    const back = parts[label.background];
    if (!back || back.clip || back.stencil || !/^fill="currentColor"(?: fill-rule="evenodd")?$/.test(back.attrs)
      || !Array.isArray(label.letters) || !label.letters.length
      || label.letters.some((letter) => !Array.isArray(letter) || !letter.length)
      || letterParts.has(label.background) || letterParts.size !== label.letters.flat().length
      || [...letterParts].some((i) => !Number.isInteger(i) || !parts[i] || parts[i].clip || parts[i].stencil
        || parts[i].attrs !== back.attrs || parts[i].translate.some((v, j) => v !== back.translate[j]))) {
      throw new Error(`${name}: letter badge needs a solid background and distinct letter contours at the same origin`);
    }
    // The counters travel with their letter. Only the knockout moves, not the badge.
    for (const [i, letter] of label.letters.entries()) {
      motions.push({
        type: 'keyframes', parts: [letter[0]], dur: 2, delay: i * .082, ease: 'cubic-bezier(.22,1,.36,1)',
        frames: { '0%,10%': 'transform:none', '22%,25%': 'transform:translateY(-1.35px);opacity:.2', '44%,100%': 'transform:none;opacity:1' },
      });
    }
  }
  if (spec.sliders !== undefined) {
    if (!Array.isArray(spec.sliders) || spec.sliders.length > 3) throw new Error(`${name}: expected at most three sliders`);
    const indexes = spec.sliders.flatMap(({ rail, knob }) => [...(Array.isArray(rail) ? rail : []), knob]);
    if (new Set(indexes).size !== indexes.length || motions.some((motion) => motion.parts?.some((i) => indexes.includes(i)))) {
      throw new Error(`${name}: slider parts cannot share another motion`);
    }
    for (const slider of spec.sliders) motions.push(...sliderMotions(name, parts, slider));
  }
  let slot;
  const roll = spec.roll;
  if (roll) {
    const { digits, window } = roll;
    if (!Array.isArray(digits) || !digits.length || digits.some((group) => !Array.isArray(group) || !group.length)
      || new Set(digits.flat()).size !== digits.flat().length
      || !Array.isArray(window) || window.length !== 4
      || !window.every((n) => typeof n === 'number' && Number.isFinite(n) && n >= 0)
      || !window[2] || !window[3] || window[0] + window[2] > 24 || window[1] + window[3] > 24) {
      throw new Error(`${name}: roll needs distinct digit groups and an [x, y, width, height] window within the viewBox`);
    }
    const partCount = parts.length;
    const [x, y, width, height] = window.map(num);
    slot = `<clipPath id="${prefix}-roll" clipPathUnits="userSpaceOnUse"><rect x="${x}" y="${y}" width="${width}" height="${height}"/></clipPath>`;
    // Both rows travel down together through a fixed window; at the end the
    // identical, aligned copies swap so the original glyph is the rest pose.
    const down = `transform:translateY(${height}px)`;
    const up = `transform:translateY(-${height}px)`;
    for (const [index, digit] of digits.entries()) {
      const copies = digit.map((i) => {
        if (!Number.isInteger(i) || i < 0 || i >= partCount || parts[i].clip || parts[i].stencil) {
          throw new Error(`${name}: invalid roll part ${i}`);
        }
        parts[i] = { ...parts[i], roll: true };
        return parts.push(parts[i]) - 1;
      });
      const common = { type: 'keyframes', dur: roll.dur ?? 2.2, delay: index * 0.15, ease: 'cubic-bezier(.42,0,.24,1)' };
      motions.push(
        { ...common, parts: digit, frames: { '0%,18%': 'transform:none', '48%,100%': down } },
        { ...common, parts: copies, base: 'opacity:0', frames: { '0%,18%': `opacity:1;${up}`, '48%,100%': 'opacity:1;transform:none' } },
      );
    }
  }
  const sel = (i) => {
    if (!Number.isInteger(i) || i < 0 || i >= parts.length) throw new Error(`${name}: part ${i} out of range (0-${parts.length - 1})`);
    return `.${prefix}-${i}`;
  };
  const css = motions.map((m, i) => compileMotion(m, sel, `${prefix}-m${i}`, playback, name)).join('')
    + `@media (prefers-reduced-motion:reduce){.${prefix} *{animation:none!important}}`;
  const clipped = parts.find((p) => p.clip);
  const clearance = clipped
    ? `<clipPath id="${prefix}-clip" clipPathUnits="userSpaceOnUse"><path fill-rule="${clipped.clipRule}" clip-rule="${clipped.clipRule}" d="${clipped.clip}"/></clipPath>`
    : '';
  const labelMask = label ? `<mask id="${prefix}-letter-label" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24" mask-type="luminance"><rect width="24" height="24" fill="white"/>${label.letters.map((letter) => {
    const [x, y] = parts[letter[0]].translate;
    return `<g class="${prefix}-${letter[0]}"><path fill="black" fill-rule="evenodd" d="${letter.map((i) => parts[i].d).join(' ')}" transform="translate(${num(x)} ${num(y)})"/></g>`;
  }).join('')}</mask>` : '';
  const defs = clearance || slot || labelMask ? `<defs>${clearance}${slot ?? ''}${labelMask}</defs>` : '';
  const body = parts.map(({ attrs, d, translate: [x, y], clip: clipped, stencil, roll: rolling }, i) => {
    if (letterParts.has(i)) return '';
    if (stencil) {
      const { id, markup, width, height } = stencil;
      const scoped = markup.replace(`id="${id}"`, `id="${prefix}-${i}-stencil"`).replace(`url(#${id})`, `url(#${prefix}-${i}-stencil)`);
      return `<g class="${prefix}-${i}"><svg x="${num(x)}" y="${num(y)}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${scoped}</svg></g>`;
    }
    const t = x || y ? ` transform="translate(${num(x)} ${num(y)})"` : '';
    const c = clipped ? ` clip-path="url(#${prefix}-clip)"` : '';
    const mask = label?.background === i ? ` mask="url(#${prefix}-letter-label)"` : '';
    const glyph = `<g class="${prefix}-${i}"${c}${mask}><path pathLength="1" ${attrs} d="${d}"${t}/></g>`;
    return rolling ? `<g clip-path="url(#${prefix}-roll)">${glyph}</g>` : glyph;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" viewBox="0 0 24 24" class="${prefix}"><style>${css}</style>${defs}${body}</svg>\n`;
}
