import { APP_ID, booleanAttribute, Directive, inject, Injectable, input } from '@angular/core';

// Lucide-compatible stroke props. strokeWidth sets the width of the standard
// 1.25 line; lines drawn at other widths keep their proportion to it.
// absoluteStrokeWidth keeps the rendered width constant for a numeric size.
const BASE_STROKE = 1.25;

@Injectable({ providedIn: 'root' })
class IconIds {
  private readonly appId = inject(APP_ID);
  private next = 0;

  allocate(): string {
    return `fos-${this.appId}-${++this.next}`;
  }
}

@Directive({
  host: {
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    '[style.--fos-primary]': 'primaryColor()',
    '[style.--fos-secondary]': 'secondaryColor()',
    '[style.--fos-modifier]': 'modifierColor()',
    '[attr.aria-label]': 'label() || title() || null',
    '[attr.aria-hidden]': 'label() || title() ? null : "true"',
    '[attr.role]': 'label() || title() ? "img" : null',
  },
})
export abstract class IconBase {
  readonly size = input<number | string>(24);
  readonly color = input<string>();
  readonly primaryColor = input<string>();
  readonly secondaryColor = input<string>();
  readonly modifierColor = input<string>();
  readonly strokeWidth = input<number | string>();
  readonly absoluteStrokeWidth = input(false, { transform: booleanAttribute });
  /** Mirror the icon: 'horizontal' (left–right), 'vertical' (top–bottom) or 'both'. */
  readonly flip = input<'horizontal' | 'vertical' | 'both'>();
  /** Turn the icon clockwise by this many degrees, around its centre. */
  readonly rotate = input<number | string>();
  readonly title = input<string>();
  readonly label = input<string>();
  readonly iconId = input<string>();

  private readonly ids = inject(IconIds);
  private generatedId?: string;

  protected stroke(value: string): string {
    let scale = 1;
    const strokeWidth = this.strokeWidth();
    if (strokeWidth != null && strokeWidth !== '') {
      const width = Number(strokeWidth);
      if (!(width >= 0)) return value;
      scale = width / BASE_STROKE;
    }
    const pixels = Number(this.size());
    if (this.absoluteStrokeWidth() && pixels > 0) scale *= 24 / pixels;
    if (scale === 1) return value;
    const width = Number(value) * scale;
    return Number.isFinite(width) ? String(Math.round(width * 1e4) / 1e4) : value;
  }

  // flip and rotate act around the centre of the 24 grid; null leaves the group untransformed.
  protected transform(): string | null {
    const flip = this.flip();
    const rotate = this.rotate();
    const h = flip === 'horizontal' || flip === 'both';
    const v = flip === 'vertical' || flip === 'both';
    const degrees = Number(rotate);
    const turn = rotate != null && rotate !== '' && Number.isFinite(degrees) && degrees % 360 !== 0;
    const parts: string[] = [];
    if (turn) parts.push(`rotate(${Math.round(degrees * 1e4) / 1e4} 12 12)`);
    if (h || v) parts.push(`matrix(${h ? -1 : 1} 0 0 ${v ? -1 : 1} ${h ? 24 : 0} ${v ? 24 : 0})`);
    return parts.length ? parts.join(' ') : null;
  }

  protected fragmentId(suffix: string): string {
    const prefix = this.iconId() || (this.generatedId ??= this.ids.allocate());
    return `${prefix}-${suffix}`;
  }
}
