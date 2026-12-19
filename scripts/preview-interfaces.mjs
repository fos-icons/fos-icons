import { readdir, readFile, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { animateSvg } from './animate-core.mjs';
import { weatherChoreography } from './weather-motion.mjs';
import { commerceCategory } from './data-commerce-motion.mjs';
import { completionMotion } from './completion-motion.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const [mode, path] = process.argv.slice(2);
const compareSprings = mode === '--springs';
const all = mode === '--all';
const latest = mode === '--semantic';
const weather = mode === '--weather';
const shapes = mode === '--shapes';
const workspace = mode === '--workspace';
const directions = mode === '--navigation-communication';
const commerce = mode === '--data-commerce';
const reviewed = mode === '--reviewed-motion';
const outputPath = compareSprings || all || latest || weather || shapes || workspace || directions || commerce || reviewed ? path : mode;
const { icons } = JSON.parse(await read('manifest.json'));
const { icons: specs, deviceMotion: reviewedNames } = JSON.parse(await read('metadata/animated.json'));
const { buildAnimated } = await import('./animate.mjs');
const built = all || latest || weather || shapes || workspace || directions || commerce || reviewed ? await buildAnimated() : null;
const reviewSet = new Set(reviewedNames);
const redrawBase = reviewed ? process.env.FOS_REDRAW_BASE : undefined;
if (redrawBase && !/^[a-f0-9]{40}$/.test(redrawBase)) throw new Error('FOS_REDRAW_BASE must be a full Git commit SHA');
const redrawn = new Set(redrawBase ? execFileSync('git', [
  'diff', '--name-only', '--diff-filter=AM', redrawBase, 'HEAD', '--', 'icons/regular',
], { cwd: fileURLToPath(root), encoding: 'utf8' }).trim().split('\n')
  .flatMap((file) => /^icons\/regular\/([a-z0-9-]+)\.svg$/.exec(file)?.[1] ?? []) : []);
const redrawCount = icons.filter(({ name }) => redrawn.has(name)).length;
const selected = icons.filter(({ name, category }) => reviewed ? reviewSet.has(name) || redrawn.has(name) : commerce ? category === commerceCategory
  : directions ? ['Navigation Arrows', 'Communication'].includes(category)
  : workspace ? category === 'Workspace'
  : shapes ? category === 'Shapes'
  : weather ? category === 'Weather'
  : latest ? specs[name]?.lightbulbRays || specs[name]?.fileMotion || specs[name]?.modifierMotion || (!specs[name] && built[name])
  : all ? Object.hasOwn(built, name) : category === 'Interfaces');
const escapeText = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const isNumber = ({ name }) => /^number-\d+$/.test(name);
const families = (reviewed ? [
  ['devices', 'Media & devices', 'Signals travel, indicators switch on, and controls respond without moving their frames.', ({ category }) => category === 'Media & devices'],
  ['food', 'Food & drink', 'Steam rises, candles flicker, and ingredients settle into place.', ({ category }) => category === 'Food & drink'],
  ['nature', 'Nature & animals', 'Eyes blink, fins glide, and fronds bend at their stems.', ({ category }) => category === 'Nature & animals'],
  ['music', 'Music & instruments', 'Keys press, strings sound in sequence, and the bow moves.', ({ category }) => category === 'Music & instruments'],
  ['transport', 'Transport & Buildings', 'Rocket, Space Shuttle, and Missile share the same lift and flicker cadence.', ({ category }) => category === 'Transport & Buildings'],
  ...['Essentials', 'Communication', 'Files', 'Interfaces', 'Workspace'].map((group) => [
    group.toLowerCase(), group, '', ({ category }) => category === group,
  ]),
] : commerce ? [
  ['charts', 'Charts & gauges', 'The data moves: bars rise and fall, gauges sweep, and points take turns.', ({ name }) => /^(?:bar-chart|chart-|gauge-|presentation-chart|venn$)/.test(name)],
  ['data', 'Data & scanning', 'Follow the signal through a branch, a grid, or a barcode.', ({ name }) => /^(?:data|table|barcode$|scan-barcode$)/.test(name)],
  ['money', 'Currency & payments', 'Currency marks write inside fixed circles, and card actions move on the badge.', ({ name }) => /^(?:currency-|credit-card|coins|money|wallet|bank-note$|cryptocurrency$|safe$|piggy-bank$)/.test(name)],
  ['retail', 'Shopping & receipts', 'Receipt lines print, tags swing, and checks mark a finished transaction.', () => true],
] : directions ? [
  ['arrows', 'Arrows & direction', 'Arrowheads follow the direction they point. Circular and square frames stay still.', ({ name }) => /^(arrow|chevron|collapse|expand|move|resize|rotate|redo|undo|shuffle|refresh|repeat|trend)/.test(name)],
  ['places', 'Maps & places', 'Routes trace between stops, map pins land, and houses put the emphasis on their signals and details.', ({ category }) => category === 'Transport & Buildings'],
  ['messages', 'Messages & mail', 'Typing dots take turns, text writes in, and paper planes leave in the direction they point.', ({ name }) => /^(annotation|inbox|mail|message|send|sms)/.test(name)],
  ['calls', 'Calls & notifications', 'Rings, call arrows, and badges signal what happened without shifting the whole icon.', ({ name }) => /^(bell|megaphone|notification|phone|voicemail)/.test(name)],
  ['people', 'People & expressions', 'Faces blink and smile, and profile badges act on a still base.', () => true],
] : workspace ? [
  ['selection', 'Selection & layout', 'Crop corners move in and back out, alignment rows shift, and selection handles move toward their targets.', ({ name }) => /^(align|text-align|selection|crop|transform|scale|skew|flip|fold|unfold|intersect|reflect|perspective|scan|cursor)/.test(name)],
  ['typing', 'Type & formatting', 'Letters and rules are written in order. Only the insertion point blinks.', ({ name }) => /^(bold|italic|type|heading|underline|strikethrough|subscript|superscript|text-|pilcrow|paragraph|font|letter|line-height|list|dotpoints|clear-formatting|right-indent|left-indent|quote|variable|sigma)/.test(name)],
  ['code', 'Code & commands', 'Prompts write before the caret blinks; branch paths show where changes go.', ({ name }) => /^(git|terminal|code|brackets|command|qr-code|content-replace|layers-rename|delete)/.test(name)],
  ['tools', 'Tools & materials', 'Scissors close at the pivot, paint follows the pour, and a stamp meets the page.', () => true],
] : shapes ? [
  ['numbers', 'Rolling numbers', 'The circular frame stays fixed. Two-digit numbers roll left digit first, then right.', isNumber],
  ['outline-draws', 'Outline draws', 'The stroke redraws in place without squeezing or stretching the shape.', ({ name }) => specs[name]?.motions.some(({ type }) => type === 'draw')],
  ['other-shapes', 'Other shapes', '', () => true],
] : latest ? [
  ['lightbulbs', 'Lightbulbs', 'The five rays light in sequence. The glass, filament, and base stay still.', ({ name }) => specs[name]?.lightbulbRays],
  ['file-actions', 'File actions', 'The document stays still. Its heart beats, its lock clicks shut, and its checkmark draws.', ({ name }) => (specs[name]?.fileMotion || specs[name]?.modifierMotion) && !specs[name]?.letterBadge],
  ['file-formats', 'File format labels', 'The paper fold flexes before the letters settle from left to right. The badge itself stays still.', ({ name }) => specs[name]?.letterBadge],
  ['modifier-actions', 'Modifier actions', 'The base stays fixed while the badge shows what changes.', () => true],
] : all ? [...new Set(selected.map(({ category }) => category))].sort().map((category) => [
  category.toLowerCase().replace(/[^a-z0-9]+/g, '-'), category, '', ({ category: current }) => current === category,
]) : [
  ['controls', 'Controls', 'Switches flip, knobs slide along their tracks, and filter badges act on the funnel.', /^(toggle|slider|settings|filter)/],
  ['layout', 'Layout', 'Dividers slide to resize panes without moving the frame.', /^(layout|divider|grid-2x2|focus|maximize|minimize)/],
  ['windows', 'Windows', 'The frame stays put while the window action plays inside it.', /(^|-)window$|browser|^search-circle$/],
  ['alignment', 'Alignment & sort', 'Objects approach their guides; arrows and rows follow the sort direction.', /^(align|flex-align|distribute|spacing|sort)/],
  ['menus', 'Menus & loaders', 'Menu lines redraw, and pulses travel through dots and loading indicators.', /^(menu|dots|grid-dots|more|load|text-square)/],
  ['objects', 'Apps & layers', 'Tiles press, layers lift, and groups separate and settle.', /./],
].map(([id, title, caption, pattern]) => [id, title, caption, ({ name }) => pattern.test(name)]))
  .map(([id, title, caption, matches]) => ({ id, title, caption, matches, entries: [] }));

const readSvg = async (name) => {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) throw new Error(`Invalid icon name: ${name}`);
  return (await read(`icons/animated/${name}.svg`)).trim();
};

