/** The styles in this public repository. Duocolor, Duotone and Shaded are Pro (private fos-icons-pro). */
export const freeStyles = ['regular', 'filled'];
/** A Pro build (pack:release --tier pro) merges the private artwork back in. */
export const allStyles = ['regular', 'filled', 'duocolor', 'duotone', 'shaded'];

/** The styles a package build may generate: the free pair, or all of them in a Pro build. */
export function packageStyles(styles) {
  const json = JSON.stringify(styles);
  if (json === JSON.stringify(freeStyles) || json === JSON.stringify(allStyles)) return [...styles];
  throw new Error(`Unsupported icon styles: ${json}`);
}
const tags = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line',
  'polyline', 'polygon', 'defs', 'clipPath', 'mask', 'use',
  'linearGradient', 'stop']);
const namespace = 'http://www.w3.org/2000/svg';

/** The name without its style: camera → Camera. */
export function shortName(name) {
  const pascal = name.split('-').map(part => part[0].toUpperCase() + part.slice(1)).join('');
  return `${/^\d/.test(pascal) ? 'Icon' : ''}${pascal}`;
}

export function componentName(name, style) {
  return `${shortName(name)}${style[0].toUpperCase()}${style.slice(1)}`;
}

/**
 * Every icon and alias name with its short component name. Each style entry
 * point exports the short names (Camera) next to the suffixed ones
 * (CameraRegular). The package root takes its short names from Regular only:
 * `export *` drops a name that two styles share, so the other styles re-export
 * just their suffixed names there, from suffixed.js.
 */
export function shortNames(manifest, styles) {
  const names = [...manifest.icons.map(icon => icon.name), ...Object.keys(manifest.iconAliases ?? {})];
  const taken = new Set(['FosIcon', 'IconProps', 'IconStyle',
    ...names.flatMap(name => styles.map(style => componentName(name, style)))]);
  const result = new Map();
  for (const name of names) {
    if (name === 'suffixed' || name === 'index') throw new Error(`Icon name is reserved for a build file: ${name}`);
    const short = shortName(name);
    if (taken.has(short)) throw new Error(`Short name collision: ${short}`);
    taken.add(short);
    result.set(name, short);
  }
  return result;
}

/** The style whose short names the package root exports. */
export const rootStyle = 'regular';

export function parseSvg(DOMParser, source, filename) {
  if (/<!DOCTYPE|<!ENTITY/i.test(source)) throw new Error(`${filename}: unsupported XML declarations`);
  const document = new DOMParser({
    onError(level, message) {
      throw new Error(`${filename}: ${level}: ${message}`);
    },
  }).parseFromString(source, 'image/svg+xml');
  const root = document.documentElement;
  if (root.localName !== 'svg' || root.namespaceURI !== namespace
    || root.getAttribute('viewBox') !== '0 0 24 24'
    || root.getAttribute('width') !== '24' || root.getAttribute('height') !== '24'
    || root.getAttribute('fill') !== 'none') {
    throw new Error(`${filename}: expected a 24px unfilled SVG root`);
  }
  function visit(node) {
    if (!tags.has(node.localName) || node.namespaceURI !== namespace) {
      throw new Error(`${filename}: unsupported element ${node.nodeName}`);
    }
    const attributes = {};
    for (const { name, value } of Array.from(node.attributes)) {
      if (/^on/i.test(name) || name === 'style') {
        throw new Error(`${filename}: unsupported attribute ${name}`);
      }
      if (!name.startsWith('xmlns')) attributes[name] = value;
    }
    const children = [];
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === 1) children.push(visit(child));
      else if (child.nodeType !== 8 && child.nodeValue.trim()) {
        throw new Error(`${filename}: unsupported SVG text`);
      }
    }
    return { tag: node.localName, attributes, children };
  }
  const parsed = visit(root);
  for (const attribute of Object.keys(parsed.attributes)) {
    if (!['width', 'height', 'fill', 'viewBox', 'color'].includes(attribute)) {
      throw new Error(`${filename}: unsupported root attribute ${attribute}`);
    }
  }
  return parsed;
}
