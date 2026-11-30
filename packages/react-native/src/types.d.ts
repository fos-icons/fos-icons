import type { ForwardRefExoticComponent, RefAttributes } from 'react';
import type { Svg, SvgProps } from 'react-native-svg';

export interface IconProps extends Omit<SvgProps, 'children' | 'viewBox' | 'fill' | 'color'> {
  size?: number | string;
  color?: string;
  primaryColor?: string;
  secondaryColor?: string;
  modifierColor?: string;
}

export type FosIcon = ForwardRefExoticComponent<IconProps & RefAttributes<Svg>>;
