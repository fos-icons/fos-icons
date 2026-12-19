/** Build reversible translations from authored poses in the looping SVGs. */
export function buildStateful(looping, spec) {
  return Object.fromEntries(Object.entries(spec.stateful ?? {}).map(([name, pose]) => {
    const source = looping[name];
    const motions = spec.icons[name]?.motions;
    if (!source || !motions?.length || !/^\d+(?:\.\d+)?%$/.test(pose)) {
      throw new Error(`${name}: stateful artwork needs an authored looping pose`);
    }
    const prefix = `fa-${name}-state`;
    const rules = [];
    for (const motion of motions) {
      const translation = motion.frames?.[pose]?.match(/^transform:translate\((-?\d+(?:\.\d+)?)px,\s*(-?\d+(?:\.\d+)?)px\)$/);
      if (motion.type !== 'keyframes' || !translation || !Number.isFinite(motion.dur)) {
        throw new Error(`${name}: stateful pose must specify a translation for every moving part`);
      }
      const [, x, y] = translation;
      const duration = Math.round(motion.dur * Number.parseFloat(pose) / 100 * 1000) / 1000;
      const selector = motion.parts.map(part => `.${prefix}-${part}`).join(',');
      rules.push(`${selector}{transform:translate(calc(${x}px * var(--fos-active,0)),calc(${y}px * var(--fos-active,0)));transition:transform calc(${duration}s / clamp(0.1,var(--fos-animation-speed,1),10)) cubic-bezier(.65,0,.35,1)}`);
    }
    const css = `.${prefix}:not([data-state]):is(:hover,:focus-visible),.${prefix}[data-state="active"]{--fos-active:1}`
      + `.${prefix}[data-state="inactive"]{--fos-active:0}`
      + rules.join('')
      + `@media (prefers-reduced-motion:reduce){.${prefix} *{transition:none!important}}`;
    // The generated loop already contains the split, normalized drawing. Keep
    // that geometry and use a distinct class prefix so both versions can coexist.
    const svg = source.replaceAll(`fa-${name}`, prefix).replace(/<style>[\s\S]*?<\/style>/, `<style>${css}</style>`);
    return [name, svg];
  }));
}
