// Lucide-compatible stroke props. strokeWidth sets the width of the standard
// 1.25 line; lines drawn at other widths keep their proportion to it.
// absoluteStrokeWidth keeps the rendered width constant for a numeric size.
const BASE_STROKE = 1.25;

/**
 * @param {number | string | undefined} strokeWidth
 * @param {boolean | undefined} absoluteStrokeWidth
 * @param {number | string | undefined} size
 * @returns {number | null}
 */
export function strokeScale(strokeWidth, absoluteStrokeWidth, size) {
  let scale = 1;
  if (strokeWidth != null && strokeWidth !== '') {
    const width = Number(strokeWidth);
    if (!(width >= 0)) return null;
    scale = width / BASE_STROKE;
  }
  const pixels = Number(size);
  if (absoluteStrokeWidth && pixels > 0) scale *= 24 / pixels;
  return scale === 1 ? null : scale;
}

/**
 * @param {string} value
 * @param {number | null} scale
 * @returns {string}
 */
// flip mirrors the icon ('horizontal', 'vertical' or 'both'); rotate turns it
// clockwise by that many degrees. Both act around the centre of the 24 grid.
export function iconTransform(flip, rotate) {
  const h = flip === 'horizontal' || flip === 'both';
  const v = flip === 'vertical' || flip === 'both';
  const degrees = Number(rotate);
  const turn = rotate != null && rotate !== '' && Number.isFinite(degrees) && degrees % 360 !== 0;
  const parts = [];
  if (turn) parts.push(`rotate(${Math.round(degrees * 1e4) / 1e4} 12 12)`);
  if (h || v) parts.push(`matrix(${h ? -1 : 1} 0 0 ${v ? -1 : 1} ${h ? 24 : 0} ${v ? 24 : 0})`);
  return parts.length ? parts.join(' ') : null;
}

export function scaleStroke(value, scale) {
  if (scale == null) return value;
  const width = Number(value) * scale;
  return Number.isFinite(width) ? String(Math.round(width * 1e4) / 1e4) : value;
}

/**
 * @param {Record<string, string>} attributes
 * @param {string} prefix
 * @param {number | null} scale
 * @returns {Record<string, string | number>}
 */
export function scopeAttributes(attributes, prefix, scale) {
  /** @type {Record<string, string | number>} */
  const scoped = {};
  for (const [name, value] of Object.entries(attributes)) {
    if (name === 'id') {
      scoped[name] = `${prefix}-${value}`;
    } else if ((name === 'href' || name === 'xlink:href') && value.startsWith('#')) {
      scoped[name] = `#${prefix}-${value.slice(1)}`;
    } else if (name === 'stroke-width') {
      scoped[name] = scaleStroke(value, scale);
    } else {
      scoped[name] = value.replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`);
    }
  }
  return scoped;
}
