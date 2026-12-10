import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { stagePackage } from '../scripts/pack-release.mjs';
import { loadProBuildInput } from '../scripts/pro-build-input.mjs';

test('a Pro build merges the private Duocolor/Duotone/Shaded artwork with the public free styles', async (t) => {
  const scratch = await mkdtemp(path.join(tmpdir(), 'fos-test-overlay-'));
  t.after(() => rm(scratch, { recursive: true, force: true }));
  const base = path.join(scratch, 'public');
  const overlay = path.join(scratch, 'private');
  const hash = value => createHash('sha256').update(value).digest('hex');
  const art = style => `<svg><path d="M1 1L2 2" data-style="${style}"/></svg>`;
  for (const style of ['regular', 'filled']) {
    await mkdir(path.join(base, 'icons', style), { recursive: true });
    await writeFile(path.join(base, `icons/${style}/camera.svg`), art(style));
  }
  for (const style of ['duocolor', 'duotone', 'shaded']) {
    await mkdir(path.join(overlay, 'icons', style), { recursive: true });
    await writeFile(path.join(overlay, `icons/${style}/camera.svg`), art(style));
  }
  const free = { regular: 'icons/regular/camera.svg', filled: 'icons/filled/camera.svg' };
  await writeFile(path.join(base, 'manifest.json'), JSON.stringify({
    schemaVersion: 1, grid: 24, license: 'MIT', source: { excludedBrands: [] }, styles: ['regular', 'filled'],
    icons: [{ name: 'camera', files: free, sha256: { regular: hash(art('regular')), filled: hash(art('filled')) } }],
  }));
  const configure = (icons) => writeFile(path.join(overlay, 'pro-manifest.json'),
    JSON.stringify({ schemaVersion: 1, styles: ['duocolor', 'duotone', 'shaded'], icons }));
  const entry = (duotone = hash(art('duotone'))) => ({ camera: {
    files: { duocolor: 'icons/duocolor/camera.svg', duotone: 'icons/duotone/camera.svg', shaded: 'icons/shaded/camera.svg' },
    sha256: { duocolor: hash(art('duocolor')), duotone, shaded: hash(art('shaded')) },
  } });
  await configure(entry());
  const { manifest, artwork, snapshot } = await loadProBuildInput(base, overlay);
  assert.deepEqual(manifest.styles, ['regular', 'filled', 'duocolor', 'duotone', 'shaded']);
  assert.equal(artwork.get('icons/shaded/camera.svg'), art('shaded'));
  assert.equal(artwork.get('icons/regular/camera.svg'), art('regular'));
  assert.equal(artwork.get('icons/duotone/camera.svg'), art('duotone'));
  assert.equal(JSON.parse(snapshot).icons[0].sha256.duotone, hash(art('duotone')));
  await assert.rejects(loadProBuildInput(base, base), /outside the public/);
  await configure({ ...entry(), tripod: entry().camera });
  await assert.rejects(loadProBuildInput(base, overlay), /does not match the public icons/);
  await configure(entry('0'.repeat(64)));
  await assert.rejects(loadProBuildInput(base, overlay), /digest mismatch/);
  await configure(entry());
  await unlink(path.join(overlay, 'icons/duotone/camera.svg'));
  await symlink(path.join(overlay, 'icons/duocolor/camera.svg'), path.join(overlay, 'icons/duotone/camera.svg'));
  await assert.rejects(loadProBuildInput(base, overlay), /regular file inside its source/);
});

