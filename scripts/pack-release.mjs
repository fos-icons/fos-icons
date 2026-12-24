import { execFileSync } from 'node:child_process';
import { constants, existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { prepareProBuild } from './pro-build-input.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const styles = {
  free: ['regular', 'filled'],
  pro: ['duocolor', 'duotone'],
  advanced: ['duocolor', 'duotone', 'shaded'],
};
const paid = (tier) => tier !== 'free';
const scope = { free: '@fos-icons', pro: '@fos-icons-pro', advanced: '@fos-icons-advanced' };
const description = {
  free: 'Regular and Filled',
  pro: 'Duocolor and Duotone',
  advanced: 'Duocolor, Duotone and Shaded',
};
const allStyles = [...new Set(Object.values(styles).flat())];
const dualBuild = {
  'dist/esm': ['index.js', 'runtime.js'],
  'dist/cjs': ['index.cjs', 'runtime.cjs'],
  'dist/types': ['index.d.ts', 'index.d.cts', 'types.d.ts', 'types.d.cts'],
};
const builds = {
  react: dualBuild,
  vue: dualBuild,
  svelte: { dist: ['index.js', 'index.d.ts', 'types.d.ts', 'Icon.svelte', 'runtime.js', 'attributes.js'] },
  solid: { dist: ['index.js', 'index.d.ts', 'types.d.ts', 'client.js', 'server.js'] },
  angular: { dist: ['index.js', 'index.d.ts', 'icon-base.js', 'icon-base.d.ts'] },
  'react-native': { dist: ['index.js', 'index.d.ts', 'types.d.ts', 'runtime.js'] },
};

function narrowRoot(contents, selected, filename) {
  const found = new Set();
  const lines = contents.split(/\r?\n/).filter((line) => {
    if (!line || /^'use (?:client|strict)';$/.test(line) ||
      /^export type \{ [\w, ]+ \} from '\.\/types\.(?:js|cjs)';$/.test(line)) return true;
    const style = /^export \* from '\.\/([a-z]+)\/(?:index|suffixed)\.(?:js|cjs)';$/.exec(line)?.[1]
      ?? /^Object\.defineProperty\(exports, '\w+', \{ enumerable: true, get: \(\) => require\('\.\/([a-z]+)\/[a-z0-9-]+\.cjs'\)\.\w+ \}\);$/.exec(line)?.[1];
    if (!allStyles.includes(style)) throw new Error(`Unexpected generated root export in ${filename}: ${line}`);
    found.add(style);
    return selected.includes(style);
  });
  if (!selected.every((style) => found.has(style))) throw new Error(`Missing selected styles in ${filename}`);
  return lines.join('\n');
}

function assertProLicense(license) {
  if (!license?.trim()) throw new Error('A commercial license is required for a Pro release');
  if (/^Status: Draft\b/im.test(license)) throw new Error('A draft commercial license cannot be used for a Pro release');
}

