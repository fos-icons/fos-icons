const drift = 'cubic-bezier(.36,.14,.64,.86)';
const fall = 'cubic-bezier(.45,.12,.8,.62)';
const sweep = 'cubic-bezier(.24,.65,.38,1)';
const motion = (parts, frames, { dur = 2.45, ease = sweep, origin, stagger } = {}) => ({
  type: 'keyframes', parts, frames, dur, ease,
  ...(origin ? { origin } : {}), ...(stagger ? { stagger } : {}),
});
const trace = (parts, { span = .72, retract = .67, dur = 2.45, reverse, ease = sweep } = {}) => ({
  type: 'draw', parts, span, retract, dur, ease, ...(reverse ? { reverse } : {}),
});

function current(parts, { from, to, dur, ease = fall, stagger }) {
  const pose = ([x, y], alpha) => `transform:translate(${x}px,${y}px);opacity:${alpha}`;
  // Recycle each mark upstream only after it has disappeared downstream.
  return motion(parts, {
    '0%,100%': pose([0, 0], 1),
    '35%': pose(to, 0), '36%': pose(from, 0),
    '58%': pose([from[0] * .64, from[1] * .64], 1),
  }, { dur, ease, stagger });
}
const rain = (parts, dur = 1.65) => current(parts, { from: [.27, -1.15], to: [-.27, 1.17], dur, stagger: .22 });
const snow = ([a, b, c]) => [
  current([a, a + 1, a + 2], { from: [-.55, -1.45], to: [.48, .79], dur: 2.65, ease: drift }),
  ...(b === undefined ? [] : [
    { ...current([b, b + 1, b + 2], { from: [.42, -1.25], to: [-.64, .86], dur: 2.65, ease: drift }), delay: .31 },
    { ...current([c, c + 1, c + 2], { from: [-.56, -1.55], to: [.45, .68], dur: 2.65, ease: drift }), delay: .62 },
  ]),
];
const bolt = (part) => motion([part], {
  '10%': 'opacity:0.15',
  '16%': 'opacity:1;transform:scale(1.06)',
  '24%': 'opacity:0.2;transform:none',
  '30%': 'opacity:1;transform:scale(1.06)',
  '42%,100%': 'opacity:1;transform:none',
}, { dur: 2, ease: 'linear', origin: [12, 14.5] });
const moonTilt = (part) => motion([part], {
  '0%,100%': 'transform:none',
  '42%,51%': 'transform:rotate(10deg)',
}, { dur: 2.8, ease: drift, origin: [6.7, 7] });

