import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import test from 'node:test';
import { build as bundle } from 'esbuild';
import { compile } from 'svelte/compiler';
import { render } from 'svelte/server';
import { JSDOM } from 'jsdom';
import { componentName, componentSource, packageRoot, parseSvg } from '../scripts/build.mjs';
import { shortName } from '../../../scripts/framework-svg.mjs';
import { assertVisualParity } from './svg-parity.mjs';
import { scopeAttributes, strokeScale } from '../src/attributes.js';

const manifest = JSON.parse(await readFile(path.join(packageRoot, 'source/icons.json'), 'utf8'));
const styles = manifest.styles;

function sveltePlugin(client = false) {
  return {
    name: 'svelte',
    setup(build) {
      build.onLoad({ filter: /\.svelte$/ }, async ({ path: filename }) => {
        const source = await readFile(filename, 'utf8');
        const { js } = compile(source, { filename, generate: client ? 'client' : 'server', dev: client });
        return { contents: js.code, loader: 'js', resolveDir: path.dirname(filename) };
      });
    },
  };
}

async function temporary(t) {
  const directory = await mkdtemp(path.join(packageRoot, '.test-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

test('exports cover every canonical icon and style with matching declarations', async () => {
  const snapshot = await readFile(path.join(packageRoot, 'source/icons.json'), 'utf8');
  const lock = JSON.parse(await readFile(path.join(packageRoot, 'source/lock.json'), 'utf8'));
  assert.equal(createHash('sha256').update(snapshot).digest('hex'), lock.snapshotSha256);
  const root = await readFile(path.join(packageRoot, 'dist/index.js'), 'utf8');
  const exportCount = manifest.iconCount + Object.keys(manifest.iconAliases ?? {}).length;
  for (const style of styles) {
    // Only Regular's short names reach the root, so no two styles share a name there.
    assert.ok(root.includes(`./${style}/${style === 'regular' ? 'index' : 'suffixed'}.js`));
    const suffixed = await readFile(path.join(packageRoot, `dist/${style}/suffixed.js`), 'utf8');
    const index = await readFile(path.join(packageRoot, `dist/${style}/index.js`), 'utf8');
    const files = await readdir(path.join(packageRoot, 'dist', style));
    assert.equal(files.filter(file => file.endsWith('.svelte')).length, 0);
    assert.equal(files.filter(file => file.endsWith('.js') && !['index.js', 'suffixed.js'].includes(file)).length, exportCount);
    assert.equal(files.filter(file => file.endsWith('.d.ts') && !['index.d.ts', 'suffixed.d.ts'].includes(file)).length, exportCount);
    for (const icon of manifest.icons) {
      const name = componentName(icon.name, style);
      assert.ok(suffixed.includes(`export { ${name} } from './${icon.name}.js'`));
      assert.ok(index.includes(`export { ${name} as ${shortName(icon.name)} } from './${icon.name}.js'`));
      assert.equal(createHash('sha256').update(icon.svg[style]).digest('hex'), icon.sha256[style]);
    }
  }
  const files = await readdir(path.join(packageRoot, 'dist'), { recursive: true });
  assert.deepEqual(files.filter(file => file.endsWith('.svelte')), ['Icon.svelte']);
  assert.ok(!files.some(file => file.endsWith('.svelte.d.ts')), 'stale per-icon declarations must be removed');
  assert.equal(componentName('4k-camera', 'regular'), 'Icon4kCameraRegular');
});

test('legacy imports bundle only the canonical icon and do not bundle the Svelte runtime', async () => {
  const result = await bundle({
    stdin: {
      contents: `
        import { SlashDividerRegular } from '@fos-icons/svelte';
        import { SlashDividerRegular as styled } from '@fos-icons/svelte/regular';
        import individual from '@fos-icons/svelte/regular/slash-divider';
        export const sameIcon = SlashDividerRegular === styled && styled === individual;
      `,
      resolveDir: packageRoot,
    },
    bundle: true, platform: 'node', format: 'esm', write: false, metafile: true,
    external: ['svelte', 'svelte/*'], plugins: [sveltePlugin()],
  });
  const included = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
    .filter(([, details]) => details.bytesInOutput > 0).map(([filename]) => filename);
  assert.deepEqual(included.filter(filename => /dist\/(?:regular|filled|duocolor|duotone)\/.*\.js$/.test(filename)),
    ['dist/regular/slash.js']);
  assert.deepEqual(included.filter(filename => filename.endsWith('.svelte')), ['dist/Icon.svelte']);
  assert.ok(included.every(filename => !filename.includes('node_modules/svelte/')));
});

test('short names pick the style from the import path, and Regular at the root', async () => {
  for (const [statement, file] of [
    ["export { Camera } from '@fos-icons/svelte';", 'dist/regular/camera.js'],
    ["export { Camera } from '@fos-icons/svelte/regular';", 'dist/regular/camera.js'],
    ["export { Camera } from '@fos-icons/svelte/filled';", 'dist/filled/camera.js'],
    ["export { SlashDivider } from '@fos-icons/svelte/filled';", 'dist/filled/slash.js'],
  ]) {
    const result = await bundle({
      stdin: { contents: statement, resolveDir: packageRoot },
      bundle: true, platform: 'node', format: 'esm', write: false, metafile: true,
      external: ['svelte', 'svelte/*'], plugins: [sveltePlugin()],
    });
    const included = Object.entries(Object.values(result.metafile.outputs)[0].inputs)
      .filter(([, details]) => details.bytesInOutput > 0).map(([filename]) => filename);
    assert.deepEqual(included.filter(filename => /dist\/(?:regular|filled|duocolor|duotone)\/.*\.js$/.test(filename)), [file], statement);
  }
});

test('SVG parsing fails explicitly for unsupported input', () => {
  const source = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M1 1"/></svg>';
  assert.throws(() => parseSvg(source.replace('<path', '<script'), 'bad.svg'), /bad.svg/);
  assert.throws(() => parseSvg(source.replace('width="24"', 'width="32"'), 'bad.svg'), /24px/);
  assert.throws(() => parseSvg(source.replace('<path', '<path onclick="alert(1)"'), 'bad.svg'), /unsupported attribute/);
  assert.throws(() => parseSvg(`<!DOCTYPE svg>${source}`, 'bad.svg'), /XML declarations/);
  assert.throws(() => parseSvg(source.replace('<path', 'text<path'), 'bad.svg'), /SVG text/);
});

test('server rendering preserves artwork, customization, accessibility, and scoped IDs', async t => {
  const directory = await temporary(t);
  const examples = ['camera', 'user-add', 'file-pdf', 'ai-chip', 'accordion'];
  const imports = examples.flatMap(name => styles.map(style =>
    `export { default as ${componentName(name, style)} } from '@fos-icons/svelte/${style}/${name}';`));
  const filename = path.join(directory, 'server.mjs');
  await bundle({
    stdin: { contents: imports.join('\n'), resolveDir: packageRoot },
    outfile: filename, bundle: true, platform: 'node', format: 'esm',
    external: ['svelte', 'svelte/*'],
    plugins: [sveltePlugin()],
  });
  const icons = await import(pathToFileURL(filename));
  for (const name of examples) {
    for (const style of styles) {
      const component = icons[componentName(name, style)];
      const output = render(component).body;
      const document = new JSDOM(output).window.document;
      const svg = document.querySelector('svg');
      assert.equal(svg.getAttribute('width'), '24');
      if (name === 'camera') {
        const turned = new JSDOM(render(component, { props: { flip: 'horizontal', rotate: 90 } }).body).window.document.querySelector('svg');
        const group = Array.from(turned.children).find(node => node.tagName === 'g' && /^(rotate|matrix)\(/.test(node.getAttribute('transform') ?? ''));
        assert.equal(group?.getAttribute('transform'), 'rotate(90 12 12) matrix(-1 0 0 1 24 0)');
        assert.ok(!turned.hasAttribute('flip') && !turned.hasAttribute('rotate'));
        assert.ok(!Array.from(svg.children).some(node => node.tagName === 'g' && /^(rotate|matrix)\(/.test(node.getAttribute('transform') ?? '')));
      }
      assert.equal(svg.getAttribute('aria-hidden'), 'true');
      const source = manifest.icons.find(icon => icon.name === name).svg[style];
      assertVisualParity(source, svg.outerHTML, `${style}/${name}`);
      const customized = new JSDOM(render(component, {
        props: {
          size: '2em', width: 32, color: 'red', primaryColor: 'blue',
          secondaryColor: 'green', modifierColor: 'orange', strokeWidth: 2,
          title: 'A & B <camera>', class: 'custom', style: '--fos-secondary:purple',
        },
      }).body).window.document.querySelector('svg');
      assert.equal(customized.getAttribute('width'), '32');
      assert.equal(customized.getAttribute('height'), '2em');
      assert.equal(customized.getAttribute('color'), 'red');
      assert.equal(customized.getAttribute('role'), 'img');
      assert.equal(customized.getAttribute('aria-hidden'), null);
      assert.equal(customized.querySelector('title').textContent, 'A & B <camera>');
      assert.equal(customized.getAttribute('aria-labelledby'), customized.querySelector('title').id);
      assert.equal(customized.style.getPropertyValue('--fos-secondary'), 'purple');
      // strokeWidth sets the standard 1.25 line; other lines keep their proportion.
      const original = [...svg.querySelectorAll('[stroke-width]')].map(node => Number(node.getAttribute('stroke-width')));
      [...customized.querySelectorAll('[stroke-width]')].forEach((node, index) => {
        assert.equal(Number(node.getAttribute('stroke-width')), Math.round(original[index] * 2 / 1.25 * 1e4) / 1e4);
      });
      const absolute = new JSDOM(render(component, { props: { size: 48, absoluteStrokeWidth: true } }).body)
        .window.document.querySelector('svg');
      [...absolute.querySelectorAll('[stroke-width]')].forEach((node, index) => {
        assert.equal(Number(node.getAttribute('stroke-width')), Math.round(original[index] / 2 * 1e4) / 1e4);
      });
      const labelled = new JSDOM(render(component, {
        props: { title: 'Camera', titleId: 'explicit-title', 'aria-label': 'Photo', 'aria-hidden': true },
      }).body).window.document.querySelector('svg');
      assert.equal(labelled.querySelector('title').id, 'explicit-title');
      assert.equal(labelled.getAttribute('aria-label'), 'Photo');
      assert.equal(labelled.getAttribute('aria-labelledby'), null);
      assert.equal(labelled.getAttribute('aria-hidden'), 'true');
    }
  }
});

test('JavaScript modules store SVG data and scope IDs, URL references, and hrefs', () => {
  const source = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><defs><path id="shape" d="M1 1"/></defs><use href="#shape" clip-path="url(#shape)" /></svg>';
  const generated = componentSource(parseSvg(source, 'fixture.svg'), 'FixtureRegular');
  assert.ok(generated.includes('/*#__PURE__*/ createIcon('));
  assert.ok(!generated.includes('.svelte'));
  assert.deepEqual(scopeAttributes({
    id: 'shape', href: '#shape', 'xlink:href': '#shape',
    'clip-path': 'url(#shape)', fill: 'url(#shape) url(#other)',
    'stroke-width': '1.25', d: 'M1 1',
  }, 'fos-instance', 1.6), {
    id: 'fos-instance-shape', href: '#fos-instance-shape', 'xlink:href': '#fos-instance-shape',
    'clip-path': 'url(#fos-instance-shape)', fill: 'url(#fos-instance-shape) url(#fos-instance-other)',
    'stroke-width': '2', d: 'M1 1',
  });
  assert.equal(scopeAttributes({ 'stroke-width': '1.25' }, 'fos-instance', null)['stroke-width'], '1.25');
  assert.equal(strokeScale(2, false, 24), 1.6);
  assert.equal(strokeScale(undefined, true, 48), 0.5);
  assert.equal(strokeScale(2, true, '2em'), 1.6);
  assert.equal(strokeScale(undefined, false, 24), null);
  assert.equal(strokeScale('wide', false, 24), null);
});

test('client hydration keeps IDs stable, isolates cutouts, and updates props and events', async t => {
  const directory = await temporary(t);
  const fixture = path.join(packageRoot, 'tests/Hydration.svelte');
  const serverFile = path.join(directory, 'hydration-server.mjs');
  await bundle({
    entryPoints: [fixture], outfile: serverFile, bundle: true,
    platform: 'node', format: 'esm', external: ['svelte', 'svelte/*'],
    plugins: [sveltePlugin()],
  });
  const { default: App } = await import(pathToFileURL(serverFile));
  const html = render(App).body;
  const dom = new JSDOM(`<main>${html}</main>`, { runScripts: 'outside-only', url: 'http://localhost/' });
  t.after(() => dom.window.close());
  const document = dom.window.document;
  const idsBefore = [...document.querySelectorAll('[id]')].map(node => node.id);
  assert.equal(new Set(idsBefore).size, idsBefore.length);
  assert.ok(document.querySelectorAll('defs [id]').length >= 2, 'fixture must exercise cutout definitions');
  const warnings = [];
  dom.window.console.warn = (...args) => warnings.push(args.join(' '));
  dom.window.console.error = (...args) => warnings.push(args.join(' '));
  const client = await bundle({
    stdin: {
      contents: `import App from ${JSON.stringify(fixture)}; import { hydrate, flushSync, unmount } from 'svelte'; window.app = hydrate(App, { target: document.querySelector('main') }); window.flush = flushSync; window.cleanup = () => unmount(window.app);`,
      resolveDir: packageRoot,
    },
    bundle: true, platform: 'browser', format: 'iife', write: false, conditions: ['development'],
    plugins: [sveltePlugin(true)],
  });
  dom.window.eval(client.outputFiles[0].text);
  dom.window.flush();
  assert.deepEqual([...document.querySelectorAll('[id]')].map(node => node.id), idsBefore);
  for (const node of document.querySelectorAll('[mask], [clip-path]')) {
    const reference = node.getAttribute('mask') ?? node.getAttribute('clip-path');
    const id = reference.match(/url\(#([^)]+)\)/)[1];
    assert.ok(node.closest('svg').querySelector(`[id="${id}"]`), 'reference belongs to its own icon');
  }
  document.querySelector('button').click();
  dom.window.flush();
  assert.equal(document.querySelector('svg').getAttribute('width'), '32');
  assert.equal(document.querySelector('title').textContent, 'After');
  assert.equal(document.querySelector('.duo').style.getPropertyValue('--fos-secondary'), 'green');
  for (const node of document.querySelectorAll('.duo [stroke-width]')) {
    assert.equal(node.getAttribute('stroke-width'), '2');
  }
  document.querySelector('svg').dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
  dom.window.flush();
  assert.equal(document.querySelector('svg').getAttribute('width'), '40');
  assert.deepEqual(warnings, []);
  await dom.window.cleanup();
});

test('TypeScript 7 accepts the published declarations under Bundler and NodeNext resolution', async t => {
  const directory = await temporary(t);
  // Inside the package, '@fos-icons/svelte' resolves to itself through the exports map.
  await writeFile(path.join(directory, 'consumer.ts'), `
    import type { ComponentProps } from 'svelte';
    import { CameraRegular, type FosIcon, type IconProps } from '@fos-icons/svelte';
    import { CameraFilled } from '@fos-icons/svelte/filled';
    import Camera from '@fos-icons/svelte/regular/camera';
    export const same: FosIcon = Camera;
    export const filled: FosIcon = CameraFilled;
    export const props: ComponentProps<typeof CameraRegular> = {
      size: 32, color: 'red', title: 'Camera', strokeWidth: 1.5, class: 'icon', 'aria-label': 'Camera',
    };
    export const shared: IconProps = props;
    // @ts-expect-error Size must be a number or CSS length.
    export const invalid: IconProps = { size: { width: 24 } };
  `);
  const tsc = path.join(packageRoot, 'node_modules/typescript7/bin/tsc');
  for (const [module, resolution] of [['ESNext', 'Bundler'], ['NodeNext', 'NodeNext']]) {
    execFileSync(process.execPath, [
      tsc, '--noEmit', '--strict', '--target', 'ES2022', '--module', module, '--moduleResolution', resolution,
      '--types', '', path.join(directory, 'consumer.ts'),
    ], { cwd: directory, stdio: 'pipe' });
  }
});
