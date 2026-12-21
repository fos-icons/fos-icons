import type { Component } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface IconProps extends Omit<JSX.IntrinsicElements['svg'], 'children' | 'color'> {
  size?: number | string;
  color?: string;
  primaryColor?: string;
  secondaryColor?: string;
  modifierColor?: string;
  strokeWidth?: number | string;
  absoluteStrokeWidth?: boolean;
  /** Mirror the icon: 'horizontal' (left–right), 'vertical' (top–bottom) or 'both'. */
  flip?: 'horizontal' | 'vertical' | 'both';
  /** Turn the icon clockwise by this many degrees, around its centre. */
  rotate?: number;
  title?: string;
  titleId?: string;
}

export type FosIcon = Component<IconProps>;
