import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { animateSvg, buildAnimated, loadSpec, parseParts } from '../scripts/animate.mjs';
import { buildStateful } from '../scripts/stateful-motion.mjs';
import { interfaceChoreography } from '../scripts/catalog-motion.mjs';
import { Resvg } from '@resvg/resvg-js';

const spec = await loadSpec();
const built = await buildAnimated();

test('every animated icon is generated and committed', async () => {
  assert.ok(Object.keys(spec.icons).length >= 20);
  for (const [name, svg] of Object.entries(built)) {
    assert.equal(await readFile(new URL(`../icons/animated/${name}.svg`, import.meta.url), 'utf8'), svg, `${name} is stale: npm run animate`);
  }
});

test('stateful Copy shares the loop geometry and holds its authored translated pose', async () => {
  const { copy } = buildStateful(built, spec);
  assert.equal(await readFile(new URL('../icons/stateful/copy.svg', import.meta.url), 'utf8'), copy);
  assert.match(copy, /data-state="active"\]\{--fos-active:1\}/);
  assert.match(copy, /data-state="inactive"\]\{--fos-active:0\}/);
  assert.match(copy, /translate\(calc\(-1px \* var\(--fos-active,0\)\),calc\(-1px \* var\(--fos-active,0\)\)\)/);
  assert.match(copy, /translate\(calc\(1px \* var\(--fos-active,0\)\),calc\(1px \* var\(--fos-active,0\)\)\)/);
  assert.match(copy, /prefers-reduced-motion:reduce/);
  assert.doesNotMatch(copy, /@keyframes|animation:/);
  const drawing = svg => svg.replace(/<style>.*?<\/style>/s, '').replaceAll('fa-copy-state', 'fa-copy');
  assert.equal(drawing(copy), drawing(built.copy));
  assert.match(built.copy, /infinite/);
});

test('styles are scoped to the icon, so several can share one page', () => {
  for (const [name, svg] of Object.entries(built)) {
    const css = /<style>([\s\S]*)<\/style>/.exec(svg)[1];
    const selectors = css.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^}]*\})*\}/g, '').replace(/@media[^{]*\{/g, '')
      .match(/(^|\})[^{}@]+(?=\{)/g).map((s) => s.replace(/^\}/, '').trim());
    for (const sel of selectors) {
      for (const part of sel.split(',')) assert.match(part.trim(), new RegExp(`^\\.fa-${name}(-\\d+){0,2}( \\*)?$`), `${name}: unscoped selector ${part}`);
    }
    for (const [, key] of css.matchAll(/@keyframes ([\w-]+)/g)) assert.ok(key.startsWith(`fa-${name}-`), `${name}: keyframes ${key}`);
    assert.ok(css.includes(`@media (prefers-reduced-motion:reduce){.fa-${name} *{animation:none!important}}`));
  }
});

test('the static drawing is the rest pose: same geometry as Regular', async () => {
  for (const name of Object.keys(spec.icons)) {
    if (spec.icons[name].add) continue; // borrows parts from other icons
    const regular = await readFile(new URL(`../icons/regular/${spec.icons[name].source ?? name}.svg`, import.meta.url), 'utf8');
    const joined = (parts) => parts.map((p) => `${p.translate}|${p.d}`).join(' ');
    const original = parseParts(regular);
    const animated = parseParts(regular, spec.icons[name]);
    const geometry = (parts) => parts.map((p) => p.d).join('').replace(/\s+(?=M)/g, '');
    assert.equal(geometry(animated), geometry(original), name);
    assert.ok(joined(animated));
  }
});

test('bad specs fail loudly', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke="currentColor" d="M1 1L2 2"/></svg>';
  assert.throws(() => animateSvg('x', svg, { motions: [{ type: 'spin', parts: [3] }] }), /out of range/);
  assert.throws(() => animateSvg('x', svg, { motions: [{ type: 'wobble', parts: [0] }] }), /Unknown motion/);
  assert.throws(() => animateSvg('Bad Name', svg, { motions: [] }), /Invalid name/);
  assert.throws(() => parseParts('<svg><circle cx="12" cy="8" r="0"/></svg>'), /Unsupported circle geometry/);
  assert.throws(() => parseParts('<svg><rect width="2" height="2" rx="50%"/></svg>'), /Unsupported rectangle geometry/);
});

test('unframed Pause retains both rounded bars as independent moving parts', () => {
  const svg = built.pause;
  assert.match(svg, /M7\.75 4\.5H9\.25A0\.75 0\.75/);
  assert.match(svg, /fa-pause-0\{[^}]*animation:fa-pause-m0 /);
  assert.match(svg, /fa-pause-1\{[^}]*animation:fa-pause-m1 /);
});

test('a filled circle stays one drawable part at its original center', () => {
  const svg = '<svg><g transform="translate(-2 -3)"><circle cx="14" cy="11.5" r=".625" fill="currentColor"/></g></svg>';
  assert.deepEqual(parseParts(svg, { split: true }), [{
    attrs: 'fill="currentColor"',
    d: 'M14.625 11.5A0.625 0.625 0 1 1 13.375 11.5A0.625 0.625 0 1 1 14.625 11.5Z',
    translate: [-2, -3],
  }]);
  const output = animateSvg('info-test', svg, { motions: [{ type: 'pulse', parts: [0], origin: [12, 8.5] }] });
  assert.match(output, /<path pathLength="1" fill="currentColor" d="M14\.625 [^"]+" transform="translate\(-2 -3\)"\/>/);
});

