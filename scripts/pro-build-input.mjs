import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, cp, mkdir, readFile, realpath, stat, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const digest = data => createHash('sha256').update(data).digest('hex');
const PRO_STYLES = ['duocolor', 'duotone', 'shaded'];
const FREE_STYLES = ['regular', 'filled'];
const sha256 = /^[0-9a-f]{64}$/;
const iconName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function readAsset(root, file, expected) {
  const asset = path.resolve(root, file);
  if (!asset.startsWith(root + path.sep) || await realpath(asset) !== asset || !(await stat(asset)).isFile()) {
    throw new Error(`Artwork must be a regular file inside its source: ${file}`);
  }
  const data = await readFile(asset, 'utf8');
  if (digest(data) !== expected) throw new Error(`Artwork digest mismatch: ${file}`);
  return data;
}

/**
 * Merges the public Regular/Filled manifest with the private fos-icons-pro checkout
 * (pro-manifest.json) into the full-style input a Pro package build needs.
 */
export async function loadProBuildInput(publicRoot, proRoot) {
  const [base, overlay] = await Promise.all([realpath(publicRoot), realpath(proRoot)]);
  if (base === overlay || overlay.startsWith(base + path.sep) || base.startsWith(overlay + path.sep)) {
    throw new Error('Pro artwork must be outside the public source checkout.');
  }
  const proManifestPath = path.join(overlay, 'pro-manifest.json');
  if (await realpath(proManifestPath) !== proManifestPath) throw new Error('Pro manifest cannot be a symbolic link.');
  const pro = JSON.parse(await readFile(proManifestPath, 'utf8'));
  if (pro.schemaVersion !== 1 || JSON.stringify(pro.styles) !== JSON.stringify(PRO_STYLES)
      || !pro.icons || typeof pro.icons !== 'object' || Array.isArray(pro.icons)) {
    throw new Error('Unsupported pro-manifest.json');
  }
  const manifest = JSON.parse(await readFile(path.join(base, 'manifest.json'), 'utf8'));
  if (JSON.stringify(manifest.styles) !== JSON.stringify(FREE_STYLES)) {
    throw new Error('The public manifest must list only Regular and Filled.');
  }
  const publicNames = manifest.icons.map(icon => icon.name).sort();
  const proNames = Object.keys(pro.icons).sort();
  if (JSON.stringify(publicNames) !== JSON.stringify(proNames)) {
    const missing = publicNames.filter(name => !pro.icons[name]);
    const extra = proNames.filter(name => !publicNames.includes(name));
    throw new Error(`Pro artwork does not match the public icons (missing: ${missing.slice(0, 5).join(', ') || 'none'}; extra: ${extra.slice(0, 5).join(', ') || 'none'}).`);
  }
  const styles = [...FREE_STYLES, ...PRO_STYLES];
  const artwork = new Map();
  const icons = [];
  const merged = [];
  for (const icon of manifest.icons) {
    if (!iconName.test(icon.name)) throw new Error(`Invalid icon name: ${icon.name}`);
    const files = { ...icon.files };
    const hashes = { ...icon.sha256 };
    for (const style of PRO_STYLES) {
      const file = `icons/${style}/${icon.name}.svg`;
      const hash = pro.icons[icon.name].sha256?.[style];
      if (pro.icons[icon.name].files?.[style] !== file || typeof hash !== 'string' || !sha256.test(hash)) {
        throw new Error(`Invalid Pro artwork entry: ${file}`);
      }
      files[style] = file;
      hashes[style] = hash;
    }
    const svg = {};
    for (const style of styles) {
      const file = files[style];
      if (file !== `icons/${style}/${icon.name}.svg`) throw new Error(`Unexpected artwork path: ${file}`);
      svg[style] = await readAsset(PRO_STYLES.includes(style) ? overlay : base, file, hashes[style]);
      artwork.set(file, svg[style]);
    }
    icons.push({ name: icon.name, sha256: hashes, svg });
    merged.push({ ...icon, files, sha256: hashes });
  }
  const snapshot = JSON.stringify({
    schemaVersion: manifest.schemaVersion,
    grid: manifest.grid,
    license: manifest.license,
    styles,
    iconCount: icons.length,
    iconAliases: manifest.iconAliases,
    excludedBrands: manifest.source.excludedBrands,
    icons,
  }) + '\n';
  return { manifest: { ...manifest, styles, icons: merged }, artwork, snapshot };
}

export async function prepareProBuild(root, artworkRoot, scratch, frameworks, { requireClean = true } = {}) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  if (requireClean && git('status', '--porcelain', '--untracked-files=normal')) {
    throw new Error('Production Pro builds require a clean public checkout.');
  }
  const input = await loadProBuildInput(root, artworkRoot);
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