const entries = await Promise.all(selected.map(async (icon) => ({ ...icon, glyph: built?.[icon.name]?.trim() ?? await readSvg(icon.name) })));
if (shapes || reviewed) entries.sort((a, b) =>
  Number(reviewed && a.name !== 'modem') - Number(reviewed && b.name !== 'modem')
  || a.name.localeCompare(b.name, 'en', { numeric: true }));
for (const entry of entries) families.find(({ matches }) => matches(entry)).entries.push(entry);

let title = reviewed ? 'Fos Icons motion review' : commerce ? 'Data & Commerce in motion' : directions ? 'Navigation & Communication in motion' : workspace ? 'Workspace in motion' : shapes ? 'Shapes in motion' : latest ? 'Fos Icons motion preview' : all ? 'Fos Icons in motion' : 'Interfaces in motion';
let lede = redrawCount ? 'Start with the latest drawings. Watch the motion on the new artwork, then toggle “Show stills” for comparison. Turn off “Latest redraws” to see the rest of the review.'
  : reviewed ? 'Modem powers up before its Wi-Fi arcs light from the inside out. Below are all the loops that replaced the old jiggle. Choose “Previously still” to see which icons got motion in this pass.'
  : commerce ? 'Watch values rise, needles sweep, and receipts print. Switch to 24 px to see how each loop reads at icon size.'
  : directions ? 'Follow an arrow, trace a route, or watch a reply come together. Switch to 24 px to see how each loop reads at icon size.'
  : workspace ? 'See what each tool does. Review the motion at 24 px, slow it down, or compare it with the still artwork.'
  : shapes ? 'Numbers 1–20 roll like calendar dates. Rectangles and other geometric shapes trace their outlines like the pentagon. Switch to 24 px to see how they read at icon size.'
  : latest ? 'The movement belongs to the action, not the whole icon. See what changes at 24 px, or slow each loop down for a closer look.' : all ? 'Browse the full animated catalog. Loops play as they come into view, and you can slow them down to see how each part moves.'
  : 'A switch snaps into place. A divider glides to resize a pane. Review all the interface loops at your own speed.';
