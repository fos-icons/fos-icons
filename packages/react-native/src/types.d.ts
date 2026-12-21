import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { Svg, SvgProps } from 'react-native-svg';

export interface IconProps extends Omit<SvgProps, 'children' | 'viewBox' | 'fill' | 'color'> {
  size?: number | string;
  color?: string;
  primaryColor?: string;
  secondaryColor?: string;
  modifierColor?: string;
  /** Width of the standard line in the 24 grid (default 1.25); other strokes keep their proportion. */
  strokeWidth?: number | string;
  /** Keep the rendered stroke width constant when a numeric `size` changes. */
  absoluteStrokeWidth?: boolean;
  /** Mirror the icon: 'horizontal' (left–right), 'vertical' (top–bottom) or 'both'. */
  flip?: 'horizontal' | 'vertical' | 'both';
  /** Turn the icon clockwise by this many degrees, around its centre. */
  rotate?: number;
}

export type FosIcon = ForwardRefExoticComponent<IconProps & RefAttributes<Svg>>;
