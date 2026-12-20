import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const auditDirectory = process.argv[2];
const manifest = JSON.parse(readFileSync(new URL('../../../manifest.json', import.meta.url)));
const samples = ['home', 'filter-lines-x', 'user-down', 'fuel-pump', 'abacus'];
const names = auditDirectory ? manifest.icons.map(icon => icon.name) : samples;
for (const style of ['regular', 'filled']) {
  if (auditDirectory) mkdirSync(path.join(auditDirectory, style), { recursive: true });
  for (const name of names) {
    const svg = readFileSync(new URL(`../../../icons/${style}/${name}.svg`, import.meta.url));
    const image = new Resvg(svg, {
      fitTo: { mode: 'width', value: auditDirectory ? 48 : 96 },
      font: { loadSystemFonts: false },
    }).render();
    const destination = auditDirectory
      ? path.join(auditDirectory, style, `${name}.png`)
      : new URL(`../Tests/FosIconsTests/Fixtures/${name}-${style}.png`, import.meta.url);
    writeFileSync(destination, image.asPng());
  }
}