let fact = redrawCount ? `${redrawCount} redrawn or new icons · ${entries.length} total in review`
  : reviewed ? `${entries.length} replacement loops · ${Object.keys(completionMotion).length} previously still`
  : `Fos Icons · ${entries.length} animated SVGs`;
const populated = families.filter(({ entries }) => entries.length);
let nav = populated.map(({ id, title }) => `<a href="#${id}">${escapeText(title)}</a>`).join('');
const reviewTile = ({ name, glyph }) => {
  const [note] = completionMotion[name] ?? [];
  return `<li data-icon="${name}"${note ? ' data-previously-still' : ''}${redrawn.has(name) ? ' data-redrawn' : ''}>
    <div class="glyph" aria-hidden="true">${glyph}</div>
    <div class="review-details"><code>${name}</code>${redrawn.has(name) ? '<span class="review-mark">Latest artwork</span>' : note ? '<span class="review-mark">Previously still</span>' : ''}${note ? `<p>${escapeText(note)}</p>` : ''}</div>
  </li>`;
};
let sections = populated.map(({ id, title, caption, entries }) => `
  <section id="${id}" aria-labelledby="${id}-heading">
    <header class="section-head"><h2 id="${id}-heading">${escapeText(title)}</h2>${caption ? `<p>${escapeText(caption)}</p>` : ''}</header>
    <ul class="atlas${reviewed ? ' review-atlas' : ''}">${entries.map((entry) => reviewed ? reviewTile(entry) : `
      <li data-icon="${entry.name}"><div class="glyph" aria-hidden="true">${entry.glyph}</div><code>${entry.name}</code></li>`).join('')}
    </ul>
  </section>`).join('');