export async function stagePackage({ framework, tier, source, target, version, license, preview = false }) {
  const layout = builds[framework];
  const selected = styles[tier];
  if (!Object.hasOwn(builds, framework) || !Object.hasOwn(styles, tier)) throw new Error('Invalid framework or tier');
  const isProRelease = paid(tier) && !preview;
  if (isProRelease) assertProLicense(license);
  const input = JSON.parse(await readFile(path.join(source, 'package.json'), 'utf8'));
  if (input.name !== `@fos-icons/${framework}`) throw new Error(`Unexpected input package: ${input.name}`);
  // The development package is private so it can't be published by mistake; the staged archive is the release.
  const name = paid(tier) ? `${scope[tier]}/${framework}` : input.name;
  const exports = { '.': input.exports['.'] };
  for (const style of selected) {
    const entry = input.exports[`./${style}`];
    const deep = input.exports[`./${style}/*`];
    const fallback = input.exports['./*'];
    if (!entry || (!deep && !fallback)) throw new Error(`Missing export map for ${framework}/${style}`);
    exports[`./${style}`] = entry;
    exports[`./${style}/*`] = deep ?? JSON.parse(JSON.stringify(fallback).replaceAll('/*', `/${style}/*`));
  }
  if (input.exports['./package.json']) exports['./package.json'] = input.exports['./package.json'];
  const mit = await readFile(path.join(root, 'LICENSE'), 'utf8');
  const manifest = {
    name,
    version,
    description: `Fos Icons ${description[tier]} for ${framework}`,
    license: isProRelease ? 'SEE LICENSE IN LICENSE' : 'MIT',
    files: ['dist', 'LICENSE', 'NOTICE'],
    exports,
  };
  for (const key of ['type', 'main', 'module', 'types', 'react-native', 'imports',
    'sideEffects', 'dependencies', 'peerDependencies', 'peerDependenciesMeta', 'engines']) {
    if (Object.hasOwn(input, key)) manifest[key] = input[key];
  }
  // npm can pack and install private packages, but refuses to publish them accidentally.
  if (paid(tier) || preview) manifest.private = true;
  else manifest.publishConfig = { access: 'public', registry: 'https://registry.npmjs.org/' };

  await writeFile(path.join(target, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  await writeFile(path.join(target, 'LICENSE'), isProRelease ? license : mit);
  if (isProRelease) await writeFile(path.join(target, 'NOTICE'), mit);
  const installation = paid(tier)
    ? `npm install ./${scope[tier].slice(1)}-${framework}-${version}.tgz`
    : `npm install ${name}`;
  // These frameworks export short names from every style; Angular and React Native don't yet.
  const suffix = (style) => ['react', 'vue', 'svelte', 'solid'].includes(framework) ? '' : style;
  const example = tier === 'advanced'
    ? `import { Camera${suffix('Shaded')} } from '${name}/shaded';`
    : tier === 'pro'
    ? `import { Camera${suffix('Duotone')} } from '${name}/duotone';`
    : `import { Camera${suffix('Regular')} } from '${name}/regular';`;
  await writeFile(path.join(target, 'README.md'), `# ${name}\n\n${manifest.description}.\n\n`
    + (preview ? '**Local preview. Not a production release.**\n\n' : '')
    + (paid(tier) ? 'Download the matching archive from your Polar customer portal before installing.\n\n' : '')
    + (isProRelease ? 'See [LICENSE](LICENSE) for the Pro terms and [NOTICE](NOTICE) for MIT-licensed material.\n\n' : '')
    + `\`\`\`sh\n${installation}\n\`\`\`\n\n`
    + `\`\`\`js\n${example}\n\`\`\`\n`);

  for (const [directory, common] of Object.entries(layout)) {
    const from = path.join(source, directory);
    const to = path.join(target, directory);
    await mkdir(to, { recursive: true });
    for (const file of common) {
      if (file.startsWith('index.')) {
        await writeFile(path.join(to, file), narrowRoot(await readFile(path.join(from, file), 'utf8'), selected, file));
      } else {
        await copyFile(path.join(from, file), path.join(to, file));
      }
    }
    for (const style of selected) {
      const entries = await readdir(path.join(from, style), { withFileTypes: true });
      if (entries.length === 0) throw new Error(`Empty build output for ${framework}/${style}`);
      await mkdir(path.join(to, style));
      for (const entry of entries) {
        if (!entry.isFile() || !/^[a-z0-9-]+\.(?:js|cjs|d\.ts|d\.cts)$/.test(entry.name)) {
          throw new Error(`Unexpected build output for ${framework}/${style}: ${entry.name}`);
        }
      }
      for (let offset = 0; offset < entries.length; offset += 64) {
        await Promise.all(entries.slice(offset, offset + 64).map(({ name }) =>
          copyFile(path.join(from, style, name), path.join(to, style, name))));
      }
    }
  }
}

async function main() {
  const { values } = parseArgs({ options: {
    tier: { type: 'string' },
    out: { type: 'string' },
    framework: { type: 'string', multiple: true },
    'pro-source': { type: 'string' },
    preview: { type: 'boolean' },
    version: { type: 'string' },
  } });
  const { tier, preview } = values;
  const frameworks = [...new Set(values.framework ?? Object.keys(builds))];
  if (!values.out || !Object.hasOwn(styles, tier) || frameworks.some((name) => !Object.hasOwn(builds, name))) {
    throw new Error('Usage: npm run pack:release -- --tier <free|pro|advanced> --out <directory outside repo> [--framework <name>] [--version <x.y.z>] [--preview] [--pro-source <directory>]');
  }
  if (values.version && !/^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(values.version)) {
    throw new Error('Pass --version as a release version (x.y.z).');
  }
  const isProRelease = paid(tier) && !preview;
  const artworkRoot = values['pro-source'];
  // Duocolor, Duotone and Shaded live only in the private fos-icons-pro checkout.
  if (paid(tier) && !artworkRoot) throw new Error('Pro and Advanced builds require --pro-source <fos-icons-pro checkout>.');
  if (!paid(tier) && artworkRoot) throw new Error('--pro-source is only valid for a Pro or Advanced build.');
  const license = isProRelease ? await readFile(path.join(root, 'PRO-LICENSE.md'), 'utf8') : undefined;
  if (isProRelease) assertProLicense(license);
  const out = await realpath(values.out);
  const repo = await realpath(root);
  if (out === repo || out.startsWith(`${repo}${path.sep}`)) throw new Error('Write the tarballs outside the repository.');
  if (isProRelease) {
    for (let dir = out; ; dir = path.dirname(dir)) {
      if (existsSync(path.join(dir, '.git'))) throw new Error('Write Pro tarballs outside Git worktrees.');
      if (dir === path.dirname(dir)) break;
    }
  }
  const scratch = await mkdtemp(path.join(tmpdir(), 'fos-package-release-'));
  try {
    const buildRoot = paid(tier)
      ? await prepareProBuild(root, artworkRoot, scratch, frameworks, { requireClean: isProRelease })
      : root;
    const archives = [];
    for (const framework of frameworks) {
      const source = path.join(buildRoot, 'packages', framework);
      execFileSync('npm', ['run', 'build'], { cwd: source, stdio: 'inherit' });
      const target = path.join(scratch, framework);
      await mkdir(target);
      // Default to the package's own version so archives always match the repo.
      const release = values.version ?? JSON.parse(await readFile(path.join(source, 'package.json'), 'utf8')).version;
      const version = preview ? `${release}-preview.0` : release;
      await stagePackage({ framework, tier, source, target, version, license, preview });
      const [packed] = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--json'], {
        cwd: target, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
      }));
      if (packed.files.some(({ path: filename }) => filename.split('/').some(
        (segment) => allStyles.includes(segment) && !styles[tier].includes(segment)))) {
        throw new Error(`Unexpected style in ${packed.filename}`);
      }
      archives.push({ target, filename: packed.filename });
    }
    for (const { target, filename } of archives) {
      const destination = path.join(out, filename);
      await copyFile(path.join(target, filename), destination, constants.COPYFILE_EXCL);
      console.log(destination);
    }
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
