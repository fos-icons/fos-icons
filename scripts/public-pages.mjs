#!/usr/bin/env node
/**
 * Keeps the public pages about Fos Icons in step with the library.
 *
 * Facts such as the icon count are written between inline markers, so the
 * prose around them stays hand-written:
 *
 *   <!-- fact:icons -->2,018<!-- /fact -->
 *
 * Usage:
 *   node scripts/public-pages.mjs --write            refresh the facts in this repository
 *   node scripts/public-pages.mjs --check            fail if a fact or a style name is stale
 *   node scripts/public-pages.mjs --check --online   also check GitHub and fosicons.com:
 *       the organization profile, the organization and repository descriptions,
 *       a GitHub release for every npm version, the license copies on the site,
 *       and every fosicons.com link
 *   --profile <path>   also write or check a local copy of fos-icons/.github's profile/README.md
 *   --report <path>    write the problems found as Markdown (for the workflow's issue)
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ORG = 'fos-icons';
const REPO = 'fos-icons/fos-icons';
const SITE = 'https://www.fosicons.com';
const NPM_PACKAGE = '@fos-icons/react';

/** Every style an icon is drawn in: Regular and Filled (MIT), Duocolor and Duotone (Pro), Shaded (Advanced). */
const VARIANTS = ['Regular', 'Filled', 'Duocolor', 'Duotone', 'Shaded'];

/** What the organization and the library repository say about themselves. */
export const DESCRIPTIONS = {
  org: 'Open-source icons for product UI: Regular and Filled under MIT, with Duocolor, Duotone and Shaded styles.',
  repo: 'Fos Icons: open-source SVG icons in Regular and Filled at five optical sizes, with React, Vue, Svelte, Solid, Angular, React Native and Flutter packages.',
};

/** Style names the library no longer uses, as they would appear in prose. */
const OLD_NAMES = [
  [/\bDuo[ -]Tone\b|\bDuo-tone\b/, 'Duotone'],
  [/\bDuo[ -]Colou?r\b/, 'Duocolor'],
  [/\bHatched\b/, 'Shaded'],
  [/\b(Regular|Filled),? (and |or )?Solid\b|\bSolid,? (and |or )?(Regular|Duo\w*)\b|\bSolid (style|icons)\b/, 'Filled'],
];

export function facts(root = ROOT) {
  const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
  const version = JSON.parse(readFileSync(join(root, 'packages/react/package.json'), 'utf8')).version;
  const animatedDir = join(root, 'icons/animated');
  const animated = existsSync(animatedDir) ? readdirSync(animatedDir).filter((name) => name.endsWith('.svg')).length : 0;
  const n = (value) => value.toLocaleString('en-US');
  const icons = manifest.iconCount;
  return {
    icons: n(icons),
    'icons-about': `about ${n(Math.floor(icons / 100) * 100)}`,
    // Public copy counts icons, not icons × variants: rounded down, e.g. "2,100+ icons with 5 variants".
    'icons-plus': `${n(Math.floor(icons / 100) * 100)}+`,
    variants: String(VARIANTS.length),
    svgs: n(icons * manifest.styles.length * manifest.sizes.length),
    animated: n(animated),
    categories: n(new Set(manifest.icons.map((icon) => icon.category)).size),
    sizes: String(manifest.sizes.length),
    version,
  };
}

/** Markdown files in this repository that carry facts. */
function localFiles(root = ROOT) {
  const files = ['README.md'];
  for (const dir of ['packages', 'plugins']) {
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (entry.isDirectory() && existsSync(join(root, dir, entry.name, 'README.md'))) files.push(join(dir, entry.name, 'README.md'));
    }
  }
  const walk = (dir) => {
    if (!existsSync(join(root, dir))) return;
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name === 'SKILL.md') files.push(path);
    }
  };
  walk('skills');
  walk('plugins');
  return files;
}

const FACT = /<!-- fact:([a-z-]+) -->([\s\S]*?)<!-- \/fact -->/g;

/** The text with every fact filled in, and the problems found in it. */
export function refresh(text, values) {
  const problems = [];
  const next = text.replace(FACT, (whole, key, current) => {
    if (!(key in values)) {
      problems.push(`unknown fact \`${key}\``);
      return whole;
    }
    if (current !== values[key]) problems.push(`\`${key}\` says ${current || '(nothing)'}, should be ${values[key]}`);
    return `<!-- fact:${key} -->${values[key]}<!-- /fact -->`;
  });
  return { text: next, problems };
}

export function oldNames(text) {
  const problems = [];
  const prose = text.replace(/```[\s\S]*?```/g, '');
  for (const [pattern, name] of OLD_NAMES) {
    const match = prose.match(pattern);
    if (match) problems.push(`uses the old style name “${match[0]}” (now ${name})`);
  }
  return problems;
}

async function github(path) {
  const headers = { accept: 'application/vnd.github+json', 'user-agent': 'fos-icons-public-pages' };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`https://api.github.com/${path}`, { headers });
  if (!response.ok) throw new Error(`GitHub ${path}: ${response.status}`);
  return response.json();
}

