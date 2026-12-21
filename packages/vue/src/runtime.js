import * as Vue from 'vue';

const { defineComponent, h } = Vue;
// Vue 3.5+ provides SSR- and hydration-stable IDs. Older 3.x releases fall
// back to a per-runtime counter, which is unique but not hydration-stable.
const vueUseId = Vue.useId;
let fallbackId = 0;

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

function scaleStroke(value, scale) {
  if (scale == null) return value;
  const width = Number(value) * scale;
  return Number.isFinite(width) ? String(Math.round(width * 1e4) / 1e4) : value;
}

function instanceId() {
  const id = vueUseId ? vueUseId() : undefined;
  return id ? `fos-${id}` : `fos-f${(fallbackId += 1).toString(36)}`;
}

function scopeProps(props, prefix, scale) {
  const scoped = {};
  for (const [name, value] of Object.entries(props)) {
    if (name === 'stroke-width') {
      scoped[name] = scaleStroke(value, scale);
    } else if (name === 'id') {
      scoped.id = `${prefix}-${value}`;
    } else if ((name === 'href' || name === 'xlink:href') && value.startsWith('#')) {
      scoped[name] = `#${prefix}-${value.slice(1)}`;
    } else {
      scoped[name] = value.replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`);
    }
  }
  return scoped;
}

function renderNode([tag, props, children], prefix, scale) {
  return h(tag, scopeProps(props, prefix, scale), children.map(child => renderNode(child, prefix, scale)));
}

const iconProps = {
  size: { type: [Number, String], default: 24 },
  color: String,
  primaryColor: String,
  secondaryColor: String,
  modifierColor: String,
  strokeWidth: [Number, String],
  absoluteStrokeWidth: Boolean,
  flip: String,
  rotate: [Number, String],
  title: String,
  titleId: String,
};

export function createIcon(name, rootProps, nodes) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: iconProps,
    setup(props, { attrs, slots }) {
      const prefix = instanceId();
      return () => {
        const label = attrs['aria-label'];
        const labelledBy = attrs['aria-labelledby'];
        const titleId = props.titleId ?? `${prefix}-title`;
        const hasName = Boolean(props.title || label || labelledBy);
        const variables = {};
        if (props.primaryColor != null) variables['--fos-primary'] = props.primaryColor;
        if (props.secondaryColor != null) variables['--fos-secondary'] = props.secondaryColor;
        if (props.modifierColor != null) variables['--fos-modifier'] = props.modifierColor;
        const color = props.color ?? props.primaryColor;
        const scale = strokeScale(props.strokeWidth, props.absoluteStrokeWidth, props.size);
        const transform = iconTransform(props.flip, props.rotate);

        return h(
          'svg',
          {
            ...scopeProps(rootProps, prefix, scale),
            width: props.size,
            height: props.size,
            focusable: 'false',
            ...(hasName ? { role: 'img' } : { 'aria-hidden': 'true' }),
            ...attrs,
            ...(color != null ? { color } : {}),
            ...(props.title && !label && !labelledBy ? { 'aria-labelledby': titleId } : {}),
            // Caller styles follow, so they override the color-prop variables.
            ...(Object.keys(variables).length ? { style: [variables, attrs.style] } : {}),
          },
          [
            ...(props.title ? [h('title', { id: titleId }, props.title)] : []),
            ...(transform
              ? [h('g', { transform }, nodes.map(node => renderNode(node, prefix, scale)))]
              : nodes.map(node => renderNode(node, prefix, scale))),
            ...(slots.default?.() ?? []),
          ],
        );
      };
    },
  });
}
