#!/usr/bin/env node
/**
 * Animated icons: Regular artwork plus a scoped CSS animation, built from a
 * small motion vocabulary (metadata/animated.json). The same `animateSvg` is
 * meant to be reused by the MCP server and the fos-icons-animate skill.
 *
 *   node scripts/animate.mjs --write   regenerate icons/animated/*.svg
 *   node scripts/animate.mjs --check   fail if any file is stale or missing
 *
 * Rules every output follows:
 * - Class and keyframe names carry the icon's prefix (`fa-<name>-…`), because
 *   an inline <style> applies to the whole page it is placed in.
 * - The un-animated state is the rest pose: every keyframe set starts and
 *   ends on the original drawing, so `animation: none` (reduced motion, or a
 *   hover-to-play host) shows the normal icon.
 * - Animated wrappers are top-level <g>s with no transformed ancestor, so
 *   `transform-box: view-box` origins are plain 24px-grid coordinates.
 * - These files are not run through SVGO: collapseGroups would merge the
 *   animated wrappers into transformed paths and break them.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { animateSvg } from './animate-core.mjs';
import { buildStateful } from './stateful-motion.mjs';
import { catalogEasing, interfaceChoreography, fileMotion, lightbulbRays } from './catalog-motion.mjs';
import { animateModifiers } from './animate-modifiers.mjs';
import { weatherChoreography } from './weather-motion.mjs';
import { animateCrossedTool, workspaceMotion } from './workspace-motion.mjs';
import { clipPaper, directionCategories, directionMotion, holdPenDrawing } from './navigation-communication-motion.mjs';
import { commerceCategory, commerceMotion } from './data-commerce-motion.mjs';
import { detailMotion } from './detail-motion.mjs';
import { deviceMotion } from './device-motion.mjs';
import { completionMotion } from './completion-motion.mjs';
import { filesAndPackagesMotion } from './files-and-packages-motion.mjs';
import { characterMotion } from './character-motion.mjs';

export { animateSvg, parseParts, MOTION_TYPES } from './animate-core.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

export async function loadSpec(root = ROOT) {
  return JSON.parse(await readFile(resolve(root, 'metadata/animated.json'), 'utf8'));
}

/** Build every animated icon. Returns { name: svg }. */
export async function buildAnimated(root = ROOT) {
  const spec = await loadSpec(root);
  const { icons } = JSON.parse(await readFile(resolve(root, 'manifest.json'), 'utf8'));
  const compositions = new Map(icons.map(({ name, composition }) => [name, composition]));
  const interfaceNames = new Set(icons.filter(({ category }) => category === 'Interfaces').map(({ name }) => name));
  const out = {};
  const regular = (name) => readFile(resolve(root, 'icons/regular', `${name}.svg`), 'utf8');
  const recipes = { ...spec.icons };
  for (const { name, category, composition } of icons) {
    if (spec.animateCharacters && category === 'Characters' && !composition && !Object.hasOwn(recipes, name)) {
      recipes[name] = characterMotion(name, await regular(name));
    }
  }
  const reviewedMotion = {
    ...deviceMotion,
    ...Object.fromEntries(Object.entries(completionMotion).map(([name, [, motions]]) => [name, motions])),
  };
  const reviewedNames = new Set(spec.deviceMotion ?? []);
  if (Object.keys(reviewedMotion).some((name) => !reviewedNames.has(name))) {
    throw new Error('Unregistered reviewed motion target in metadata/animated.json');
  }
  for (const name of reviewedNames) {
    const recipe = reviewedMotion[name];
    if (!Object.hasOwn(reviewedMotion, name) || !compositions.has(name) || compositions.get(name) || Object.hasOwn(recipes, name)) {
      throw new Error(`Unexpected reviewed motion target: ${name}`);
    }
    recipes[name] = { split: true, ...(Array.isArray(recipe) ? { motions: recipe } : recipe) };
  }
  const detailRecipes = { ...detailMotion, ...filesAndPackagesMotion };
  const detailNames = new Set(spec.detailMotion ?? []);
  if (Object.keys(detailRecipes).some((name) => !detailNames.has(name))) {
    throw new Error('Unregistered detail motion target in metadata/animated.json');
  }
  for (const name of detailNames) {
    const motions = detailRecipes[name];
    if (!Object.hasOwn(detailRecipes, name) || !compositions.has(name) || compositions.get(name) || Object.hasOwn(recipes, name)) {
      throw new Error(`Unexpected detail motion target: ${name}`);
    }
    recipes[name] = { split: true, motions };
  }
  if (spec.animateDataCommerce) {
    for (const { name, category, composition } of icons) {
      if (category !== commerceCategory || Object.hasOwn(recipes, name)) continue;
      const source = await regular(name);
      if (composition) {
        out[name] = animateModifiers(name, source, composition);
        continue;
      }
      const { svg, ...recipe } = commerceMotion(name, source);
      const animated = animateSvg(name, svg, recipe, {}, { speed: true, easing: catalogEasing });
      out[name] = name === 'bill-tag' ? clipPaper(animated, name) : animated;
    }
  }
  if (spec.animateNavigationAndCommunication) {
    for (const { name, category, composition } of icons) {
      if ((!directionCategories.includes(category) && !spec.navigationPlaceMotion?.includes(name)) || Object.hasOwn(recipes, name)) continue;
      const source = await regular(name);
      if (composition) {
        out[name] = animateModifiers(name, source, composition);
        continue;
      }
      const { svg, motions, artwork, roll } = directionMotion(name, spec.navigationPlaceMotion?.includes(name) ? 'Arrows' : category, source);
      const animated = artwork ?? animateSvg(name, svg, { split: true, motions, roll }, {}, { speed: true, easing: catalogEasing });
      out[name] = name === 'inbox-full' || name === 'mail-letter' ? clipPaper(animated, name)
        : name === 'at-sign' || name === 'voicemail' ? holdPenDrawing(animated, source, name) : animated;
    }
  }
  const workspace = new Set(spec.animateWorkspace ? icons.filter(({ category }) => category === 'Workspace').map(({ name }) => name) : []);
  if (spec.animateWorkspace) {
    for (const name of Object.keys(workspaceMotion)) {
      if (!workspace.has(name)) throw new Error(`Unknown Workspace icon: ${name}`);
    }
    for (const name of workspace) {
      if (compositions.get(name)) continue;
      if (!Object.hasOwn(workspaceMotion, name)) throw new Error(`Missing Workspace motion for ${name}`);
      const motions = workspaceMotion[name];
      if (motions === 'masked-tool') out[name] = animateCrossedTool(await regular(name));
      else if (motions) recipes[name] = { split: true, motions };
      else if (!recipes[name]) throw new Error(`Missing original Workspace recipe for ${name}`);
    }
  }
  if (spec.animateWeather) {
    const weather = icons.filter(({ category }) => category === 'Weather').map(({ name }) => name);
    for (const name of Object.keys(weatherChoreography)) {
      if (!weather.includes(name)) throw new Error(`Unknown Weather icon: ${name}`);
    }
    for (const name of weather) {
      if (!Object.hasOwn(weatherChoreography, name)) throw new Error(`Missing Weather motion for ${name}`);
      const [, motions, artwork] = weatherChoreography[name];
      if (motions) recipes[name] = { split: true, motions, ...artwork };
      else if (!recipes[name]) throw new Error(`Missing original Weather recipe for ${name}`);
    }
  }
  for (const [name, icon] of Object.entries(recipes)) {
    if (icon.modifierMotion) {
      out[name] = animateModifiers(name, await regular(name), compositions.get(name));
      continue;
    }
    const extras = {};
    for (const { icon: extra } of icon.add ?? []) extras[extra] = await regular(extra);
    const motions = interfaceChoreography.get(name)
      ?? (icon.fileMotion ? fileMotion(icon.fileMotion) : icon.lightbulbRays ? lightbulbRays : icon.motions);
    const isInterface = interfaceNames.has(name);
    out[name] = animateSvg(name, await regular(icon.source ?? name), { ...icon, motions }, extras, {
      speed: true,
      easing: (name, motion, ease) => catalogEasing(name, motion, ease, { isInterface }),
    });
  }
  if (spec.animateCompositions || spec.animateWorkspace) {
    for (const { name, composition } of icons) {
      if (composition && !out[name] && (spec.animateCompositions || workspace.has(name))) {
        out[name] = animateModifiers(name, await regular(name), composition, { workspace: workspace.has(name) });
      }
    }
  }
  return out;
}

