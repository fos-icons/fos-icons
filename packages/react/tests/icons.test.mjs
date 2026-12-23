import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createElement, Fragment } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DOMParser } from '@xmldom/xmldom';
import { build as bundle } from 'esbuild';
import * as icons from '@fos-icons/react';
import Camera from '@fos-icons/react/regular/camera';
import { CameraFilled } from '@fos-icons/react/filled';
import { componentName, parseSvg, shortName } from '../scripts/build.mjs';

const require = createRequire(import.meta.url);
const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const manifest = JSON.parse(await readFile(path.join(packageRoot, 'source/icons.json'), 'utf8'));
const parse = text => new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;

function canonical(node, originalIds = []) {
  const attributes = Array.from(node.attributes)
    .filter(({ name }) => !['xmlns', 'focusable', 'aria-hidden'].includes(name))
    .map(({ name, value }) => {
      for (const id of originalIds) {
        value = value.replaceAll(`url(#${id.actual})`, `url(#${id.source})`);
        if (name === 'id' && value === id.actual) value = id.source;
      }
      return [name, value];
    })
    .sort(([a], [b]) => a.localeCompare(b));
  return [node.nodeName, attributes, Array.from(node.childNodes)
    .filter(child => child.nodeType === 1).map(child => canonical(child, originalIds))];
}

function elements(root) {
  return [root, ...Array.from(root.getElementsByTagName('*'))];
}

test('every component preserves the canonical SVG geometry, paints, and nested viewports', async () => {
  const expected = [];
  const warnings = [];
  const originalError = console.error;
  console.error = (...args) => warnings.push(args);
  try {
    for (const icon of manifest.icons) {
      for (const style of manifest.styles) {
        const name = componentName(icon.name, style);
        expected.push(name);
        assert.ok(icons[name], `Missing ${name}`);
        const source = parse(icon.svg[style]);
        const rendered = parse(renderToStaticMarkup(createElement(icons[name])));
        const sourceIds = elements(source).map(node => node.getAttribute('id')).filter(Boolean);
        const renderedIds = elements(rendered).map(node => node.getAttribute('id')).filter(Boolean);
        assert.equal(renderedIds.length, sourceIds.length, name);
        const idMap = sourceIds.map((id, index) => {
          assert.ok(renderedIds[index].endsWith(`-${id}`), name);
          return { actual: renderedIds[index], source: id };
        });
        assert.deepEqual(canonical(rendered, idMap), canonical(source), name);
      }
    }
    for (const alias of Object.keys(manifest.iconAliases ?? {})) {
      expected.push(...manifest.styles.map(style => componentName(alias, style)));
    }
    for (const name of [...manifest.icons.map(icon => icon.name), ...Object.keys(manifest.iconAliases ?? {})]) {
      expected.push(shortName(name));
    }
    assert.deepEqual(Object.keys(icons).sort(), expected.sort());
    assert.deepEqual(warnings, [], 'React emitted SVG property warnings');
  } finally {
    console.error = originalError;
  }
});

test('root, style, per-icon, and CommonJS imports resolve consistently', () => {
  assert.equal(Camera, icons.CameraRegular);
  assert.equal(CameraFilled, icons.CameraFilled);
  const common = require('@fos-icons/react');
  assert.deepEqual(Object.keys(common).sort(), Object.keys(icons).sort());
  assert.equal(
    renderToStaticMarkup(createElement(common.CameraRegular)),
    renderToStaticMarkup(createElement(Camera)),
  );
  assert.equal(
    require('@fos-icons/react/regular/camera').default,
    require('@fos-icons/react/regular').CameraRegular,
  );
});

test('short names pick the style from the import path, and Regular at the root', async () => {
  const names = [...manifest.icons.map(icon => icon.name), ...Object.keys(manifest.iconAliases ?? {})];
  const common = require('@fos-icons/react');
  for (const style of manifest.styles) {
    const esm = await import(`@fos-icons/react/${style}`);
    const cjs = require(`@fos-icons/react/${style}`);
    assert.equal(Object.keys(esm).length, names.length * 2);
    assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
    for (const name of names) {
      const short = shortName(name);
      const suffixed = componentName(name, style);
      assert.ok(esm[short], `Missing ${style} ${short}`);
      assert.equal(esm[short], icons[suffixed]);
      assert.equal(cjs[short], common[suffixed]);
      if (style === 'regular') {
        assert.equal(icons[short], icons[suffixed]);
        assert.equal(common[short], common[suffixed]);
      }
    }
  }
});

