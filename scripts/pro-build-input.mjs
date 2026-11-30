import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readFile, realpath, stat, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const digest = data => createHash('sha256').update(data).digest('hex');
const paidPath = /^icons\/(?:duocolor|duotone)\/[a-z0-9]+(?:-[a-z0-9]+)*\.svg$/;

async function readAsset(root, file, expected) {
  const asset = path.resolve(root, file);
  if (!asset.startsWith(root + path.sep) || await realpath(asset) !== asset || !(await stat(asset)).isFile()) {
    throw new Error(`Artwork must be a regular file inside its source: ${file}`);
  }
  const data = await readFile(asset, 'utf8');
  if (digest(data) !== expected) throw new Error(`Artwork digest mismatch: ${file}`);
  return data;
}

export async function loadProBuildInput(publicRoot, artworkRoot, publicRevision) {
  const [base, overlay] = await Promise.all([realpath(publicRoot), realpath(artworkRoot)]);
  if (base === overlay || overlay.startsWith(base + path.sep) || base.startsWith(overlay + path.sep)) {
    throw new Error('Pro artwork must be outside the public source checkout.');
  }
  const overlayManifest = path.join(overlay, 'pro-artwork.json');
  if (await realpath(overlayManifest) !== overlayManifest) throw new Error('Pro artwork manifest cannot be a symbolic link.');
  const { schemaVersion, publicRevision: pinned, files } = JSON.parse(await readFile(overlayManifest, 'utf8'));
  if (schemaVersion !== 1 || pinned !== publicRevision || !files || typeof files !== 'object' ||
      Array.isArray(files) || Object.keys(files).length === 0) {
    throw new Error('Pro artwork manifest must name the current public revision and contain a nonempty files map.');
  }
  const manifest = JSON.parse(await readFile(path.join(base, 'manifest.json'), 'utf8'));
  const paths = new Set(manifest.icons.flatMap(icon => Object.values(icon.files)));
  for (const [file, hash] of Object.entries(files)) {
    if (!paidPath.test(file) || !paths.has(file) || typeof hash !== 'string' || !/^[0-9a-f]{64}$/.test(hash)) {
      throw new Error(`Invalid Pro artwork entry: ${file}`);
    }
  }
  const artwork = new Map();
  const icons = [];
  for (const icon of manifest.icons) {
    const svg = {};
    for (const style of manifest.styles) {
      const file = icon.files[style];
      if (file !== `icons/${style}/${icon.name}.svg`) throw new Error(`Unexpected artwork path: ${file}`);
      const hash = files[file];
      svg[style] = await readAsset(hash ? overlay : base, file, hash ?? icon.sha256[style]);
      if (hash) icon.sha256[style] = hash;
      artwork.set(file, svg[style]);
    }
    icons.push({ name: icon.name, sha256: icon.sha256, svg });
  }
  const snapshot = JSON.stringify({
    schemaVersion: manifest.schemaVersion,
    grid: manifest.grid,
    license: manifest.license,
    styles: manifest.styles,
    iconCount: icons.length,
    iconAliases: manifest.iconAliases,
    excludedBrands: manifest.source.excludedBrands,
    icons,
  }) + '\n';
  return { manifest, artwork, snapshot };
}

export async function prepareProBuild(root, artworkRoot, scratch, frameworks) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  if (git('status', '--porcelain', '--untracked-files=normal')) {
    throw new Error('Production Pro builds require a clean public checkout.');
  }
  const input = await loadProBuildInput(root, artworkRoot, git('rev-parse', 'HEAD'));
  const buildRoot = path.join(scratch, 'build');
  await mkdir(path.join(buildRoot, 'scripts'), { recursive: true });
  await Promise.all(['framework-svg.mjs', 'icon-aliases.mjs'].map(file =>
    copyFile(path.join(root, 'scripts', file), path.join(buildRoot, 'scripts', file))));
  if (frameworks.some(framework => framework === 'solid' || framework === 'react-native')) {
    await writeFile(path.join(buildRoot, 'manifest.json'), JSON.stringify(input.manifest));
    await copyFile(path.join(root, 'LICENSE'), path.join(buildRoot, 'LICENSE'));
    for (const style of input.manifest.styles) await mkdir(path.join(buildRoot, 'icons', style), { recursive: true });
    for (const [file, svg] of input.artwork) await writeFile(path.join(buildRoot, file), svg);
  }
  for (const framework of frameworks) {
    const from = path.join(root, 'packages', framework);
    const to = path.join(buildRoot, 'packages', framework);
    await mkdir(path.join(to, 'source'), { recursive: true });
    for (const folder of ['src', 'scripts']) await cp(path.join(from, folder), path.join(to, folder), { recursive: true });
    await copyFile(path.join(from, 'package.json'), path.join(to, 'package.json'));
    if (framework === 'angular') await copyFile(path.join(from, 'tsconfig.lib.json'), path.join(to, 'tsconfig.lib.json'));
    await symlink(await realpath(path.join(from, 'node_modules')), path.join(to, 'node_modules'), 'dir');
    await writeFile(path.join(to, 'source/icons.json'), input.snapshot);
    await writeFile(path.join(to, 'source/lock.json'), JSON.stringify({ snapshotSha256: digest(input.snapshot) }));
  }
  return buildRoot;
}