export const sha256 = (text) => createHash('sha256').update(text).digest('hex');

async function main() {
  const mode = process.argv[2];
  if (mode !== '--write' && mode !== '--check') {
    console.error('Usage: node scripts/animate.mjs --write|--check');
    process.exit(2);
  }
  const built = await buildAnimated();
  await writeArtwork(built, 'animated', mode);
  await writeArtwork(buildStateful(built, await loadSpec()), 'stateful', mode);
}

async function writeArtwork(built, kind, mode) {
  const dir = resolve(ROOT, `icons/${kind}`);
  await mkdir(dir, { recursive: true });
  const existing = new Set((await readdir(dir)).filter((f) => f.endsWith('.svg')));
  const drift = [];
  for (const [name, svg] of Object.entries(built)) {
    const file = resolve(dir, `${name}.svg`);
    existing.delete(`${name}.svg`);
    let current = null;
    try { current = await readFile(file, 'utf8'); } catch { /* missing */ }
    if (current === svg) continue;
    drift.push(name);
    if (mode === '--write') await writeFile(file, svg);
  }
  const stray = [...existing];
  if (mode === '--check' && (drift.length || stray.length)) {
    console.error(`${kind} icons out of date: ${[...drift, ...stray.map((f) => `${f} (not in spec)`)].join(', ')}\nRun: npm run animate`);
    process.exit(1);
  }
  if (stray.length) console.warn(`Not in metadata/animated.json: ${stray.join(', ')}`);
  console.log(`${Object.keys(built).length} ${kind} icons ${mode === '--write' ? `written (${drift.length} changed)` : 'up to date'}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