test('packs installable free, Pro and Advanced packages without exposing another tier', async (t) => {
  const scratch = await mkdtemp(path.join(tmpdir(), 'fos-test-release-'));
  t.after(() => rm(scratch, { recursive: true, force: true }));
  const source = path.join(scratch, 'source');
  const esm = path.join(source, 'dist/esm');
  const cjs = path.join(source, 'dist/cjs');
  const types = path.join(source, 'dist/types');
  for (const dir of [esm, cjs, types]) await mkdir(dir, { recursive: true });

  const styles = ['regular', 'filled', 'duocolor', 'duotone', 'shaded'];
  const exports = {
    '.': { import: './dist/esm/index.js', require: './dist/cjs/index.cjs' },
    './*': { import: './dist/esm/*.js', require: './dist/cjs/*.cjs' },
  };
  for (const style of styles) {
    exports[`./${style}`] = { import: `./dist/esm/${style}/index.js`, require: `./dist/cjs/${style}/index.cjs` };
    for (const dir of [esm, cjs, types]) await mkdir(path.join(dir, style));
    await writeFile(path.join(esm, style, 'index.js'), `export { icon } from './camera.js';\n`);
    await writeFile(path.join(esm, style, 'camera.js'), `export const icon = '${style}';\n`);
    await writeFile(path.join(cjs, style, 'index.cjs'), `exports.icon = '${style}';\n`);
  }
  await writeFile(path.join(source, 'package.json'), JSON.stringify({ name: '@fos-icons/react', private: true, type: 'module', exports }));
  for (const [dir, file] of [[esm, 'runtime.js'], [cjs, 'runtime.cjs'], [types, 'types.d.ts'], [types, 'types.d.cts']]) {
    await writeFile(path.join(dir, file), '');
  }
  const rootExports = styles.map((style) => `export * from './${style}/index.js';`).join('\n') + '\n';
  await writeFile(path.join(esm, 'index.js'), rootExports);
  for (const file of ['index.d.ts', 'index.d.cts']) await writeFile(path.join(types, file), rootExports);
  await writeFile(path.join(cjs, 'index.cjs'), styles.map((style) =>
    `Object.defineProperty(exports, '${style}', { enumerable: true, get: () => require('./${style}/index.cjs').icon });`).join('\n') + '\n');
  for (const style of styles) await writeFile(path.join(types, style, 'index.d.ts'), 'export declare const icon: string;\n');
  await writeFile(path.join(source, 'dist/private-source.json'), '{}');

  const app = path.join(scratch, 'app');
  const vendor = path.join(app, 'vendor');
  await mkdir(vendor, { recursive: true });
  const proLicense = await readFile(new URL('../PRO-LICENSE.md', import.meta.url), 'utf8');
  const mitLicense = await readFile(new URL('../LICENSE', import.meta.url), 'utf8');
  const dependencies = {};
  for (const tier of ['free', 'pro', 'advanced']) {
    const target = path.join(scratch, tier);
    await mkdir(target);
    const options = { framework: 'react', tier, source, target, version: '0.5.0' };
    if (tier !== 'free') {
      await assert.rejects(stagePackage(options), /commercial license is required/);
      await assert.rejects(stagePackage({ ...options, license: 'Status: Draft for review.\n' }), /draft commercial license/);
    }
    await stagePackage({ ...options, license: proLicense });
    const manifest = JSON.parse(await readFile(path.join(target, 'package.json'), 'utf8'));
    if (tier !== 'free') {
      assert.equal(manifest.private, true);
      assert.equal(manifest.license, 'SEE LICENSE IN LICENSE');
    } else {
      assert.equal(manifest.license, 'MIT');
      // The private development package still yields a publishable free archive.
      assert.equal(manifest.private, undefined);
    }
    const [{ filename, files }] = JSON.parse(execFileSync('npm', ['pack', '--json', '--ignore-scripts'], {
      cwd: target, encoding: 'utf8',
    }));
    assert(!files.some(({ path: file }) => file.includes('private-source')));
    const absent = { free: ['duocolor', 'duotone', 'shaded'], pro: ['regular', 'filled', 'shaded'], advanced: ['regular', 'filled'] }[tier];
    assert(!files.some(({ path: file }) => absent.some((style) => file.includes(`/${style}/`))));
    await copyFile(path.join(target, filename), path.join(vendor, filename));
    dependencies[manifest.name] = 'file:vendor/' + filename;
  }
  await writeFile(path.join(app, 'package.json'), JSON.stringify({ private: true, type: 'module', dependencies }));
  const npmOptions = ['--offline', '--ignore-scripts', '--no-audit', '--no-fund'];
  execFileSync('npm', ['install', '--package-lock-only', ...npmOptions], { cwd: app });
  const lock = await readFile(path.join(app, 'package-lock.json'), 'utf8');
  assert.deepEqual(JSON.parse(lock).packages[''].dependencies, dependencies);
  execFileSync('npm', ['ci', ...npmOptions], { cwd: app });
  assert.equal(await readFile(path.join(app, 'package-lock.json'), 'utf8'), lock);
  const free = path.join(app, 'node_modules/@fos-icons/react');
  const pro = path.join(app, 'node_modules/@fos-icons-pro/react');
  const advanced = path.join(app, 'node_modules/@fos-icons-advanced/react');
  assert.equal(await readFile(path.join(free, 'LICENSE'), 'utf8'), mitLicense);
  assert.equal(await readFile(path.join(pro, 'LICENSE'), 'utf8'), proLicense);
  assert.equal(await readFile(path.join(pro, 'NOTICE'), 'utf8'), mitLicense);
  assert.equal(await readFile(path.join(advanced, 'LICENSE'), 'utf8'), proLicense);
  assert.equal(await readFile(path.join(advanced, 'NOTICE'), 'utf8'), mitLicense);
  execFileSync(process.execPath, ['--input-type=module', '-e', `
    import assert from 'node:assert/strict';
    import { createRequire } from 'node:module';
    import { icon as regular } from '@fos-icons/react/regular/camera';
    import { icon as duotone } from '@fos-icons-pro/react/duotone/camera';
    import { icon as shaded } from '@fos-icons-advanced/react/shaded/camera';
    import { icon as advancedDuotone } from '@fos-icons-advanced/react/duotone/camera';
    const require = createRequire(import.meta.url);
    assert.equal(regular, 'regular');
    assert.equal(duotone, 'duotone');
    assert.equal(shaded, 'shaded');
    assert.equal(advancedDuotone, 'duotone');
    assert.equal(require('@fos-icons-advanced/react').shaded, 'shaded');
    assert.equal(require('@fos-icons-pro/react').shaded, undefined);
    assert.equal(require('@fos-icons/react').filled, 'filled');
    assert.equal(require('@fos-icons-pro/react').duocolor, 'duocolor');
    await assert.rejects(import('@fos-icons/react/duotone'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
    await assert.rejects(import('@fos-icons/react/shaded'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
    await assert.rejects(import('@fos-icons-pro/react/shaded'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
    await assert.rejects(import('@fos-icons-advanced/react/regular'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
    await assert.rejects(import('@fos-icons-pro/react/regular'), { code: 'ERR_PACKAGE_PATH_NOT_EXPORTED' });
  `], { cwd: app, encoding: 'utf8' });
});
