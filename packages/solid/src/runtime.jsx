import { createUniqueId, omit } from 'solid-js';
import { dynamic } from '@solidjs/web';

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
function strokeScale(strokeWidth, absoluteStrokeWidth, size) {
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
function scaleStroke(value, scale) {
  if (scale == null) return value;
  const width = Number(value) * scale;
  return Number.isFinite(width) ? String(Math.round(width * 1e4) / 1e4) : value;
}

function scopeAttributes(attributes, prefix, scale) {
  return Object.fromEntries(Object.entries(attributes).map(([name, value]) => {
    if (name === 'id') return [name, `${prefix}-${value}`];
    if ((name === 'href' || name === 'xlink:href') && value.startsWith('#')) {
      return [name, `#${prefix}-${value.slice(1)}`];
    }
    if (name === 'stroke-width') return [name, scaleStroke(value, scale)];
    return [name, value.replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`)];
  }));
}

function renderNode(node, prefix, props) {
  const Tag = dynamic(() => node.tag, { static: true });
  return (
    <Tag {...scopeAttributes(node.attributes, prefix, strokeScale(props.strokeWidth, props.absoluteStrokeWidth, props.size ?? 24))}>
      {node.children.map(child => renderNode(child, prefix, props))}
    </Tag>
  );
}

function iconStyle(props) {
  const colors = {};
  if (props.primaryColor != null) colors['--fos-primary'] = props.primaryColor;
  if (props.secondaryColor != null) colors['--fos-secondary'] = props.secondaryColor;
  if (props.modifierColor != null) colors['--fos-modifier'] = props.modifierColor;
  if (!Object.keys(colors).length) return props.style;
  if (typeof props.style !== 'string') return { ...colors, ...props.style };
  return [...Object.entries(colors).map(([key, value]) => `${key}:${value}`), props.style].join(';');
}

// flip mirrors the icon ('horizontal', 'vertical' or 'both'); rotate turns it
// clockwise by that many degrees. Both act around the centre of the 24 grid.
function iconTransform(flip, rotate) {
  const h = flip === 'horizontal' || flip === 'both';
  const v = flip === 'vertical' || flip === 'both';
  const degrees = Number(rotate);
  const turn = rotate != null && rotate !== '' && Number.isFinite(degrees) && degrees % 360 !== 0;
  const parts = [];
  if (turn) parts.push(`rotate(${Math.round(degrees * 1e4) / 1e4} 12 12)`);
  if (h || v) parts.push(`matrix(${h ? -1 : 1} 0 0 ${v ? -1 : 1} ${h ? 24 : 0} ${v ? 24 : 0})`);
  return parts.length ? parts.join(' ') : null;
}

export function createIcon(nodes, sourceColor) {
  return function FosIcon(local) {
    const attributes = omit(local,
      'size', 'color', 'primaryColor', 'secondaryColor', 'modifierColor', 'strokeWidth', 'absoluteStrokeWidth', 'flip', 'rotate',
      'title', 'titleId', 'style', 'aria-label', 'aria-labelledby', 'children',
    );
    const id = `fos-${createUniqueId()}`;
    const titleId = () => local.titleId ?? `${id}-title`;
    const named = () => Boolean(local.title || local['aria-label'] || local['aria-labelledby']);

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={local.size ?? 24}
        height={local.size ?? 24}
        viewBox="0 0 24 24"
        fill="none"
        color={local.color ?? local.primaryColor ?? sourceColor}
        focusable="false"
        role={named() ? 'img' : undefined}
        aria-hidden={named() ? undefined : 'true'}
        aria-label={local['aria-label']}
        aria-labelledby={local['aria-labelledby'] ?? (local.title && !local['aria-label'] ? titleId() : undefined)}
        style={iconStyle(local)}
        {...attributes}
      >
        {local.title ? <title id={titleId()}>{local.title}</title> : undefined}
        {(() => {
          const transform = iconTransform(local.flip, local.rotate);
          const artwork = nodes.map(node => renderNode(node, id, local));
          return transform ? <g transform={transform}>{artwork}</g> : artwork;
        })()}
      </svg>
    );
  };
}