let featureName = redrawCount ? 'space-shuttle' : reviewed ? 'modem' : commerce ? 'chart-waterfall' : directions ? 'route' : workspace ? 'paint-pour' : shapes ? 'calendar-month-25' : weather ? 'cloud-rain' : latest ? 'file-lock' : 'toggle-on';
let feature = (shapes ? built[featureName] : entries.find(({ name }) => name === featureName).glyph)
  .replaceAll(`fa-${featureName}`, `fa-preview-${featureName}`);
let featureNote = redrawCount ? 'Rocket’s lift and flicker, adapted to the upright shuttle' : reviewed ? 'Power dot, inner arc, outer arc' : commerce ? 'Bars rise and fall without breaking the connectors' : directions ? 'The line traces between two stops' : workspace ? 'Paint flows from the lip into the puddle' : shapes ? 'Calendar roll reference' : latest ? 'Shackle clicks; paper stays still' : 'Knob travels, track stays still';
let count = entries.length;
const sample = (label, glyph) => `<figure class="sample"><div class="glyph" aria-hidden="true">${glyph}</div><figcaption>${label}</figcaption></figure>`;
if (weather) {
  const beforeDir = process.env.FOS_WEATHER_BEFORE;
  const before = {};
  if (beforeDir) {
    const files = (await readdir(beforeDir)).filter((file) => /^\d+\.json$/.test(file));
    if (!files.length) throw new Error('FOS_WEATHER_BEFORE must point to a website public/icons/animated snapshot directory');
    for (const file of files) Object.assign(before, JSON.parse(await readFile(resolve(beforeDir, file), 'utf8')));
  }
  const groups = [
    ['precipitation', 'Rain, snow & storms', /rain$|snow|drizzle|hail|lightning|droplets|sleet/],
    ['air-and-water', 'Wind, clouds & water', /^cloud$|fog|wind|hurricane|tornado|waves|umbrella|cloud-off|rainbow/],
    ['day-and-night', 'Sun, moon & stars', /sun|moon|stars/],
    ['temperature', 'Temperature', /temperat|thermo/],
  ].map(([id, heading, pattern]) => [id, heading, entries.filter(({ name }) => pattern.test(name))]);
  // Mixed weather belongs with precipitation, not a second time under day and night.
  const listed = new Set();
  for (const group of groups) group[2] = group[2].filter(({ name }) => !listed.has(name) && listed.add(name));
  if (listed.size !== entries.length) throw new Error('The review must display every weather icon');
  title = 'Weather in motion';
  lede = beforeDir
    ? 'Compare the previous website loops with the proposed motion. Switch to 24 px to see what reads at icon size, or slow playback down to inspect the details.'
    : 'Compare every proposed loop with its still artwork. Switch to 24 px to see what reads at icon size.';
  fact = `Fos Icons · ${count} weather icons`;
  featureNote = 'Reference: the cloud stays still; the rain falls';
  nav = groups.map(([id, heading]) => `<a href="#${id}">${heading}</a>`).join('');
  sections = (await Promise.all(groups.map(async ([id, heading, group]) => `
  <section id="${id}" aria-labelledby="${id}-heading">
    <header class="section-head"><h2 id="${id}-heading">${heading}</h2></header>
    <ul class="comparison">${(await Promise.all(group.map(async ({ name, glyph }) => {
    const previous = beforeDir ? before[name] : await read(`icons/regular/${name}.svg`);
    if (!previous) throw new Error(`Missing previous weather icon: ${name}`);
    const baseline = previous.replaceAll(`fa-${name}`, `fa-before-${name}`)
      .replace(/(animation:fa-[\w-]+ )1\.8s /, '$1calc(1.8s / var(--fos-animation-speed,1)) ');
    return `
      <li data-icon="${name}">
        <div class="pair-label"><code>${name}</code><p>${escapeText(weatherChoreography[name][0])}</p></div>
        ${sample(beforeDir ? 'Previous' : 'Regular', baseline)}
        ${sample(weatherChoreography[name][1] ? 'Proposed' : 'Kept as is', glyph)}
      </li>`;
  }))).join('')}
    </ul>
  </section>`))).join('');
} else if (compareSprings) {
  const { springStudy } = await import('./catalog-motion.mjs');
  const updated = new Map(entries.map(({ name, glyph }) => [name, glyph]));
  const pairs = await Promise.all(springStudy.map(async ([name, note]) => {
    if (!updated.has(name)) throw new Error(`Unknown Interfaces icon: ${name}`);
    const original = animateSvg(`${name}-original`, await read(`icons/regular/${name}.svg`),
      specs[name], {}, { speed: true }).trim();
    return { name, note, original, variant: updated.get(name) };
  }));
  title = 'Interfaces: spring study';
  lede = 'Compare the existing loops with a quicker start and a damped settle. The outlines and rest poses are the same.';
  count = pairs.length;
  fact = `Fos Icons · ${count} side-by-side comparisons`;
  feature = pairs[0].variant;
  featureNote = 'Motion.dev spring, baked into CSS';
  nav = '<a href="#comparison">Compare the loops</a>';
  sections = `
  <section id="comparison" aria-labelledby="comparison-heading">
    <header class="section-head"><h2 id="comparison-heading">Original vs. Motion spring</h2><p>Both versions play on load. Switch to 24 px to judge how much of the difference reads in a real interface.</p></header>
    <ul class="comparison">${pairs.map(({ name, note, original, variant }) => `
      <li data-icon="${name}">
        <div class="pair-label"><code>${name}</code><p>${note}</p></div>
        ${sample('Original', original)}
        ${sample('Motion spring', variant)}
      </li>`).join('')}
    </ul>
  </section>`;
}