/** fosicons.com links must answer directly: a redirect means the page moved. */
async function checkLinks(sources) {
  const urls = new Map();
  for (const [label, text] of sources) {
    for (const match of text.matchAll(/https:\/\/(?:www\.)?fosicons\.com[^\s)"'<>\]`]*/g)) {
      const url = match[0].replace(/[.,;:]+$/, '');
      // Skip templates such as /icons/<name> and /icons/{name}, and the MCP endpoint.
      const after = text[match.index + match[0].length];
      if (url.includes('{') || after === '<' || url.endsWith('/mcp')) continue;
      if (!urls.has(url)) urls.set(url, label);
    }
  }
  const problems = [];
  await Promise.all([...urls].map(async ([url, label]) => {
    try {
      const response = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'fos-icons-public-pages' } });
      if (response.status >= 300 && response.status < 400) {
        problems.push([label, `${url} moved to ${new URL(response.headers.get('location') ?? '', url).href}`]);
      } else if (!response.ok) {
        problems.push([label, `${url} answers ${response.status}`]);
      }
    } catch (error) {
      problems.push([label, `${url} failed: ${error.message}`]);
    }
  }));
  return problems;
}

async function online(values, texts) {
  const problems = [];
  const add = (where, list) => list.forEach((problem) => problems.push([where, problem]));

  const profile = await github(`repos/${ORG}/.github/contents/profile/README.md`);
  const profileText = Buffer.from(profile.content, 'base64').toString('utf8');
  const where = `[${ORG}/.github profile/README.md](https://github.com/${ORG}/.github/blob/main/profile/README.md)`;
  add(where, refresh(profileText, values).problems);
  add(where, oldNames(profileText));
  if (!FACT.test(profileText)) add(where, ['has no `<!-- fact:… -->` markers, so its numbers are not checked']);
  FACT.lastIndex = 0;

  const org = await github(`orgs/${ORG}`);
  if (org.description !== DESCRIPTIONS.org) add('Organization description', [`is “${org.description}”, should be “${DESCRIPTIONS.org}”`]);
  const repo = await github(`repos/${REPO}`);
  if (repo.description !== DESCRIPTIONS.repo) add('Repository description', [`is “${repo.description}”, should be “${DESCRIPTIONS.repo}”`]);

  const npm = await (await fetch(`https://registry.npmjs.org/${NPM_PACKAGE.replace('/', '%2f')}`)).json();
  const releases = await github(`repos/${REPO}/releases?per_page=100`);
  const tags = new Set(releases.map((release) => release.tag_name));
  const published = Object.keys(npm.time).filter((v) => /^\d+\.\d+\.\d+$/.test(v));
  const [major, minor] = [0, 8];
  const missing = published.filter((v) => {
    const [a, b] = v.split('.').map(Number);
    return (a > major || (a === major && b >= minor)) && !tags.has(`v${v}`);
  });
  if (missing.length) add('GitHub releases', [`no release for npm ${missing.map((v) => `v${v}`).join(', ')}`]);
  const latest = releases.find((release) => !release.draft && !release.prerelease);
  const npmLatest = npm['dist-tags'].latest;
  if (latest?.tag_name !== `v${npmLatest}`) add('GitHub releases', [`latest release is ${latest?.tag_name ?? 'none'}, npm latest is v${npmLatest}`]);
  const changelog = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8');
  if (!new RegExp(`^## ${npmLatest.replaceAll('.', '\\.')}\\b`, 'm').test(changelog)) add('CHANGELOG.md', [`has no section for npm ${npmLatest}`]);

  // The site serves copies of the licenses; they must match this repository's.
  for (const [file, served] of [['LICENSE', 'fos-icons-LICENSE.txt'], ['PRO-LICENSE.md', 'fos-icons-PRO-LICENSE.txt']]) {
    const url = `${SITE}/licenses/${served}`;
    const response = await fetch(url, { headers: { 'user-agent': 'fos-icons-public-pages' } });
    const text = response.ok ? await response.text() : '';
    if (!response.ok) add(url, [`answers ${response.status}`]);
    else if (text.trim() !== readFileSync(join(ROOT, file), 'utf8').trim()) add(url, [`differs from ${file}; copy ${file} to the site's public/licenses/${served}`]);
  }

  for (const [label, problem] of await checkLinks([...texts, [where, profileText]])) add(label, [problem]);
  return problems;
}

async function main() {
  const args = process.argv.slice(2);
  const write = args.includes('--write');
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const profilePath = option('--profile');
  const reportPath = option('--report');
  const values = facts();
  const problems = [];
  const texts = [];

  const files = localFiles().map((file) => [file, join(ROOT, file)]);
  if (profilePath) files.push([relative(process.cwd(), profilePath), profilePath]);
  for (const [label, path] of files) {
    const text = readFileSync(path, 'utf8');
    const result = refresh(text, values);
    texts.push([label, result.text]);
    if (write) {
      if (result.text !== text) {
        writeFileSync(path, result.text);
        console.log(`updated ${label}`);
      }
    } else {
      result.problems.forEach((problem) => problems.push([label, problem]));
    }
    oldNames(text).forEach((problem) => problems.push([label, problem]));
  }

  if (args.includes('--online')) problems.push(...await online(values, texts));

  if (reportPath) {
    const lines = problems.length
      ? ['These public pages no longer match the library:', '', ...problems.map(([where, problem]) => `- **${where}** ${problem}`)]
      : ['Every public page matches the library.'];
    lines.push('', `Facts: ${Object.entries(values).map(([key, value]) => `${key} = ${value}`).join(', ')}.`);
    lines.push('', 'Fix the files in this repository with `npm run public:sync`; the profile and settings are described in AGENTS.md.');
    writeFileSync(reportPath, `${lines.join('\n')}\n`);
  }
  if (problems.length) {
    for (const [where, problem] of problems) console.error(`${where}: ${problem}`);
    console.error(`\n${problems.length} problem(s). Run npm run public:sync for the files in this repository.`);
    process.exit(1);
  }
  if (!write) console.log('Public pages match the library.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
