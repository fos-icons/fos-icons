import type { Component } from 'svelte';
import type { SVGAttributes } from 'svelte/elements';

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'color' | 'children'> {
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

export interface IconNode {
  tag: string;
  attributes: Record<string, string>;
  children: IconNode[];
}