const defaultOutput = reviewed ? 'fos-icons-animation-review.html' : commerce ? 'fos-data-commerce-motion.html' : directions ? 'fos-navigation-communication-motion.html' : workspace ? 'fos-workspace-motion.html' : shapes ? 'fos-shapes-motion.html' : weather ? 'fos-weather-motion.html' : compareSprings ? 'interfaces-spring-study.html' : latest ? 'fos-files-and-modifiers.html' : all ? 'fos-icons-in-motion.html' : 'interfaces-in-motion.html';
const output = outputPath ? resolve(outputPath) : fileURLToPath(new URL(defaultOutput, root));
const template = await read('scripts/preview-interfaces.html');
const replacements = { TITLE: title, LEDE: lede, FACT: fact, COUNT: String(count), FEATURE: feature,
  FEATURE_NAME: featureName, FEATURE_NOTE: featureNote, NAV: nav, GALLERY: sections,
  REVIEW_FILTER: (redrawCount ? '<button id="redraw-filter" type="button" aria-pressed="true">Latest redraws</button>' : '')
    + (reviewed ? '<button id="review-filter" type="button" aria-pressed="false">Previously still</button>' : '') };
await writeFile(output, template.replace(/<!-- ([A-Z_]+) -->/g, (_, key) => replacements[key]),
  { flag: outputPath || reviewed ? 'wx' : 'w' });
console.log(`Wrote ${count} ${compareSprings ? 'spring comparisons' : 'animated icons'} to ${output}`);
