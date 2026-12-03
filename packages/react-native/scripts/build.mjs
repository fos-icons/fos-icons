import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOMParser } from '@xmldom/xmldom';
import { componentName, packageStyles, parseSvg } from '../../../scripts/framework-svg.mjs';
import { aliasModule, iconAliasExports } from '../../../scripts/icon-aliases.mjs';
import { nativeArtwork } from './native-artwork.mjs';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'));
const styles = packageStyles(manifest.styles);
if (manifest.schemaVersion !== 1 || manifest.grid !== 24 || manifest.license !== 'MIT'
  || manifest.iconCount !== manifest.icons.length) {
  throw new Error('Unsupported or inconsistent SVG manifest');
}

const outputs = new Map();
const names = new Set();
const excluded = new Set(manifest.source.excludedBrands);
const typeExports = (relative) => `export type { FosIcon, IconProps } from '${relative}types.js';\n`;
for (const style of styles) {
  const entries = [];
  for (const icon of manifest.icons) {
    const name = componentName(icon.name, style);
    const relative = `icons/${style}/${icon.name}.svg`;
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(icon.name) || excluded.has(icon.name)
      || names.has(name) || icon.files[style] !== relative) {
      throw new Error(`Invalid, excluded, or duplicate icon: ${relative}`);
    }
    names.add(name);
    const source = await readFile(path.join(root, relative), 'utf8');
    if (createHash('sha256').update(source).digest('hex') !== icon.sha256[style]) {
      throw new Error(`Manifest digest mismatch: ${relative}`);
    }
    const artwork = nativeArtwork(parseSvg(DOMParser, source, relative), relative);
    outputs.set(`${style}/${icon.name}.js`, `import { createIcon } from '../runtime.js';\n`
      + `export const ${name} = /*#__PURE__*/ createIcon(${JSON.stringify(name)}, ${JSON.stringify(artwork)});\n`
      + `export default ${name};\n`);
    outputs.set(`${style}/${icon.name}.d.ts`, `import type { FosIcon } from '../types.js';\n`
      + `export declare const ${name}: FosIcon;\nexport default ${name};\n`);
    entries.push(`export { ${name} } from './${icon.name}.js';`);
  }
  for (const { alias, target, name, original } of iconAliasExports(manifest, style, componentName, names)) {
    const module = aliasModule(target, original, name);
    outputs.set(`${style}/${alias}.js`, module);
    outputs.set(`${style}/${alias}.d.ts`, module);
    entries.push(`export { ${name} } from './${alias}.js';`);
  }
  const index = `${entries.join('\n')}\n`;
  outputs.set(`${style}/index.js`, index);
  outputs.set(`${style}/index.d.ts`, typeExports('../') + index);
}
outputs.set('index.js', styles.map((style) => `export * from './${style}/index.js';`).join('\n') + '\n');
outputs.set('index.d.ts', typeExports('./') + outputs.get('index.js'));
for (const file of ['runtime.js', 'types.d.ts']) {
  outputs.set(file, await readFile(new URL(`../src/${file}`, import.meta.url), 'utf8'));
}
await mkdir(dist, { recursive: true });
for (const style of styles) await mkdir(path.join(dist, style), { recursive: true });
for (const existing of await readdir(dist, { recursive: true })) {
  if (/\.(js|ts)$/.test(existing) && !outputs.has(existing)) await unlink(path.join(dist, existing));
}
const files = [...outputs];
for (let offset = 0; offset < files.length; offset += 64) {
  await Promise.all(files.slice(offset, offset + 64).map(([file, contents]) => writeFile(path.join(dist, file), contents)));
}
await copyFile(path.join(root, 'LICENSE'), path.join(dist, 'LICENSE'));
console.log(`Built ${names.size} React Native exports from ${manifest.iconCount} icons in ${styles.length} styles.`);