test('Modem reboots its power light before the Wi-Fi arcs return from inside out', () => {
  const svg = built.modem;
  assert.deepEqual([...svg.matchAll(/\.fa-modem-(\d+)\{animation:/g)].map(([, part]) => Number(part)), [6, 4, 3]);
  assert.match(svg, /-m0\{0%,24%,100%\{opacity:1\}8%,17%\{opacity:0\}/);
  assert.match(svg, /-m1\{0%,24%,75%,100%\{opacity:1\}28%,35%\{opacity:\.25\}47%\{opacity:1\}/);
  assert.match(svg, /-m2\{0%,24%,75%,100%\{opacity:1\}28%,46%\{opacity:\.25\}58%\{opacity:1\}/);
  assert.doesNotMatch(svg.match(/<style>(.*?)<\/style>/)[1], /transform:/);
});

test('replacement motion has one timeline per part and keeps the original drawing at rest', async () => {
  const pixels = (source) => new Resvg(source, { font: { loadSystemFonts: false } }).render().pixels;
  for (const name of spec.deviceMotion) {
    const svg = built[name];
    const selectors = [...svg.matchAll(new RegExp(`\\.fa-${name}-(\\d+)(?=[,{])`, 'g'))].map(([, part]) => part);
    // Draw presets can emit a dash rule in addition to the actual timeline.
    const timelines = [...svg.matchAll(/([^}{]+)\{[^{}]*\banimation:[^{}]*\}/g)]
      .flatMap(([, sel]) => sel.split(','));
    assert.ok(selectors.length > 0, name);
    assert.equal(new Set(timelines).size, timelines.length, `${name}: overlapping animation selectors`);
    const regular = await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8');
    const before = pixels(regular);
    const after = pixels(svg);
    const alphaDelta = before.reduce((total, value, i) => total + (i % 4 === 3 ? Math.abs(value - after[i]) : 0), 0);
    assert.ok(alphaDelta / (before.length / 4) < 1, `${name}: rest pose differs from Regular`);
  }
});

test('a retracting draw trims in either direction and returns to a full stroke', () => {
  const svg = '<svg><path stroke="currentColor" d="M3 3H21"/><path stroke="currentColor" d="M3 5H21"/></svg>';
  const make = (retract) => animateSvg('trace', svg, {
    motions: [{ type: 'draw', parts: [0, 1], span: .8, reverse: [1], retract }],
  });
  const result = make(.4);
  assert.match(result, /@keyframes fa-trace-m0-0\{0%\{[^}]+offset:0\}15\.2%\{[^}]+offset:0\.4\}40%,100%\{[^}]+offset:0\}/);
  assert.match(result, /@keyframes fa-trace-m0-1\{0%,40%\{[^}]+offset:0\}55\.2%\{[^}]+offset:-0\.4\}80%,100%\{[^}]+offset:0\}/);
  assert.doesNotMatch(result, /\.fa-trace-[01]\{[^}]*stroke-dasharray/);
  for (const invalid of [-1, 0, 1, '0.4']) assert.throws(() => make(invalid), /draw retract/);
});

