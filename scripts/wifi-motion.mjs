export const signalDuration = 2.4;
export const signalEase = 'cubic-bezier(.26,.65,.38,1)';

// Each band comes back to full brightness 11 percentage points after the last.
// When powering up a device, dim all bands together before rebuilding the signal.
export function wifiSignal(parts, { start = 8, afterPower } = {}) {
  return parts.map((part, i) => {
    const dip = start + (afterPower === undefined ? i * 11 : 0);
    const bright = start + 19 + i * 11;
    return {
      type: 'keyframes', parts: [part], dur: signalDuration, ease: signalEase,
      frames: {
        [`0%,${afterPower === undefined ? '' : `${afterPower}%,`}75%,100%`]: 'opacity:1',
        [`${dip}%,${bright - 12}%`]: 'opacity:.25',
        [`${bright}%`]: 'opacity:1',
      },
    };
  });
}