test('slash-divider exports the same slash component in every style and module format', async () => {
  for (const style of manifest.styles) {
    const alias = componentName('slash-divider', style);
    const canonical = componentName('slash', style);
    const stylePath = `@fos-icons/react/${style}`;
    assert.equal(icons[alias], icons[canonical]);
    assert.equal((await import(stylePath))[alias], icons[canonical]);
    assert.equal((await import(`${stylePath}/slash-divider`)).default, icons[canonical]);
    const target = require('@fos-icons/react')[canonical];
    assert.equal(require('@fos-icons/react')[alias], target);
    assert.equal(require(stylePath)[alias], target);
    assert.equal(require(`${stylePath}/slash-divider`).default, target);
  }
});

test('repeated icons have unique, locally resolving mask and clip IDs', () => {
  const svg = renderToStaticMarkup(createElement(
    Fragment,
    null,
    ...Array.from({ length: 3 }, (_, key) => createElement(icons.CreditCardPlusRegular, { key })),
  ));
  const document = new DOMParser().parseFromString(`<main>${svg}</main>`, 'text/xml');
  const allIds = Array.from(document.getElementsByTagName('*'))
    .map(node => node.getAttribute('id')).filter(Boolean);
  assert.equal(new Set(allIds).size, allIds.length);
  assert.ok(allIds.length >= 6);
  for (const root of Array.from(document.getElementsByTagName('main')[0].childNodes)) {
    const localIds = new Set(elements(root).map(node => node.getAttribute('id')).filter(Boolean));
    for (const node of elements(root)) {
      for (const attribute of Array.from(node.attributes)) {
        for (const [, id] of attribute.value.matchAll(/url\(#([^)]+)\)/g)) {
          assert.ok(localIds.has(id), `Broken local reference ${id}`);
        }
      }
    }
  }
});

test('icons are decorative by default and support titles and caller-provided labels', () => {
  let svg = parse(renderToStaticMarkup(createElement(Camera)));
  assert.equal(svg.getAttribute('aria-hidden'), 'true');
  assert.equal(svg.getAttribute('focusable'), 'false');
  assert.equal(svg.getAttribute('role'), null);
  svg = parse(renderToStaticMarkup(createElement(Camera, { title: 'A <camera> & photo' })));
  assert.equal(svg.getAttribute('role'), 'img');
  assert.equal(svg.getAttribute('aria-hidden'), null);
  const title = svg.getElementsByTagName('title')[0];
  assert.equal(title.textContent, 'A <camera> & photo');
  assert.equal(svg.getAttribute('aria-labelledby'), title.getAttribute('id'));
  svg = parse(renderToStaticMarkup(createElement(Camera, {
    title: 'Tooltip', titleId: 'camera-title', 'aria-label': 'Take a photo',
  })));
  assert.equal(svg.getAttribute('aria-label'), 'Take a photo');
  assert.equal(svg.getAttribute('aria-labelledby'), null);
  assert.equal(svg.getElementsByTagName('title')[0].getAttribute('id'), 'camera-title');
  svg = parse(renderToStaticMarkup(createElement(Camera, {
    title: 'Tooltip', 'aria-labelledby': 'external-label', role: 'presentation',
    'aria-hidden': true,
  })));
  assert.equal(svg.getAttribute('aria-labelledby'), 'external-label');
  assert.equal(svg.getAttribute('role'), 'presentation');
  assert.equal(svg.getAttribute('aria-hidden'), 'true');
});

test('size, SVG props, color roles, and style overrides reach the SVG', () => {
  const svg = parse(renderToStaticMarkup(createElement(icons.CreditCardPlusRegular, {
    size: '2em',
    width: 40,
    color: 'purple',
    primaryColor: 'red',
    secondaryColor: 'orange',
    modifierColor: 'green',
    className: 'example',
    'data-testid': 'icon',
    style: { '--fos-secondary': 'pink', opacity: 0.5 },
  })));
  assert.equal(svg.getAttribute('width'), '40');
  assert.equal(svg.getAttribute('height'), '2em');
  assert.equal(svg.getAttribute('viewBox'), '0 0 24 24');
  assert.equal(svg.getAttribute('color'), 'purple');
  assert.equal(svg.getAttribute('class'), 'example');
  assert.equal(svg.getAttribute('data-testid'), 'icon');
  assert.match(svg.getAttribute('style'), /--fos-primary:red/);
  assert.match(svg.getAttribute('style'), /--fos-secondary:pink/);
  assert.match(svg.getAttribute('style'), /--fos-modifier:green/);
  assert.match(svg.getAttribute('style'), /opacity:0.5/);
  const primary = parse(renderToStaticMarkup(createElement(Camera, { primaryColor: 'teal' })));
  assert.equal(primary.getAttribute('color'), 'teal');
});

test('named imports tree-shake down to the requested icon and shared runtime', async () => {
  for (const [statement, file] of [
    ["export { CameraRegular } from '@fos-icons/react';", 'regular/camera.js'],
    ["export { Camera } from '@fos-icons/react';", 'regular/camera.js'],
    ["export { Camera } from '@fos-icons/react/regular';", 'regular/camera.js'],
    ["export { Camera } from '@fos-icons/react/filled';", 'filled/camera.js'],
  ]) {
    const result = await bundle({
      stdin: { contents: statement, resolveDir: packageRoot },
      bundle: true,
      format: 'esm',
      platform: 'browser',
      external: ['react'],
      write: false,
      metafile: true,
      logLevel: 'silent',
    });
    const retained = Object.values(result.metafile.outputs).flatMap(output =>
      Object.entries(output.inputs)
        .filter(([name, data]) => /dist\/esm\/(regular|filled|duocolor|duotone)\/[^/]+\.js$/.test(name)
          && data.bytesInOutput > 0)
        .map(([name]) => name));
    assert.equal(retained.length, 1, statement);
    assert.ok(retained[0].endsWith(`/${file}`), statement);
  }
});

test('SVG conversion preserves presentation and namespace attributes and rejects malformed input', () => {
  const [, props, nodes] = parseSvg(
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
      + 'width="24" height="24" viewBox="0 0 24 24"><use xlink:href="#a" '
      + 'stroke-width="1.25" mask-type="luminance" aria-label="test"/></svg>',
    'fixture',
  );
  assert.equal(props.xmlns, undefined);
  assert.equal(nodes[0][1].xlinkHref, '#a');
  assert.equal(nodes[0][1].strokeWidth, '1.25');
  assert.equal(nodes[0][1]['mask-type'], 'luminance');
  assert.equal(nodes[0][1]['aria-label'], 'test');
  assert.throws(() => parseSvg('<svg><path></svg>', 'broken'));
  assert.throws(() => parseSvg('<!DOCTYPE svg><svg/>', 'broken'));
  assert.throws(() => parseSvg('<svg xmlns="http://www.w3.org/2000/svg"/>', 'broken'));
  assert.equal(componentName('4k-sparkles', 'duocolor'), 'Icon4kSparklesDuocolor');
});

test('strokeWidth and absoluteStrokeWidth scale the strokes like Lucide', () => {
  const widths = props => Array.from(parse(renderToStaticMarkup(createElement(icons.CameraRegular, props)))
    .getElementsByTagName('*')).map(node => node.getAttribute('stroke-width')).filter(Boolean);
  const base = widths({});
  assert.ok(base.length > 0 && base.every(value => value === '1.25'));
  assert.ok(widths({ strokeWidth: 2 }).every(value => value === '2'));
  assert.ok(widths({ size: 48, absoluteStrokeWidth: true }).every(value => value === '0.625'));
  assert.ok(widths({ size: 16, strokeWidth: 2, absoluteStrokeWidth: true }).every(value => value === '3'));
  // A CSS size cannot be measured, so absoluteStrokeWidth leaves the width alone.
  assert.ok(widths({ size: '2em', absoluteStrokeWidth: true }).every(value => value === '1.25'));
  const root = parse(renderToStaticMarkup(createElement(icons.CameraRegular, { strokeWidth: 2, absoluteStrokeWidth: true })));
  assert.equal(root.hasAttribute('stroke-width'), false);
  assert.equal(root.hasAttribute('absoluteStrokeWidth'), false);
});

test('flip and rotate wrap the artwork in one transform around the 24-grid centre', () => {
  const svg = props => parse(renderToStaticMarkup(createElement(Camera, props)));
  const group = props => {
    const root = svg(props);
    const groups = Array.from(root.childNodes).filter(node => node.nodeName === 'g' && /^(rotate|matrix)\(/.test(node.getAttribute('transform') ?? ''));
    return groups.length ? groups[0].getAttribute('transform') : null;
  };
  assert.equal(group({}), null);
  assert.equal(group({ rotate: 0 }), null);
  assert.equal(group({ rotate: 360 }), null);
  assert.equal(group({ flip: 'sideways' }), null);
  assert.equal(group({ flip: 'horizontal' }), 'matrix(-1 0 0 1 24 0)');
  assert.equal(group({ flip: 'vertical' }), 'matrix(1 0 0 -1 0 24)');
  assert.equal(group({ flip: 'both' }), 'matrix(-1 0 0 -1 24 24)');
  assert.equal(group({ rotate: 90 }), 'rotate(90 12 12)');
  assert.equal(group({ rotate: -45, flip: 'horizontal' }), 'rotate(-45 12 12) matrix(-1 0 0 1 24 0)');
  const flipped = svg({ flip: 'horizontal', title: 'Camera' });
  assert.equal(flipped.getAttribute('width'), '24');
  assert.equal(flipped.firstChild.nodeName, 'title', 'the title stays outside the transform');
  assert.equal(flipped.getAttribute('flip'), null);
  assert.equal(flipped.getAttribute('rotate'), null);
});
