import { createElement, forwardRef, useId } from 'react';
import { Platform } from 'react-native';
import { Svg, G, Path, Circle, Ellipse, Rect, Line, Polyline, Polygon, Defs, ClipPath, Mask, Use, LinearGradient, Stop } from 'react-native-svg';

// Lucide-compatible stroke props. strokeWidth sets the width of the standard
// 1.25 line; lines drawn at other widths keep their proportion to it.
// absoluteStrokeWidth keeps the rendered width constant for a numeric size.
const BASE_STROKE = 1.25;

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

function scaleStroke(value, scale) {
  if (scale == null) return value;
  const width = Number(value) * scale;
  return Number.isFinite(width) ? String(Math.round(width * 1e4) / 1e4) : value;
}

const components = { g: G, path: Path, circle: Circle, ellipse: Ellipse, rect: Rect,
  line: Line, polyline: Polyline, polygon: Polygon, defs: Defs, clipPath: ClipPath, mask: Mask, use: Use,
  linearGradient: LinearGradient, stop: Stop };

function renderNode([tag, attrs, children], prefix, colors, scale, key) {
  const props = { key };
  for (const [name, value] of Object.entries(attrs)) {
    if (name === 'strokeWidth') {
      props.strokeWidth = scaleStroke(value, scale);
    } else if (Array.isArray(value)) {
      props[name] = colors[value[0]] ?? value[1];
    } else if (name === 'id') {
      props.id = `${prefix}-${value}`;
    } else if (typeof value === 'string') {
      props[name === 'xlinkHref' ? 'href' : name] = (name === 'href' || name === 'xlinkHref') && value.startsWith('#')
        ? `#${prefix}-${value.slice(1)}`
        : value.replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`);
    } else {
      props[name] = value;
    }
  }
  return createElement(components[tag], props, ...children.map((node, i) => renderNode(node, prefix, colors, scale, i)));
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

export function createIcon(name, nodes) {
  const Icon = forwardRef(function FosIcon({
    size = 24, color, primaryColor, secondaryColor, modifierColor, strokeWidth, absoluteStrokeWidth = false, flip, rotate,
    accessibilityLabel, accessible = Boolean(accessibilityLabel), ...props
  }, ref) {
    const id = useId();
    const prefix = `fos-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
    const colors = [color, primaryColor ?? color, secondaryColor, modifierColor];
    const scale = strokeScale(strokeWidth, absoluteStrokeWidth, size);
    const transform = iconTransform(flip, rotate);
    const accessibility = Platform.OS === 'web'
      ? accessible ? { role: 'img', 'aria-label': accessibilityLabel } : { 'aria-hidden': true }
      : { accessible, accessibilityLabel, accessibilityRole: 'image', importantForAccessibility: accessible ? 'auto' : 'no-hide-descendants' };
    return createElement(Svg, {
      width: size, height: size, ...accessibility,
      ...props, viewBox: '0 0 24 24', fill: 'none', ref,
    }, ...(transform
      ? [createElement(G, { transform, key: 'fos-transform' }, ...nodes.map((node, i) => renderNode(node, prefix, colors, scale, i)))]
      : nodes.map((node, i) => renderNode(node, prefix, colors, scale, i))));
  });
  Icon.displayName = name;
  return Icon;
}
