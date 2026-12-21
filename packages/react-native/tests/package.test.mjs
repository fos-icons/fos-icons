import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));

test('a direct import only resolves the requested icon and shared renderer', async () => {
  const { metafile } = await build({
    absWorkingDir: root,
    stdin: { contents: "export { default } from '@fos-icons/react-native/regular/menu-blocks';", resolveDir: root },
    bundle: true, write: false, metafile: true, external: ['react', 'react-native', 'react-native-svg'],
  });
  assert.deepEqual(Object.keys(metafile.inputs).filter((file) => file.startsWith('dist/')).sort(),
    ['dist/regular/menu-blocks.js', 'dist/runtime.js']);
});

test('renders with react-native-svg web, including resolved paints and unique badge IDs', async (t) => {
  const dir = await mkdtemp(path.join(root, 'tests/.web-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const outfile = path.join(dir, 'consumer.cjs');
  await build({
    absWorkingDir: root, outfile, bundle: true, platform: 'node',
    mainFields: ['module', 'main'],
    resolveExtensions: ['.web.js', '.js', '.json'],
    alias: { 'react-native': 'react-native-web' },
    external: ['react', 'react-dom/server'],
    stdin: {
      resolveDir: root,
      contents: `
        import { createElement as h } from 'react';
        import { renderToStaticMarkup } from 'react-dom/server';
        import { CameraRegular } from '@fos-icons/react-native/regular';
        import Camera from '@fos-icons/react-native/regular/camera';
        import Calendar from '@fos-icons/react-native/regular/calendar-check';
        import Telescope from '@fos-icons/react-native/filled/telescope';
        export const sameIcon = CameraRegular === Camera;
        export const html = renderToStaticMarkup(h('div', null,
          h(Camera, { size: 32, color: '#123456' }),
          h(Calendar, { color: '#112233', modifierColor: '#778899', accessibilityLabel: 'Confirmed' }),
          h(Calendar),
          h(Telescope),
          h(Telescope, { flip: 'horizontal', rotate: 90 }),
        ));
      `,
    },
  });
  const { sameIcon, html } = createRequire(import.meta.url)(outfile);
  assert.equal(sameIcon, true);
  assert.equal([...html.matchAll(/<svg\b/g)].length, 5);
  const ours = [...html.matchAll(/<g\b[^>]*transform="([^"]*)"/g)].map(([, value]) => value).filter(value => /rotate\(|matrix\(/.test(value));
  assert.deepEqual(ours, ['rotate(90 12 12) matrix(-1 0 0 1 24 0)'], 'only the flipped icon gets the flip/rotate transform');
  assert.match(html, /width="32"/);
  assert.match(html, /stroke="#123456"/i);
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /aria-label="Confirmed"/);
  assert.match(html, /role="img"/);
  assert.match(html, /clip-rule="evenodd"/);
  for (const color of ['#112233']) {
    assert.ok(html.toLowerCase().includes(color.toLowerCase()), `expected paint ${color}`);
  }
  assert.doesNotMatch(html, /currentColor|var\(--fos-/);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
  const references = [...html.matchAll(/url\(#([^)]+)\)/g)].map(([, id]) => id);
  assert.ok(ids.length > 4);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(references.length > 4 && references.every((id) => ids.includes(id)));
});