test('slider rails move their inner endpoints with the knob without shifting the outer anchors', () => {
  for (const [axis, low, high, lowOut, highOut] of [
    ['x', 'M2 12H8', 'M12 12L22 12', 'M2 12H22', 'M22 12H2'],
    ['y', 'M12 8L12 2', 'M12 12V22', 'M12 2V22', 'M12 22V2'],
  ]) {
    const artwork = (l) => `<svg><path stroke="currentColor" d="${l}${high}"/><path stroke="currentColor" d="M8 10C8 8 12 8 12 10Z"/></svg>`;
    const build = (distance, svg = artwork(low)) => animateSvg('slider', svg, {
      split: true, motions: [], sliders: [{ rail: [0, 1], knob: 2, axis, distance }],
    });
    const svg = build(2);
    assert.ok(svg.includes(`stroke-dasharray="1 2" d="${lowOut}"`));
    assert.ok(svg.includes(`stroke-dasharray="1 2" d="${highOut}"`));
    assert.ok(svg.includes(`14%,19%{transform:translate${axis.toUpperCase()}(2px)}`));
    assert.match(svg, /\.fa-slider-0\{stroke-dashoffset:0\.7;[^}]+\}@keyframes [^{]+\{0%,36%,100%\{stroke-dashoffset:0\.7\}14%,19%\{stroke-dashoffset:0\.6\}/);
    assert.match(svg, /\.fa-slider-1\{stroke-dashoffset:0\.5;[^}]+\}@keyframes [^{]+\{0%,36%,100%\{stroke-dashoffset:0\.5\}14%,19%\{stroke-dashoffset:0\.6\}/);
    assert.throws(() => build(10), /travel must stay between aligned rails/);
    assert.throws(() => build(2, artwork('M2 2L8 8')), /not aligned/);
  }
});

test('caller CSS cannot escape the style block', () => {
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke="currentColor" d="M1 1L2 2"/></svg>';
  const frames = (f) => () => animateSvg('x', svg, { motions: [{ type: 'keyframes', parts: [0], frames: f }] });
  assert.throws(frames({ '50%': 'opacity:0}</style><script>alert(1)</script>' }), /Unsupported keyframe/);
  assert.throws(frames({ '50%': 'background:url(https://e.x)' }), /Unsupported keyframe/);
  assert.throws(frames({ '50%}body{display:none': 'opacity:0' }), /Invalid keyframe selector/);
  assert.throws(() => animateSvg('x', svg, { motions: [{ type: 'spin', parts: [0], ease: 'linear}*{color:red' }] }), /Invalid easing/);
  assert.throws(() => animateSvg('x', svg, { motions: [{ type: 'nudge', parts: [0], x: '1px}*{' }] }), /Invalid number/);
  assert.throws(() => animateSvg('x', svg, { motions: [{ type: 'spin', parts: [0], dur: -1 }] }), /dur/);
  assert.match(frames({ '0%,50%': 'transform:translate(1px,-2px) rotate(-12deg);opacity:.5' })(), /fa-x-m0\{0%,50%\{transform:translate\(1px,-2px\) rotate\(-12deg\);opacity:.5\}/);
});

test('animated presets keep the modifier clearance and move the badge alone', async () => {
  for (const name of ['edit-sparkles']) {
    const svg = built[name];
    const parts = parseParts(await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8'), { split: true });
    assert.ok(parts[0].clip, `${name}: base keeps its clearance`);
    assert.ok(!parts.at(-1).clip, `${name}: badge is not clipped`);
    assert.match(svg, new RegExp(`<clipPath id="fa-${name}-clip"`));
    assert.match(svg, new RegExp(`<g class="fa-${name}-0" clip-path="url\\(#fa-${name}-clip\\)">`));
    assert.doesNotMatch(svg, /fos-[\w-]+-clearance/, `${name}: ids are scoped to the animated icon`);
  }
});

test('all file and composed icons have a playable animation', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  for (const { name } of icons.filter(({ name, composition }) => composition || /^file(?:-|$)/.test(name))) {
    assert.match(built[name], new RegExp(`@keyframes fa-${name}-`), name);
  }
});

test('file labels keep transparent glyph counters and modifier artwork keeps its still silhouette', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  const targets = icons.filter(({ name, composition }) =>
    spec.icons[name]?.letterBadge || spec.icons[name]?.modifierMotion || (composition && !spec.icons[name]));
  for (const { name } of targets) {
    const regular = await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8');
    const animated = built[name].replace(/<style>[\s\S]*?<\/style>/, '');
    const raster = (source) => new Resvg(source, {
      font: { loadSystemFonts: false },
      fitTo: { mode: 'width', value: 72 },
    }).render().pixels;
    const expected = raster(regular);
    const actual = raster(animated);
    assert.equal(actual.length, expected.length, name);
    let delta = 0;
    for (let i = 3; i < actual.length; i += 4) delta += Math.abs(actual[i] - expected[i]);
    // The mask and combined path can antialias edges slightly differently.
    assert.ok(delta / (actual.length / 4) < 1, `${name}: still silhouette or transparent knockout changed (${delta})`);
  }
});

test('file format letters move separately from the page and badge; action icons keep the page fixed', () => {
  const pdf = built['file-pdf'];
  assert.match(pdf, /<mask id="fa-file-pdf-letter-label"[^>]+mask-type="luminance"/);
  assert.match(pdf, /class="fa-file-pdf-2" mask="url\(#fa-file-pdf-letter-label\)"/);
  const css = (name) => /<style>([\s\S]+?)<\/style>/.exec(built[name])[1];
  assert.match(css('file-pdf'), /translateY\(-1\.35px\)/);
  assert.match(css('file-pdf'), /stroke-dashoffset:-0\.87/);
  assert.doesNotMatch(css('file-pdf'), /\.fa-file-pdf-[02]\{/);
  assert.match(css('file-lock'), /\.fa-file-lock-3\{/);
  assert.doesNotMatch(css('file-lock'), /\.fa-file-lock-[012]\{/);
});

test('the catalog has no vertical squash and Package keeps its shell still while the seams trace', () => {
  for (const [name, svg] of Object.entries(built)) {
    const css = /<style>([\s\S]*?)<\/style>/.exec(svg)[1];
    assert.doesNotMatch(css, /scaleY\(/i, name);
    for (const [, x, y] of css.matchAll(/scale\(([\d.]+),([\d.]+)\)/g)) {
      assert.ok(+x === +y || +y === 1, `${name}: anisotropic vertical scaling`);
    }
  }
  const css = /<style>([\s\S]*?)<\/style>/.exec(built.package)[1];
  const moving = [...css.matchAll(/\.fa-package-(\d+)\{animation:/g)].map(([, part]) => Number(part));
  assert.deepEqual(moving, [2, 1, 3, 4]);
  assert.match(css, /stroke-dashoffset:/);
  assert.match(built['package-open'], /transform-origin:4\.5px 10px/);
  assert.match(built['package-open'], /transform-origin:19\.5px 10px/);
  assert.match(built.hourglass, /clip-path:inset\([^{}]+view-box/);
});

test('modifier traces draw the actual knockout while the badge background stays still', () => {
  for (const [name, badge, steps] of [
    ['image-check', 0, 1], ['image-user-check', 1, 1],
    ['file-plus-corner', 0, 2], ['folder-minus', 0, 1], ['mobile-phone-chat', 0, 2],
  ]) {
    const svg = built[name];
    const key = `fa-${name}-badge-${badge}`;
    assert.match(svg, new RegExp(`<mask[^>]+>(?:(?!</mask>)[\\s\\S])+class="fa-${name}-${badge}-1"`), name);
    const guides = [...svg.matchAll(new RegExp(`class="fa-${name}-${badge}-\\d+"[^>]+stroke-dasharray[^>]+opacity="0"`, 'g'))];
    assert.equal(guides.length, steps, name);
    assert.doesNotMatch(svg, new RegExp(`\\.${`fa-${name}-${badge}`}\\{`), name);
    assert.match(svg, new RegExp(`@keyframes ${key}-draw-0\\{[^]*?stroke-dashoffset:1\\.35`), name);
  }
});

test('only the existing lightbulb rays light up, one by one across the crown', () => {
  for (const name of ['lightbulb-on', 'lightbulb-classic-on']) {
    const css = /<style>([\s\S]+?)<\/style>/.exec(built[name])[1];
    const starts = [...css.matchAll(new RegExp(
      `\\.fa-${name}-(\\d)\\{[^}]+\\}@keyframes [^{}]+\\{0%\\{[^}]+\\}11%,(\\d+)%\\{transform:scale\\(\\.12\\);opacity:0\\}`, 'g',
    ))].map(([, part, start]) => [Number(part), Number(start)]);
    assert.equal(starts.length, 5, name);
    assert.deepEqual(starts.map(([part]) => part), [7, 5, 4, 6, 8], name);
    assert.ok(starts.every(([, start], i) => i === 0 || start > starts[i - 1][1] + 6), name);
    assert.doesNotMatch(css, new RegExp(`\\.fa-${name}-[0-3]\\{`), name);
  }
});

test('every Time & calendar icon has a playable asset', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  const timeIcons = icons.filter(({ category }) => category === 'Time & calendar');
  assert.ok(timeIcons.length);
  for (const { name } of timeIcons) {
    assert.match(built[name], new RegExp(`@keyframes fa-${name}-`), name);
  }
});

test('every Interfaces icon animates its own artwork without hover', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  const interfaces = icons.filter(({ category }) => category === 'Interfaces');
  assert.ok(interfaces.length);
  for (const { name } of interfaces) {
    assert.ok(built[name], `${name}: no animated asset`);
    assert.equal(spec.icons[name].source, undefined, name);
  }
});

test('all weather icons have playable artwork, with the original cloud-rain loop retained', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  for (const { name } of icons.filter(({ category }) => category === 'Weather')) {
    assert.match(built[name], new RegExp(`@keyframes fa-${name}-`), name);
    const regular = await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8');
    const pixels = (svg) => new Resvg(svg, { font: { loadSystemFonts: false } }).render().pixels;
    const source = pixels(regular);
    const still = pixels(built[name]);
    let delta = 0;
    for (let i = 3; i < source.length; i += 4) delta += Math.abs(source[i] - still[i]);
    assert.ok(delta / (source.length / 4) < 1, `${name}: rest pose changed`);
  }
  assert.match(built['cloud-rain'], /translate\(-0\.35px,1\.4px\);opacity:0/);
  assert.match(built.moon, /30%\{transform:rotate\(-12deg\)\}70%\{transform:rotate\(8deg\)\}/);
});

test('weather moves the phenomenon instead of the cloud or instrument frame', () => {
  for (const [name, parts, cue] of [
    ['cloud-sun-rain', [3, 4, 5, 6, 7, 8], /translate\(-0\.27px,1\.17px\)/],
    ['cloud-moon-lightning', [2, 3], /rotate\(10deg\)/],
    ['cloud-sleet', [2, 3, 4, 5, 6], /translate\(0\.48px,0\.79px\)/],
    ['cloud-wind', [2, 3], /stroke-dashoffset/],
    ['thermometer', [1], /stroke-dashoffset:-0\.8/],
    ['sunrise', [2, 3, 4, 5, 6], /scale\(\.18\)/],
    ['sunset', [0, 1, 2], /scale\(\.18\)/],
    ['sunset-angle', [2, 3, 4], /scale\(\.18\)/],
    ['umbrella', [3], /rotate\(-12deg\)/],
  ]) {
    const style = built[name].match(/<style>([\s\S]*?)<\/style>/)[1];
    const animated = [...style.matchAll(/([^{}]+)\{[^{}]*\banimation:/g)]
      .flatMap(([, selectors]) => [...selectors.matchAll(new RegExp(`\\.fa-${name}-(\\d+)`, 'g'))])
      .map(([, part]) => Number(part));
    assert.deepEqual([...new Set(animated)].sort((a, b) => a - b), parts, name);
    assert.match(style, cue, name);
  }
});

test('cutting a closed stroke does not add a chord across the moving section', () => {
  const svg = '<svg><path d="M2 5C2 1 8 1 8 5C6 3 4 3 2 5Z" stroke="currentColor"/></svg>';
  const output = animateSvg('rim', svg, { cuts: { 0: 2 }, motions: [{ type: 'nudge', parts: [1], y: 1 }] });
  assert.match(output, /class="fa-rim-1"><path[^>]+d="M8 5C6 3 4 3 2 5L2 5"/);
});

test('every lightning bolt uses the original two flashes in one loop', () => {
  for (const name of ['cloud-lightning', 'cloud-moon-lightning', 'cloud-rain-lightning', 'cloud-sun-lightning']) {
    assert.match(built[name], /16%\{opacity:1;transform:scale\(1\.06\)\}24%\{opacity:0\.2;transform:none\}30%\{opacity:1;transform:scale\(1\.06\)\}/, name);
  }
});

test('the whole catalog scales loop durations and delays and preserves discrete steps', () => {
  for (const [name, svg] of Object.entries(built)) {
    const css = /<style>([\s\S]*)<\/style>/.exec(svg)[1];
    const loops = [...css.matchAll(/animation:fa-[^{};]+/g)].map(([loop]) => loop);
    assert.ok(loops.length, name);
    assert.doesNotMatch(css, /:hover/, name);
    const scaledTime = /calc\([\d.]+s \/ clamp\(0\.1,var\(--fos-animation-speed,1\),10\)\)/;
    for (const loop of loops) assert.match(loop, scaledTime, name);
    for (const [delay] of css.matchAll(/animation-delay:[^;}]+/g)) assert.match(delay, scaledTime, name);
    if (interfaceChoreography.has(name)) {
      assert.match(css, /2\.2s .* linear infinite/, name);
      assert.ok([...css.matchAll(/\d+\.\d+%\{transform:/g)].length > 20, `${name}: missing spring samples`);
    } else if (loops.some((loop) => !loop.includes('steps('))) {
      assert.match(css, /animation-timing-function:linear\(0,(?:[\d.,]+,)?1\)/, name);
    }
  }
  assert.match(built['loader-spinner'], /linear infinite;animation-timing-function:linear\(0,1\)/);
  assert.match(built['loading-dots'], / steps\(6\) infinite\}/);
  assert.doesNotMatch(built['loading-dots'], /animation-timing-function:/);
  for (const duration of [3, 36]) {
    assert.ok(built.clock.includes(`calc(${duration}s / clamp(0.1,var(--fos-animation-speed,1),10)) linear infinite;animation-timing-function:linear(0,1)`));
  }
});

test('numbered calendars stagger whole digits as the divider dips through the roll', () => {
  for (const [name, svg] of Object.entries(built).filter(([name]) => /^calendar-month-\d+$/.test(name))) {
    const [, definitions, body] = /(<defs>.*<\/defs>)(.*)<\/svg>/.exec(svg);
    assert.match(definitions, new RegExp(`<clipPath id="fa-${name}-roll"[^>]*><rect`));
    const wrapped = [...body.matchAll(new RegExp(`<g clip-path="url\\(#fa-${name}-roll\\)"><g class="fa-${name}-(\\d+)">(<path[^>]+/>)`, 'g'))]
      .map(([, part, path]) => ({ part: Number(part), path }));
    const { digits } = spec.icons[name].roll;
    assert.equal(digits.length, name.split('-').at(-1).length);
    const count = digits.flat().length;
    assert.equal(wrapped.length, count * 2);
    const rule = (part) => new RegExp(`\\.fa-${name}-${part}(?!\\d)[^{}]*\\{([^{}]*)\\}`).exec(svg)[1];
    let copyIndex = count;
    for (const [index, digit] of digits.entries()) {
      const delay = index === 0 ? /1\) infinite/ : /1\) calc\(0\.15s \/ clamp\(0\.1,var\(--fos-animation-speed,1\),10\)\) infinite/;
      for (const part of digit) {
        const copy = wrapped[copyIndex++];
        assert.equal(copy.path, wrapped.find((entry) => entry.part === part).path);
        assert.match(rule(part), delay);
        assert.match(rule(copy.part), delay);
        assert.match(rule(copy.part), /opacity:0;animation:/);
      }
    }
    assert.match(svg, /0%,18%\{opacity:1;transform:translateY\(-7\.3px\)\}/);
    assert.match(svg, /48%,100%\{transform:translateY\(7\.3px\)\}/);
    const divider = rule(3).match(/animation:([\w-]+)/)[1];
    assert.match(svg, new RegExp(`@keyframes ${divider}\\{[^]*?transform:translateY\\(1\\.65px\\)`));
    assert.match(body, new RegExp(`<g class="fa-${name}-3"><path[^>]* d="M3\\.60938 17\\.941H20\\.3857"`));
  }
});

test('all twenty shape numbers roll whole digits while their frames remain fixed', async () => {
  for (let value = 1; value <= 20; value++) {
    const name = `number-${value}`;
    const svg = built[name];
    const { digits } = spec.icons[name].roll;
    const regular = await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8');
    const [frame, ...parts] = parseParts(regular, { split: true });
    assert.equal(digits.length, String(value).length, name);
    assert.deepEqual(digits.flat(), parts.map((_, i) => i + 1), name);
    assert.ok(svg.includes(`class="fa-${name}-0"><path`), name);
    assert.ok(svg.includes(`d="${frame.d}"`), name);
    const css = /<style>(.*?)<\/style>/.exec(svg)[1];
    assert.doesNotMatch(css, new RegExp(`\\.fa-${name}-0\\b`), name);
    const rolled = [...svg.matchAll(new RegExp(`<g clip-path="url\\(#fa-${name}-roll\\)"><g class="fa-${name}-(\\d+)">(<path[^>]+/>)`, 'g'))]
      .map(([, index, path]) => [Number(index), path]);
    assert.equal(rolled.length, parts.length * 2, name);
    assert.deepEqual(rolled.slice(parts.length).map(([, path]) => path), rolled.slice(0, parts.length).map(([, path]) => path), name);
    for (const part of digits[1] ?? []) {
      assert.match(css, new RegExp(`\\.fa-${name}-${part}\\b[^{}]*\\{[^}]*calc\\(0\\.15s / clamp`), name);
    }
    const pixels = (source) => new Resvg(source, { font: { loadSystemFonts: false } }).render().pixels;
    const original = pixels(regular);
    const still = pixels(svg);
    let alphaDelta = 0;
    for (let i = 3; i < original.length; i += 4) alphaDelta += Math.abs(original[i] - still[i]);
    assert.ok(alphaDelta / (original.length / 4) < 1, `${name}: slot clipped the resting numeral`);
  }
});

test('geometric strokes draw in place while enclosing frames stay still', () => {
  for (const [name, part, frame] of [
    ['rectangle-landscape', 0], ['rectangle-portrait', 0], ['rectangle-rounded', 0],
    ['ellipse-horizontal', 0], ['triangle-right', 0], ['ring', 1, 0],
    ['triangle-circle', 1, 0], ['cylinder', 1, 0],
  ]) {
    const css = /<style>(.*?)<\/style>/.exec(built[name])[1];
    assert.match(css, new RegExp(`\\.fa-${name}-${part}\\{(?:stroke-dasharray:1;)?animation:`), name);
    assert.match(css, /stroke-dashoffset/);
    assert.doesNotMatch(css, /transform:/, name);
    if (frame !== undefined) assert.doesNotMatch(css, new RegExp(`\\.fa-${name}-${frame}\\{`), name);
  }
});

test('closed Shapes outline loops start empty and trace the entire path before holding', () => {
  for (const name of ['circle', 'capsule-horizontal', 'capsule-vertical', 'diamond', 'diamond-square', 'hexagon-rounded', 'ellipse-vertical', 'trapezoid']) {
    const css = /<style>(.*?)<\/style>/.exec(built[name])[1];
    assert.match(css, /0%\{stroke-dashoffset:-?1\}\d+(?:\.\d+)?%,100%\{stroke-dashoffset:0\}/, name);
  }
});

test('asterisk variants share the original cadence and turn one spoke', () => {
  const normalize = (name, angle) => built[name].match(/<style>(.*?)<\/style>/)[1]
    .replaceAll(`fa-${name}`, 'fa-asterisk')
    .replace(`rotate(${angle}deg)`, 'rotate(SPOKE)');
  const reference = normalize('asterisk', 60);
  for (const [name, angle] of [['asterisk-8', 45], ['asterisk-12', 30]]) {
    assert.match(built[name], new RegExp(`35%,100%\\{transform:rotate\\(${angle}deg\\)\\}`));
    assert.equal(normalize(name, angle), reference);
  }
});

test('corrected Regular outlines and Greek glyphs use adjustable strokes at every optical size', async () => {
  const names = ['arrow-squares-up-right', 'user-fold', 'video-background-effect',
    'video-background-effect-horizontal', 'table-off', 'orbit',
    ...['beta', 'zeta', 'phi', 'psi', 'xi'].flatMap(letter => ['', '-circle', '-square'].map(frame => `greek-${letter}${frame}`))];
  for (const name of names) {
    for (const [size, width] of [[16, 1], [24, 1.25], [32, 1.5], [48, 2], [64, 2.5]]) {
      const dir = size === 24 ? 'regular' : `${size}/regular`;
      const svg = await readFile(new URL(`../icons/${dir}/${name}.svg`, import.meta.url), 'utf8');
      const paths = [...svg.matchAll(/<path\b[^>]*\/>/g)].map(match => match[0]);
      const strokes = paths.filter(path => path.includes('stroke="currentColor"'));
      assert.ok(strokes.length, `${name} ${size}: missing strokes`);
      assert.equal(strokes.length, paths.length - (name === 'orbit' ? 1 : 0), `${name} ${size}: outlined ink must use strokes`);
      assert.ok(strokes.every(path => Number(path.match(/stroke-width="([^"]+)"/)?.[1] ?? 1) === width), `${name} ${size}: incorrect stroke width`);
    }
  }
});

test('Characters have authored motion with no whole-icon zoom', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  for (const { name } of icons.filter(({ category }) => category === 'Characters')) {
    const svg = built[name];
    assert.match(svg, /@keyframes/, name);
    assert.doesNotMatch(svg, /scale\(\.88\)|scale\(1\.035\)/, name);
    if (/^greek-.*-(?:circle|square)$/.test(name)) {
      const [style] = svg.split('</style>');
      assert.doesNotMatch(style, new RegExp(`\\.fa-${name}-0\\{[^}]*animation:`), name);
    }
  }
  assert.match(built['greek-beta'], /stroke-dashoffset:/);
  assert.match(built['greek-phi-square'], /stroke-dashoffset:/);
  assert.match(built['asterisk-8-circle'], /35%,100%\{transform:rotate\(45deg\)\}/);
  const [off] = built['letters-ab-off'].split('</style>');
  assert.deepEqual([...off.matchAll(/\.fa-letters-ab-off-(\d+)\{[^}]*animation:/g)].map(([, n]) => Number(n)), [6, 7]);
});

test('character strokes stay invisible until there is a line to show', () => {
  for (const name of ['greek-alpha', 'greek-epsilon-square', 'greek-mu-square', 'letters-no', 'letters-ab-off']) {
    const [css] = built[name].split('</style>');
    const strokes = [...css.matchAll(/@keyframes [\w-]+\{(0%\{[^{}]+\}|0%,\d+(?:\.\d+)?%\{[^{}]+\})(\d+(?:\.\d+)?%\{[^{}]+\})/g)];
    assert.ok(strokes.length, name);
    for (const [, start, beforeReveal] of strokes) {
      assert.match(start, /stroke-dashoffset:-?1\.08;opacity:0/, name);
      assert.match(beforeReveal, /stroke-dashoffset:-?0?\.82;opacity:0/, name);
    }
  }
});

test('infinity draws both lobes as one closed figure eight', () => {
  const svg = built.infinity;
  const path = /<path pathLength="1"[^>]+d="([^"]+)"/.exec(svg)[1];
  assert.equal((path.match(/M/g) ?? []).length, 1);
  assert.equal((path.match(/ 12 12C/g) ?? []).length, 2);
  assert.match(path, /Z$/);
  assert.match(svg, /0%\{stroke-dashoffset:1\}68%,100%\{stroke-dashoffset:0\}/);
});

test('save draws the label and moves the shutter latch while the shell and shutter stay still', () => {
  const [, css] = /<style>(.*?)<\/style>/.exec(built.save);
  assert.doesNotMatch(css, /\.fa-save-[01]\{/);
  assert.match(css, /\.fa-save-2\{stroke-dasharray:1;animation:/);
  assert.match(css, /\.fa-save-3\{[^}]*animation:fa-save-m1 /);
  assert.match(css, /@keyframes fa-save-m1\{25%\{transform:translateY\(\.75px\)\}/);
});

test('replacement motion acts on the icon detail, not its supporting frame', () => {
  for (const [name, parts, cue] of [
    ['bookmark-check', [1], /stroke-dashoffset/],
    ['crane', [4], /rotate\(9deg\)/],
    ['fingerprint-scan', [4, 5, 7, 8, 6], /stroke-dashoffset/],
    ['monitor-lock', [5], /stroke-dashoffset/],
    ['shield-tick', [1], /stroke-dashoffset/],
  ]) {
    const css = built[name].match(/<style>(.*?)<\/style>/)[1];
    const animated = [...css.matchAll(new RegExp(`\\.fa-${name}-(\\d+)\\{[^}]*animation:`, 'g'))].map(([, i]) => Number(i));
    assert.deepEqual(animated, parts, name);
    assert.match(css, cue, name);
  }
});

test('Workspace animations preserve the original artwork without decorative scaling', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  const raster = (source) => new Resvg(source, {
    font: { loadSystemFonts: false },
    fitTo: { mode: 'width', value: 72 },
  }).render().pixels;
  for (const { name } of icons.filter(({ category }) => category === 'Workspace')) {
    const svg = built[name];
    assert.match(svg, new RegExp(`@keyframes fa-${name}-`), name);
    if (name !== 'crop') assert.doesNotMatch(svg, /\bscale[XYZ]?\(/, name);
    const reference = raster(await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8'));
    const rest = raster(svg);
    let delta = 0;
    for (let i = 3; i < reference.length; i += 4) delta += Math.abs(reference[i] - rest[i]);
    assert.ok(delta / (reference.length / 4) < 1, `${name}: resting artwork has changed`);
  }
});

test('Workspace motions leave the frame still and act on the tool or its output', () => {
  for (const [name, parts, cue] of [
    ['paint-pour', [2, 3], /stroke-dashoffset/],
    ['terminal-square', [1, 2], /43%,68%\{opacity:0\}/],
    ['scissors-square', [1, 2, 3, 4], /rotate\(-14deg\)/],
    ['selection-copy', [16], /translate\(1\.08px,1\.08px\)/],
    ['telescope', [4, 5], /rotate\(-13deg\)[^}]*\}68%,76%\{transform:rotate\(11deg\)/],
  ]) {
    const style = built[name].match(/<style>([\s\S]*?)<\/style>/)[1];
    const animated = [...style.matchAll(/([^{}]+)\{[^{}]*\banimation:/g)]
      .flatMap(([, selectors]) => [...selectors.matchAll(new RegExp(`\\.fa-${name}-(\\d+)`, 'g'))])
      .map(([, part]) => Number(part));
    assert.deepEqual([...new Set(animated)].sort((a, b) => a - b), parts, name);
    assert.match(style, cue, name);
  }
});

test('spinning globes and the Ferris wheel leave the fixed parts at rest', () => {
  const { globe, 'globe-slated': tilted, 'ferris-wheel': wheel } = built;
  assert.match(globe, /<style>\.fa-globe-1\{[^}]*transform-origin:12px 12px;/);
  assert.match(globe, /rotateY\(360deg\)/);
  assert.match(tilted, /<style>\.fa-globe-slated-1\{[^}]*transform-origin:12px 9\.5px;/);
  assert.match(tilted, /rotate\(-45deg\) perspective\(48px\) rotateY\(360deg\) rotate\(45deg\)/);
  const [rotor] = /<style>([^{}]+)\{/.exec(wheel).slice(1);
  assert.deepEqual(rotor.split(',').map((selector) => Number(selector.split('-').at(-1))), [0, 1, 3, 4, 5, 6, 7, 8]);
  assert.match(wheel, /transform-origin:12px 10\.25px;/);
});

test('Navigation and Communication are fully animated and retain the Regular pose', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  const raster = (source) => new Resvg(source, {
    font: { loadSystemFonts: false },
    fitTo: { mode: 'width', value: 72 },
  }).render().pixels;
  const { navigationPlaceMotion } = JSON.parse(await readFile(new URL('../metadata/animated.json', import.meta.url), 'utf8'));
  for (const { name } of icons.filter(({ category, name }) => ['Arrows', 'Communication'].includes(category) || navigationPlaceMotion.includes(name))) {
    const svg = built[name];
    assert.match(svg, new RegExp(`@keyframes fa-${name}-`), name);
    assert.match(svg, /prefers-reduced-motion:reduce/, name);
    const regular = raster(await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8'));
    const still = raster(svg);
    let delta = 0;
    for (let i = 3; i < regular.length; i += 4) delta += Math.abs(regular[i] - still[i]);
    assert.ok(delta / (regular.length / 4) < 1, `${name}: resting artwork has changed`);
  }
});

test('direction and message motion leave badges, rings and bubbles in place when appropriate', () => {
  for (const [name, expectedParts, cue] of [
    ['arrow-circle-right', [1, 2], /translate\(1\.25px,0px\)/],
    ['arrow-down-to-line', [0, 1], /translate\(0px,1\.4px\)/],
    ['compass-square', [1], /rotate\(24deg\)/],
    ['arrows-to-circle', [1, 2, 3, 4, 5, 6, 7, 8], /translate\(0\.72px,0\.72px\)/],
    ['message-dots-square', [1, 2, 3], /translate\(0px,-0\.85px\)/],
    ['phone-outgoing', [1, 2], /translate\([.\d]+px,-[.\d]+px\)/],
    ['face-happy', [3], /translateY\(-\.95px\)[\s\S]*translateY\(\.58px\)/],
    ['mail-letter', [1, 2, 4, 5], /translateY\(3\.8px\)[\s\S]*translateY\(-1px\)/],
    ['building-bank', [3, 5, 6, 7, 4], /stroke-dashoffset/],
    ['flag', [1], /skewY\(-7deg\)[\s\S]*skewY\(5deg\)/],
  ]) {
    const style = built[name].match(/<style>([\s\S]*?)<\/style>/)[1];
    const actualParts = [...style.matchAll(/([^{}]+)\{[^{}]*\banimation:/g)]
      .flatMap(([, selectors]) => [...selectors.matchAll(new RegExp(`\\.fa-${name}-(\\d+)`, 'g'))])
      .map(([, part]) => Number(part));
    assert.deepEqual(actualParts, expectedParts, name);
    assert.match(style, cue, name);
  }
});

test('pen routes draw across one continuous path and numbered annotations roll inside their bubbles', () => {
  for (const [name, start, end] of [
    ['at-sign', 'M271.403 360.479', '273.766 370.197'],
    ['voicemail', 'M198.375 3823.75', '209.625 3823.75'],
  ]) {
    const [, route] = built[name].match(new RegExp(`class="fa-${name}-0"><path[^>]+d="([^"]+)"`));
    assert.ok(route.startsWith(start) && route.endsWith(end), name);
    assert.equal(route.match(/M/g).length, 1, name);
    assert.match(built[name], /stroke-dashoffset:1[\s\S]*stroke-dashoffset:0/, name);
  }
  for (const [name, digits] of [['annotation-7', 1], ['annotation-24', 2]]) {
    const copies = built[name].match(new RegExp(`clip-path="url\\(#fa-${name}-roll\\)"`, 'g'));
    assert.equal(copies.length, digits * 2, name);
    assert.doesNotMatch(built[name], new RegExp(`\\.fa-${name}-0\\{`), name);
  }
});

test('building lights switch only the existing windows, not the structures', () => {
  for (const [name, windows] of [
    ['building', [3, 4, 5, 6, 7, 8, 9, 10, 11]],
    ['building-apartment', [3, 4, 5, 6, 7, 8, 9, 10]],
    ['building-office', [4, 5, 6, 7, 8, 9, 10, 11]],
    ['building-store', [8]],
    ['buildings', [4, 5, 6, 7, 8, 9, 10, 11, 12]],
  ]) {
    const style = built[name].match(/<style>([\s\S]*?)<\/style>/)[1];
    const animated = [...style.matchAll(/([^{}]+)\{[^{}]*\banimation:fa-/g)];
    const parts = animated.flatMap(([, selectors]) => [...selectors.matchAll(new RegExp(`\\.fa-${name}-(\\d+)`, 'g'))])
      .map(([, part]) => Number(part)).sort((a, b) => a - b);
    assert.deepEqual(parts, windows, name);
    assert.match(style, /steps\(1\).*opacity:0/);
    assert.doesNotMatch(style, /transform:|stroke-dashoffset/);
  }
});

test('Data & commerce has authored loops that retain the Regular pose', async () => {
  const { icons } = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));
  const raster = (source) => new Resvg(source, {
    font: { loadSystemFonts: false },
    fitTo: { mode: 'width', value: 72 },
  }).render().pixels;
  for (const { name } of icons.filter(({ category }) => category === 'Data & commerce')) {
    assert.match(built[name], new RegExp(`@keyframes fa-${name}-`), name);
    const regular = raster(await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8'));
    const still = raster(built[name]);
    let delta = 0;
    for (let i = 3; i < regular.length; i += 4) delta += Math.abs(regular[i] - still[i]);
    assert.ok(delta / (regular.length / 4) < 1, `${name}: resting artwork has changed`);
  }
});

test('currency symbols draw connected pen strokes without moving their circle frames', () => {
  const strokeCounts = {
    bitcoin: 7, dollar: 2, ethereum: 4, euro: 3, franc: 3, lira: 3,
    pound: 2, ruble: 2, rupee: 3, won: 3, yen: 3, yuan: 4,
  };
  for (const [sign, count] of Object.entries(strokeCounts)) {
    for (const suffix of ['', '-circle']) {
      const name = `currency-${sign}${suffix}`;
      const prefix = `fa-${name}`;
      const css = built[name].match(/<style>(.*?)<\/style>/)[1];
      const animated = [...css.matchAll(new RegExp(`\\.${prefix}-(\\d+)(?=[,{])`, 'g'))].map(([, i]) => Number(i));
      const first = Number(Boolean(suffix));
      assert.deepEqual(animated, Array.from({ length: count }, (_, i) => i + first), name);
      for (const i of animated) {
        const [, path] = built[name].match(new RegExp(`class="${prefix}-${i}"><path[^>]+d="([^"]+)"`));
        assert.equal(path.match(/M/g).length, 1, `${name}, stroke ${i}: no pen lifts within a stroke`);
      }
      if (sign === 'yen') {
        assert.match(css, /@keyframes [^{}]+-m0\{[^]*?57%,100%\{[^}]*stroke-dashoffset:0/);
        assert.match(css, /@keyframes [^{}]+-m1\{[^]*?57%\{[^}]*stroke-dashoffset:1/);
        assert.match(css, /@keyframes [^{}]+-m2\{[^]*?70%\{[^}]*stroke-dashoffset:1/);
      }
    }
  }
  const crypto = built.cryptocurrency.match(/<style>(.*?)<\/style>/)[1];
  assert.doesNotMatch(crypto, /\.fa-cryptocurrency-0\b/);
  assert.match(crypto, /\.fa-cryptocurrency-2,\.fa-cryptocurrency-4\{animation:[^]*?61%\{[^}]*stroke-dashoffset:-1/);
  assert.match(crypto, /\.fa-cryptocurrency-3,\.fa-cryptocurrency-5\{animation:[^]*?61%\{[^}]*stroke-dashoffset:1/);
});

test('bill tag feeds through its fixed slot before printing either line', () => {
  const svg = built['bill-tag'];
  const css = svg.match(/<style>(.*?)<\/style>/)[1];
  assert.doesNotMatch(css, /\.fa-bill-tag-0\b/);
  assert.match(svg, /<g clip-path="url\(#fa-bill-tag-slot\)"><g class="fa-bill-tag-1"/);
  assert.match(css, /42%\{transform:translateY\(-1\.9px\)\}57%\{transform:none\}/);
  assert.match(css, /57%,58%\{transform:none;[^}]*opacity:0\}59%\{[^}]*stroke-dashoffset:1/);
  assert.match(css, /57%,72%\{transform:none;[^}]*opacity:0\}73%\{[^}]*stroke-dashoffset:1/);
});

test('waterfall bars and their bridges move, not the axes', () => {
  const css = built['chart-waterfall'].match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.doesNotMatch(css, /\.fa-chart-waterfall-0\b/);
  for (const part of [1, 2, 3, 4, 5, 6]) assert.match(css, new RegExp(`\\.fa-chart-waterfall-${part}\\b`));
  assert.match(css, /translateY\(-1\.25px\)/);
  assert.match(css, /translateY\(0\.85px\)/);
  assert.match(css, /skewY\([^)]*deg\)/);
});

test('calendar stencil badges keep their cutout, position, and source clipping rule', async () => {
  for (const [name, rule] of [['calendar-alert', 'evenodd'], ['calendar-phone', 'nonzero'], ['clock-check', 'evenodd']]) {
    const regular = await readFile(new URL(`../icons/regular/${name}.svg`, import.meta.url), 'utf8');
    const parts = parseParts(regular);
    const badge = parts.at(-1);
    const id = `fa-${name}-2-stencil`;
    const svg = built[name];
    assert.ok(parts[0].clip);
    assert.ok(badge.stencil);
    assert.match(svg, new RegExp(`clip-rule="${rule}"`));
    assert.match(svg, new RegExp(`<g class="fa-${name}-2"><svg x="${badge.translate[0]}" y="${badge.translate[1]}"`));
    assert.ok(svg.includes(badge.stencil.markup.replace(`id="${badge.stencil.id}"`, `id="${id}"`).replace(`url(#${badge.stencil.id})`, `url(#${id})`)));
  }
});