const ray = (part, origin, order, dim = false) => {
  const time = 15 + order * 5;
  return motion([part], dim ? {
    '0%,74%,100%': 'transform:none;opacity:1',
    [`${time}%,${time + 13}%`]: 'transform:scale(.18);opacity:.08',
  } : {
    '0%,100%': 'transform:none;opacity:1',
    [`10%,${time}%`]: 'transform:scale(.18);opacity:.08',
    [`${time + 5}%`]: 'transform:none;opacity:1',
  }, { origin });
};
const rays = (parts, tips, dim = false) => parts.map((p, i) => ray(p, tips[i], i, dim));
const sideRays = (start) => rays([start + 1, start + 2, start], [[3.25, 7.25], [4.42, 4.42], [7.25, 3.25]]);
const twinkle = (parts, origin, delay = 0) => ({
  ...motion(parts, {
    '0%,100%': 'transform:none;opacity:1',
    '21%': 'transform:scale(.32);opacity:.28',
    '39%': 'transform:none;opacity:1',
  }, { origin, ease: drift }), delay,
});
const terminator = (origin, scale) => motion([1], {
  '0%,100%': 'transform:none',
  '37%,49%': `transform:scaleX(${scale})`,
}, { origin, dur: 2.8, ease: drift });
export const weatherChoreography = {
  humidity: ['The percent sign writes inside the drop.', [trace([1, 2, 3], { span: .8, retract: .82 })]],

  cloud: ['A cloud drifts across the sky and returns out of sight.', [
    current([0, 1], { from: [-.65, 0], to: [.7, 0], dur: 2.9, ease: drift }),
  ]],
  'cloud-drizzle': ['Short droplets fall in two staggered rows.', [
    current([2, 4, 3, 5, 6], { from: [.23, -.76], to: [-.23, .86], dur: 1.85, stagger: .16 }),
  ]],
  'cloud-fog': ['Low ribbons of fog drift across at different speeds.', [
    current([2], { from: [-1.25, 0], to: [1.32, 0], dur: 2.85, ease: drift }),
    { ...current([3], { from: [-1.8, 0], to: [1.95, 0], dur: 2.85, ease: drift }), delay: .38 },
  ]],
  'cloud-hail': ['Round pellets drop straight down in quick succession.', [current([2, 4, 3], {
    from: [0, -1.45], to: [0, 1.03], dur: 1.95, stagger: .24,
  })]],
  'cloud-lightning': ['The original double flash; the cloud stays still.', [bolt(2)]],
  'cloud-moon': ['The crescent tilts slightly behind the fixed cloud.', [moonTilt(1)]],
  'cloud-moon-lightning': ['The crescent tilts while the bolt flashes twice.', [moonTilt(2), bolt(3)]],
  'cloud-moon-rain': ['The crescent tilts while staggered rain falls.', [moonTilt(2), rain([3, 4, 5])]],
  'cloud-moon-snow': ['The crescent tilts while three flakes drift down.', [moonTilt(2), ...snow([3, 6, 9])]],
  'cloud-check': ['The checkmark badge draws beside the still cloud.', null],
  'cloud-off': ['The diagonal slash draws across the cloud.', [trace([2], { span: .63, retract: .91 })]],
  'cloud-rain': ['Reference: staggered drops fall; the cloud stays still.', null],
  'cloud-rain-lightning': ['Rain keeps falling through both flashes of the bolt.', [rain([2, 3]), bolt(4)]],
  'cloud-rainbow': ['The two arcs trace up from the left in sequence.', [trace([1, 2], { span: .76, retract: .75 })]],
  'cloud-sleet': ['Slower snow drifts between two faster rain streaks.', [rain([2, 3]), ...snow([4])]],
  'cloud-snowing': ['Snowflakes drift on separate paths while the cloud holds.', snow([3, 6, 9])],
  'cloud-sun': ['Three rays emerge around the exposed sun.', sideRays(2)],
  'cloud-sun-lightning': ['The sun sends out three rays while the bolt flashes twice.', [bolt(3), ...sideRays(4)]],
  'cloud-sun-rain': ['The sun sends out three rays while rain falls.', [rain([3, 4, 5]), ...sideRays(6)]],
  'cloud-sun-snow': ['The sun sends out three rays while flakes drift down.', [...snow([3, 6, 9]), ...sideRays(12)]],
  'cloud-wind': ['Two gust lines write left to right, then curl at the tips.', [trace([2, 3], { span: .84, retract: .82 })]],
  droplets: ['The two drops fall at different times.', [
    current([0, 1], { from: [0, -1.42], to: [0, 1.65], dur: 2.25, stagger: .43 }),
  ]],
  hurricane: ['Wind curls into the eye; the outer arm follows.', [
    trace([0, 1], { span: .91, retract: .81, dur: 2.6, ease: drift }),
  ]],
  moon: ['The original crescent tilt, kept as is.', null],
  'moon-eclipse': ['The inner edge crosses the disc and the corona dims.', [
    motion([1], { '0%,100%': 'transform:none', '47%,58%': 'transform:translateX(1.7px)' }, { dur: 2.8, ease: drift }),
    motion([2, 3, 4, 5], { '0%,100%': 'opacity:1', '45%,59%': 'opacity:.12' }, { dur: 2.8, ease: drift }),
  ]],
  'moon-phase-first-quarter': ['The shadow edge moves across the fixed moon disc.', [terminator([4.55, 12], .63)]],
  'moon-phase-full': ['Light reaches the surface details in sequence; the disc stays full.', [
    motion([1, 3, 2], { '0%,100%': 'opacity:1', '24%': 'opacity:.23', '52%': 'opacity:1' }, { dur: 2.8, ease: drift, stagger: .16 }),
  ]],
  'moon-phase-last-quarter': ['The shadow retreats toward the right edge of the disc.', [terminator([19.45, 12], .63)]],
  'moon-phase-new': ['The inner disc darkens as the last glint disappears.', [
    motion([1], { '0%,100%': 'opacity:1', '11%': 'opacity:.46', '60%': 'opacity:1' }, { dur: 2.8, ease: drift }),
  ]],
  'moon-phase-waning-crescent': ['The shadow advances from the right, narrowing the lit crescent.', [terminator([19.45, 12], .83)]],
  'moon-phase-waning-gibbous': ['The shadow grows from the right edge.', [terminator([19.45, 12], .61)]],
  'moon-phase-waxing-crescent': ['The shadow pulls left as the crescent grows.', [terminator([4.55, 12], .83)]],
  'moon-phase-waxing-gibbous': ['The shadow retreats toward the left edge.', [terminator([4.55, 12], .61)]],
  'moon-star': ['Only the star twinkles; the moon remains still.', [twinkle([1], [16.27, 6.35])]],
  snowflake: ['Crystal branches build from the center toward their tips.', [
    trace([0, 3, 6, 9, 12, 15], { span: .82, retract: .85 }),
    motion([1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 16, 17], {
      '0%,100%': 'opacity:1', '8%,65%': 'opacity:.12', '82%': 'opacity:1',
    }),
  ]],
  stars: ['Three stars brighten separately; they do not move across the sky.', [
    twinkle([0], [9.13, 13.86]), twinkle([1], [16.57, 7.2], .32), twinkle([2, 3, 4, 5], [17.89, 17.68], .62),
  ]],
  sun: ['The rays radiate in clockwise order around a still disc.', rays(
    [1, 8, 4, 6, 2, 7, 3, 5], [[12, 5.91], [16.57, 7.43], [18.09, 12], [16.57, 16.57], [12, 18.09], [7.43, 16.57], [5.91, 12], [7.43, 7.43]],
  )],
  'sun-half': ['Three rays open away from the exposed edge.', rays(
    [0, 1, 2], [[7.15, 5.83], [6.27, 12], [7.15, 18.17]],
  )],
  sunrise: ['The rays spread from the crown toward the fixed horizon.', rays(
    [2, 3, 4, 5, 6], [[12, 7.5], [6.65, 10.55], [17.35, 10.55], [5.15, 14.9], [18.85, 14.9]],
  )],
  sunset: ['The rays recede in sequence; the half disc stays still.', rays(
    [0, 1, 2], [[16.85, 5.83], [17.73, 12], [16.85, 18.17]], true,
  )],
  'sunset-angle': ['The angled rays recede while the sun and horizon stay fixed.', rays(
    [2, 3, 4], [[7.81, 5.72], [6.14, 10.74], [7.81, 15.77]], true,
  )],
  'temperature-celsius': ['The degree mark and C trace in reading order.', [trace([0, 1], { span: .84, retract: .76 })]],
  'temperature-celsius-square': ['The degree and C redraw inside a fixed frame.', [trace([1, 2], { span: .84, retract: .76 })]],
  'temperature-fahrenheit': ['The degree mark appears, then the F is written.', [trace([0, 1, 2], { span: .83, retract: .76, reverse: [1] })]],
  'temperature-fahrenheit-square': ['The degree and F redraw inside a fixed frame.', [trace([1, 2, 3], { span: .83, retract: .76, reverse: [2] })]],
  thermometer: ['The liquid level rises from the fixed bulb.', [trace([1], { span: .74, retract: .8, reverse: [1] })]],
  'thermometer-cold': ['The liquid contracts to the bulb as the frost crystal forms.', [
    trace([1], { span: .74, retract: .9, reverse: [1] }),
    { ...trace([3, 4, 5], { span: .6, retract: .63 }), delay: .21 },
  ]],
  'thermometer-warm': ['The mercury climbs, then sunlight spreads around the warm marker.', [
    trace([1], { span: .8, retract: .89, reverse: [1] }),
    motion([4, 5, 6, 7, 8, 9, 10, 11], { '0%,100%': 'opacity:1', '12%,38%': 'opacity:.08', '52%': 'opacity:1' }, { stagger: .05 }),
  ]],
  tornado: ['The vortex traces from the broad rim to its narrow tip.', [trace([0, 1, 2, 3, 4, 5], { span: .93, retract: .86 })]],
  umbrella: ['The handle swings from its attachment while the canopy stays fixed.', [
    motion([3], {
      '0%,66%,100%': 'transform:rotate(0deg)',
      '14%': 'transform:rotate(12deg)',
      '29%': 'transform:rotate(-12deg)',
      '44%': 'transform:rotate(7deg)',
      '55%': 'transform:rotate(-3deg)',
    }, { origin: [12, 11.6], dur: 2.8, ease: drift }),
  ], { cuts: { 0: 5 } }],
  waves: ['Three crests roll across from left to right.', [trace([0, 1, 2], { span: .87, retract: .81, ease: drift })]],
  wind: ['Gusts travel from the line origins through their curls.', [trace([0, 1, 2], { span: .89, retract: .89 })]],
  // Lucide gap batch 8
  'big-wave': ['The wave rolls forward and settles back.', [motion([0, 1], { '0%,10%,70%,100%': 'transform:none', '35%,45%': 'transform:translate(.6px,0)' }, { ease: drift })]],
  'cloud-rain-wind': ['Rain falls in staggered drops while the cloud holds.', [rain([2, 3, 4])]],
  cloudy: ['The back cloud drifts while the front one holds.', [motion([0], { '0%,10%,70%,100%': 'transform:none', '35%,45%': 'transform:translate(.8px,0)' }, { ease: drift })]],
  haze: ['Haze lines drift sideways at different speeds.', [motion([4, 5, 6], { '0%,10%,70%,100%': 'transform:none', '35%,45%': 'transform:translate(.7px,0)' }, { ease: drift }), motion([7, 8, 9], { '0%,10%,70%,100%': 'transform:none', '35%,45%': 'transform:translate(-.7px,0)' }, { ease: drift })]],
  rainbow: ['The arcs trace up from the left in sequence.', [trace([2, 1, 0], { span: .76, retract: .75 })]],
  'sun-moon': ['The rays draw out around the still disc.', [trace([2, 3, 4, 5, 6], { span: .7, retract: .8 })]],
};
