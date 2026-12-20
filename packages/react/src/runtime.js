'use client';

import { createElement, forwardRef, useId } from 'react';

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

function scopeProps(props, prefix, scale) {
  const scoped = {};
  for (const [name, value] of Object.entries(props)) {
    if (name === 'strokeWidth') {
      scoped.strokeWidth = scaleStroke(value, scale);
    } else if (name === 'id') {
      scoped.id = `${prefix}-${value}`;
    } else if (typeof value === 'string') {
      scoped[name] = value.replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${prefix}-${id})`);
      if ((name === 'href' || name === 'xlinkHref') && value.startsWith('#')) {
        scoped[name] = `#${prefix}-${value.slice(1)}`;
      }
    } else {
      scoped[name] = value;
    }
  }
  return scoped;
}

function renderNode([tag, props, children], prefix, scale, key) {
  return createElement(
    tag,
    { ...scopeProps(props, prefix, scale), key },
    ...children.map((child, index) => renderNode(child, prefix, scale, index)),
  );
}

export function createIcon(name, rootProps, nodes) {
  const Icon = forwardRef(function FosIcon(
    {
      size = 24,
      color,
      primaryColor,
      secondaryColor,
      modifierColor,
      strokeWidth,
      absoluteStrokeWidth = false,
      title,
      titleId,
      style,
      children,
      ...props
    },
    ref,
  ) {
    const prefix = `fos-${useId()}`;
    const scale = strokeScale(strokeWidth, absoluteStrokeWidth, size);
    const hasName = Boolean(title || props['aria-label'] || props['aria-labelledby']);
    const labelledBy = title && !props['aria-label'] && !props['aria-labelledby']
      ? titleId ?? `${prefix}-title`
      : props['aria-labelledby'];
    const mergedStyle = {
      ...(primaryColor != null && { '--fos-primary': primaryColor }),
      ...(secondaryColor != null && { '--fos-secondary': secondaryColor }),
      ...(modifierColor != null && { '--fos-modifier': modifierColor }),
      ...style,
    };

    return createElement(
      'svg',
      {
        ...scopeProps(rootProps, prefix, scale),
        width: size,
        height: size,
        focusable: false,
        ...(hasName ? { role: 'img' } : { 'aria-hidden': true }),
        ...props,
        ...(color != null || primaryColor != null
          ? { color: color ?? primaryColor }
          : {}),
        ...(labelledBy ? { 'aria-labelledby': labelledBy } : {}),
        ...(Object.keys(mergedStyle).length ? { style: mergedStyle } : {}),
        ref,
      },
      title ? createElement('title', { id: titleId ?? `${prefix}-title` }, title) : null,
      ...nodes.map((node, index) => renderNode(node, prefix, scale, index)),
      children,
    );
  });
  Icon.displayName = name;
  return Icon;
}
