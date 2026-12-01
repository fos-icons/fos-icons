import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { animateSvg } from './animate-core.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFile(new URL(file, root), 'utf8');
const [mode, path] = process.argv.slice(2);
const compareSprings = mode === '--springs';
const all = mode === '--all';
const latest = mode === '--semantic';
const outputPath = compareSprings || all || latest ? path : mode;
const { icons } = JSON.parse(await read('manifest.json'));
const { icons: specs } = JSON.parse(await read('metadata/animated.json'));
const { buildAnimated } = await import('./animate.mjs');
const built = all || latest ? await buildAnimated() : null;
const selected = icons.filter(({ name, category }) => latest ? specs[name]?.lightbulbRays || specs[name]?.fileMotion || specs[name]?.modifierMotion || (!specs[name] && built[name])
  : all ? Object.hasOwn(built, name) : category === 'Interfaces');
const escapeText = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const families = (latest ? [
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
for (const entry of entries) families.find(({ matches }) => matches(entry)).entries.push(entry);

let title = latest ? 'Fos Icons motion preview' : all ? 'Fos Icons in motion' : 'Interfaces in motion';
let lede = latest ? 'The movement belongs to the action, not the whole icon. See what changes at 24 px, or slow each loop down for a closer look.' : all ? 'Browse the full animated catalog. Loops play as they come into view, and you can slow them down to see how each part moves.'
  : 'A switch snaps into place. A divider glides to resize a pane. Review all the interface loops at your own speed.';
let fact = `Fos Icons · ${entries.length} animated SVGs`;
let nav = families.map(({ id, title }) => `<a href="#${id}">${escapeText(title)}</a>`).join('');
let sections = families.map(({ id, title, caption, entries }) => `
  <section id="${id}" aria-labelledby="${id}-heading">
    <header class="section-head"><h2 id="${id}-heading">${escapeText(title)}</h2>${caption ? `<p>${escapeText(caption)}</p>` : ''}</header>
    <ul class="atlas">${entries.map(({ name, glyph }) => `
      <li data-icon="${name}"><div class="glyph" aria-hidden="true">${glyph}</div><code>${name}</code></li>`).join('')}
    </ul>
  </section>`).join('');

let featureName = latest ? 'file-lock' : 'toggle-on';
let feature = entries.find(({ name }) => name === featureName).glyph.replaceAll(`fa-${featureName}`, `fa-preview-${featureName}`);
let featureNote = latest ? 'Shackle clicks; paper stays still' : 'Knob travels, track stays still';
let count = entries.length;
if (compareSprings) {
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
  const sample = (label, glyph) => `<figure class="sample"><div class="glyph" aria-hidden="true">${glyph}</div><figcaption>${label}</figcaption></figure>`;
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

const defaultOutput = compareSprings ? 'interfaces-spring-study.html' : latest ? 'fos-files-and-modifiers.html' : all ? 'fos-icons-in-motion.html' : 'interfaces-in-motion.html';
const output = outputPath ? resolve(outputPath) : fileURLToPath(new URL(defaultOutput, root));
const template = await read('scripts/preview-interfaces.html');
const replacements = { TITLE: title, LEDE: lede, FACT: fact, COUNT: String(count), FEATURE: feature,
  FEATURE_NAME: featureName, FEATURE_NOTE: featureNote, NAV: nav, GALLERY: sections };
await writeFile(output, template.replace(/<!-- ([A-Z_]+) -->/g, (_, key) => replacements[key]),
  { flag: outputPath ? 'wx' : 'w' });
console.log(`Wrote ${count} ${compareSprings ? 'spring comparisons' : 'animated icons'} to ${output}`);
