import type {
  CSSProperties,
  ForwardRefExoticComponent,
  RefAttributes,
  SVGProps,
} from 'react';

export interface IconStyle extends CSSProperties {
  '--fos-primary'?: string;
  '--fos-secondary'?: string;
  '--fos-modifier'?: string;
}

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref' | 'style'> {
  size?: number | string;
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
  title?: string;
  titleId?: string;
  style?: IconStyle;
}

export type FosIcon = ForwardRefExoticComponent<
  IconProps & RefAttributes<SVGSVGElement>
>;
