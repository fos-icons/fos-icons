const nativeTags = new Set(['g', 'path', 'circle', 'ellipse', 'rect', 'line',
  'polyline', 'polygon', 'defs', 'clipPath', 'mask', 'use', 'linearGradient', 'stop']);
const defaultColor = [0, '#000000'];
const role = { primary: 1, secondary: 2, modifier: 3 };

export function nativeArtwork(root, filename) {
  const clips = new Map();
  const viewportClips = [];
  const ids = new Set();

  function collect({ tag, attributes, children }) {
    if (attributes.id) {
      if (ids.has(attributes.id)) throw new Error(`${filename}: duplicate SVG ID ${attributes.id}`);
      ids.add(attributes.id);
    }
    if (tag === 'clipPath' && children.length === 1 && children[0].attributes['clip-rule'] === 'evenodd') {
      clips.set(attributes.id, 'evenodd');
    }
    children.forEach(collect);
  }
  collect(root);

  function paint(value, inherited) {
    if (value === 'currentColor') return inherited;
    if (!value.startsWith('var(')) return value;
    // Shaded hatching: native has no CSS variables, so it uses the stroke color.
    if (value === 'var(--fos-shade, currentColor)') return inherited;
    const match = /^var\(--fos-(primary|secondary|modifier),\s*(#[0-9a-f]{6})\)$/i.exec(value);
    if (!match) throw new Error(`${filename}: unsupported color token ${value}`);
    return [role[match[1]], match[2]];
  }

  function lower({ tag, attributes, children }, inherited) {
    const { color, ...attrs } = attributes;
    const current = color ? paint(color, inherited) : inherited;
    const nodes = children.map((child) => lower(child, current));
    if (tag === 'svg') {
      // One native Svg root keeps all masks/clip paths in the same scope.
      const { x = 0, y = 0, width, height, viewBox, fill, ...rest } = attrs;
      const [minX, minY, boxWidth, boxHeight] = viewBox.split(/\s+/).map(Number);
      const scale = Number(width) / boxWidth;
      if (Object.keys(rest).length || fill !== 'none'
        || ![Number(x), Number(y), minX, minY, scale].every(Number.isFinite)
        || !(scale > 0) || Math.abs(scale - Number(height) / boxHeight) > 1e-9) {
        throw new Error(`${filename}: unsupported nested SVG viewport`);
      }
      if (Number(x) === 0 && Number(y) === 0 && scale === 1 && minX === 0 && minY === 0
        && boxWidth === 24 && boxHeight === 24) return ['g', {}, nodes];
      const id = `fos-viewport-${viewportClips.length}`;
      if (ids.has(id)) throw new Error(`${filename}: generated ID collision: ${id}`);
      viewportClips.push(['clipPath', { id }, [['rect', { x, y, width, height }, []]]]);
      return ['g', { clipPath: `url(#${id})`, clipRule: 'nonzero' }, [
        ['g', { transform: `translate(${Number(x) - minX * scale} ${Number(y) - minY * scale}) scale(${scale})` }, nodes],
      ]];
    }
    if (!nativeTags.has(tag)) throw new Error(`${filename}: unsupported native SVG tag ${tag}`);
    const props = {};
    for (const [key, value] of Object.entries(attrs)) {
      const name = key.replace(/[-:]([a-z])/g, (_, letter) => letter.toUpperCase());
      if (name === 'clipPathUnits') {
        if (value !== 'userSpaceOnUse') throw new Error(`${filename}: unsupported clip units`);
        continue;
      }
      if (name === 'opacity' && value.startsWith('var(')) {
        // Shaded hatching opacity: native uses the default.
        const match = /^var\(--fos-shade-opacity,\s*(0?\.\d+|1|0)\)$/.exec(value);
        if (!match) throw new Error(`${filename}: unsupported opacity token ${value}`);
        props.opacity = match[1];
        continue;
      }
      props[name] = name === 'fill' || name === 'stroke' || name === 'stopColor' ? paint(value, current) : value;
    }
    // On Android the clip rule for a single compound path is read from the clipped element.
    if (props.clipPath) props.clipRule = clips.get(props.clipPath.slice(5, -1)) ?? 'nonzero';
    return [tag, props, nodes];
  }

  const rootPaint = root.attributes.color ? paint(root.attributes.color, defaultColor) : defaultColor;
  const nodes = root.children.map((child) => lower(child, rootPaint));
  return viewportClips.length ? [['defs', {}, viewportClips], ...nodes] : nodes;
}
