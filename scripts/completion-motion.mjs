const dur = 2.4;
const ease = 'cubic-bezier(.26,.65,.38,1)';
const frames = (parts, values, origin) => ({
  type: 'keyframes', parts, dur, ease, frames: values, ...(origin && { origin }),
});
const gesture = (parts, peak, origin, at = 0) => frames(parts, {
  [`0%,${9 + at}%,${58 + at}%,100%`]: 'transform:none',
  [`${27 + at}%,${34 + at}%`]: `transform:${peak}`,
}, origin);
const light = (parts, start = 10, peak = 22, end = 43, opacity = .22) => frames(parts, {
  [`0%,${start}%,${end}%,100%`]: 'opacity:1',
  [`${peak}%,${peak + 5}%`]: `opacity:${opacity}`,
});
const beat = (groups, step = 9) => groups.map((group, i) => light([group].flat(), 8 + i * step, 17 + i * step, 32 + i * step));
const ink = (parts, span = .65, reverse) => ({
  type: 'draw', parts, dur, span, retract: .91, ...(reverse && { reverse }),
});
const blink = (parts) => ({ type: 'blink', parts, dur });
const steam = (parts) => parts.map((p, i) => frames([p], {
  [`0%,${8 + i * 6}%,${62 + i * 6}%,100%`]: 'transform:none;opacity:1',
  [`${28 + i * 6}%,${36 + i * 6}%`]: 'transform:translateY(-.8px);opacity:.2',
}));
const swim = (parts, x, y = -.55) => frames(parts, {
  '0%,9%,100%': 'transform:none',
  '39%,50%': `transform:translate(${x}px,${y}px)`,
  '80%': 'transform:none',
});
const turn = (parts, angle, origin, at) => gesture(parts, `rotate(${angle}deg)`, origin, at);
const dice = Object.fromEntries([
  [1], [1, 2], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6],
].map((pips, i) => [`dice-${i + 1}`, ['The pips settle in reading order; the die face stays fixed.', beat(pips, 6)]]));

// Keep the note beside the recipe so the review gallery can say exactly what moves.
export const completionMotion = {
  apple: ['The stalk and leaf flex at the crown.', [turn([1, 2], 9, [12, 7.5])]],
  banana: ['The two inner curves trace down the peel.', [ink([1, 2], .67)]],
  'bottle-water': ['Two water lines rise inside the bottle.', [
    gesture([3], 'translateY(-1.3px)'), gesture([2], 'translateY(-1.3px)', undefined, 7),
  ]],
  bowl: ['Three wisps rise from the bowl.', steam([1, 2, 3])],
  bread: ['The inside of the slice traces within the crust.', [ink([1])]],
  burger: ['The top bun and its sesame seeds settle over the filling.', [gesture([0, 3, 4, 5], 'translateY(.8px)')]],
  cake: ['The candle flames flicker one after another.', beat([5, 6, 7], 7)],
  carrot: ['The greens flex at the crown while the carrot stays still.', [
    turn([3, 4, 5], -7, [16.4, 7.8]),
  ]],
  'chef-hat': ['The band is drawn under the crown.', [ink([1], .66)]],
  'chicken-leg': ['The highlight traces along the drumstick.', [ink([2], .62)]],
  cocktail: ['The liquid surface shifts subtly in the still glass.', [turn([3], 3, [12, 7.6])]],
  'coffee-beans': ['The split in each bean is traced in turn.', [ink([1, 3], .71)]],
  'coffee-takeaway': ['The lid settles onto the cup.', [gesture([0, 1, 2], 'translateY(-.65px)')]],
  cookie: ['The chips appear one after another inside the cookie.', beat([1, 2, 3, 4, 5], 7)],
  croissant: ['The folds appear in sequence across the pastry.', beat([1, 2, 3, 4], 9)],
  cutlery: ['The knife tips inward as it is set beside the fork.', [turn([5, 6], 5, [17, 20])]],
  egg: ['The yolk settles in the center while the outer egg stays still.', [gesture([1], 'scale(.84)', [12, 14.2])]],
  fork: ['The three tines trace down toward the handle.', [ink([0, 1, 2], .67)]],
  grapes: ['The stem and leaf flex while the bunch stays still.', {
    split: false, motions: [turn([1, 2], 9, [12, 7.1])],
  }],
  'hot-dog': ['The mustard line is piped onto the sausage.', [ink([3], .72)]],
  'ice-cream': ['The scoop settles onto the cone.', [gesture([0], 'translateY(-.7px)')]],
  knife: ['The blade tips toward the cutting surface from the handle.', [turn([0, 1], 5, [17.6, 18.8])]],
  noodles: ['The chopsticks lift a bite from the bowl and lower it back; the bowl stays put.', [
    frames([1, 2], {
      '0%,10%,76%,100%': 'transform:none',
      '23%': 'transform:rotate(-1deg)',
      '45%,53%': 'transform:rotate(5deg)',
    }, [20.4, 5]),
    frames([3, 4], {
      '0%,10%,76%,100%': 'transform:none',
      '23%': 'transform:translateY(.2px)',
      '45%,53%': 'transform:translateY(-.95px)',
    }),
  ]],
  pizza: ['The toppings appear in order inside the slice.', beat([2, 3, 4], 10)],
  plate: ['The inner rim draws a full turn inside the still plate.', [ink([1], .68)]],
  restaurant: ['The cloche lifts to serve while the tray stays still.', [gesture([0, 1, 3], 'translateY(-1.2px)')]],
  salad: ['The leaves settle into the bowl without moving it.', [
    gesture([1, 2, 3, 4, 5], 'translateY(-.55px)'),
  ]],
  sandwich: ['The upper slice settles onto its filling.', [gesture([0], 'translateY(-.65px)')]],
  spoon: ['The spoon dips, then turns upward in a single scooping motion.', [frames([0, 1, 2], {
    '0%,10%,82%,100%': 'transform:none',
    '29%': 'transform:translateY(.65px) rotate(5deg)',
    '54%,61%': 'transform:rotate(-8deg)',
  }, [12, 18.3])]],
  sushi: ['The marks trace across the topping while the rice stays still.', [ink([4, 5, 6])]],
  'sushi-roll': ['The filling turns within the fixed nori wrapping.', [turn([2], 13, [12, 12])]],

  cactus: ['The cactus traces upward from the ground and branches.', [ink([0], .74)]],
  cat: ['Both eyes blink together while the face stays still.', [
    blink([1, 2]),
  ]],
  crab: ['The claws flex at the end of their arms.', [
    turn([1], -9, [6.4, 9.4]), turn([2], 9, [17.6, 9.4], 5),
  ]],
  dog: ['The ears perk up without moving the head.', [
    turn([1], 7, [7.4, 5.6]), turn([2], -7, [16.6, 5.6]),
  ]],
  dolphin: ['The dolphin crests upward and glides forward.', [swim([0, 1, 2, 3], .75, -1.05)]],
  elephant: ['The ear fans gently at its base.', [gesture([1], 'scaleX(.78)', [12.8, 7.3])]],
  fish: ['The fish swims forward in one shallow stroke.', [swim([0, 1, 2], -.9)]],
  flower: ['The petals open above a fixed stem and leaves.', [gesture([0, 1], 'scale(.86)', [12, 13.6]), light([2])]],
  horse: ['The horse blinks while its outline stays still.', [blink([1])]],
  ladybug: ['The antennae flex and the spots turn on in pairs.', [
    turn([2], -9, [10.6, 5.2]), turn([3], 9, [13.4, 5.2]), ...beat([[5, 6], [7, 8]], 12),
  ]],
  leaf: ['The vein draws from the stem toward the leaf tip.', [ink([1], .66)]],
  'leaf-split': ['The veins trace outward along the leaf.', [ink([3, 2, 1], .72)]],
  octopus: ['The arms curl in alternating pairs while the head stays put.', [
    turn([1], -11, [7.2, 12.4]), turn([4], 11, [16.8, 12.4]),
    turn([2], -9, [9.6, 13.3], 10), turn([3], 9, [14.4, 13.3], 10),
  ]],
  'palm-tree': ['The fronds bend in one breeze at the crown, not at the ground.', [
    turn([0, 1, 2, 3], 7, [12.4, 9]),
  ]],
  paw: ['The toes and central pad press down in sequence like a paw print.', [
    ...beat([[1, 4], [2, 3], [0]], 10),
  ]],
  rabbit: ['The ears listen and perk in turn.', [
    turn([1], -8, [8.5, 11.1]), turn([2], 8, [15.5, 11.1], 8),
  ]],
  shark: ['The shark cruises forward in one shallow stroke.', [
    swim([0, 1, 2, 3, 4, 5], .9),
  ]],
  tree: ['The crown shifts a little in the wind; the trunk stays anchored.', [
    turn([0], 5, [12, 14.8]),
  ]],
  'tree-pine': ['The crown flexes from the trunk joint.', [turn([0], -4, [12, 18.1])]],
  turtle: ['The two legs take alternating steps under a still shell.', [
    turn([2], -14, [6.8, 14.4]), turn([3], 14, [14.4, 14.4], 13),
  ]],
  whale: ['The blowhole spout rises and fans out, leaving the whale still.', [
    gesture([1, 2, 3], 'scale(.7)', [9.8, 6.5]),
  ]],
  'zen-stones': ['The top of the stack settles onto the lowest stone.', [
    gesture([1, 2], 'translateY(.6px)'),
  ]],

  banjo: ['The strings resonate from the bridge toward the neck.', [ink([5, 1], .65)]],
  clarinet: ['The keys are pressed down the instrument in order.', beat([1, 2, 3], 10)],
  flute: ['The tone holes are covered in sequence.', beat([1, 2, 3, 4], 9)],
  guitar: ['The string is plucked; the sound hole responds.', [
    gesture([6], 'translateX(.45px)'), light([5], 23, 33, 54),
  ]],
  'guitar-electric': ['A strum passes the pickups while the body stays still.', [
    gesture([7], 'translateX(.45px)'), ...beat([6, 5], 10),
  ]],
  harp: ['The strings are plucked in an arpeggio.', beat([1, 2, 3], 11)],
  maracas: ['The two shakers snap about their own handles on alternating beats.', [
    turn([0, 2, 4], -9, [6.9, 13.7]), turn([1, 3, 5], 9, [14.6, 15.8], 11),
  ]],
  piano: ['The keys are pressed from left to right while the case stays put.', beat([1, 2, 3], 11)],
  saxophone: ['Fingers move down the keywork in sequence.', beat([2, 3, 4], 10)],
  trombone: ['The slide grip moves along the tube without shifting the bell.', [
    gesture([2, 3], 'translateX(-1.35px)'),
  ]],
  trumpet: ['Each valve cap drops as the exposed stem slips into the body.', [
    ...[[6, 7, 8], [9, 10, 11], [12, 13, 14]].flatMap(([stem, ...cap], i) => [
      gesture(cap, 'translateY(1.35px)', undefined, i * 8),
      frames([stem], {
        [`0%,${9 + i * 8}%,${58 + i * 8}%,100%`]: 'stroke-dasharray:1 2;stroke-dashoffset:0',
        [`${27 + i * 8}%,${34 + i * 8}%`]: 'stroke-dasharray:1 2;stroke-dashoffset:-.386',
      }),
    ]),
  ]],
  violin: ['The bow moves lengthwise while the violin stays still.', [
    gesture([6, 7, 8, 9, 10, 11, 12], 'translateY(-.7px)'),
  ]],

  colors: ['The three color circles appear in channel order.', beat([0, 1, 2], 10)],
  ...dice,
  earbuds: ['Left and right sound ports activate in turn.', beat([2, 3], 13)],
  headphones: ['The ear cushions flex inward while the band stays fixed.', [
    gesture([1], 'scaleX(.8)', [5.4, 12.2]), gesture([2], 'scaleX(.8)', [18.1, 12.2]),
  ]],
  headset: ['The ear cups flex against the fixed headband.', [
    gesture([1], 'scaleX(.8)', [5.4, 11.6]), gesture([2], 'scaleX(.8)', [18.2, 11.6]),
  ]],
  joystick: ['The stick tilts from the base, then the button responds.', [
    turn([1, 2], 9, [12, 15.5]), light([3], 26, 34, 54),
  ]],
  laptop: ['The screen wakes and the trackpad responds, with the base fixed.', [
    light([0], 6, 18, 38, .32), light([2], 29, 38, 56),
  ]],
  'lightbulb-classic': ['The glass lights up above the fixed socket.', [light([0], 10, 22, 42, .16)]],
  monitor: ['The screen wakes without moving the stand.', [light([0], 8, 19, 39, .24)]],
  mouse: ['The left and right buttons click in order.', beat([1, 2], 13)],
  'mouse-wired': ['The button clicks, followed by a brief cue along the cable.', [
    light([1]), { ...ink([3], .38), delay: .33 },
  ]],
  pause: ['The two bars squeeze inward like the framed Pause variants.', [
    gesture([0], 'translateX(1px)'), gesture([1], 'translateX(-1px)'),
  ]],
  simcard: ['The contacts activate in order inside a fixed card.', beat([1, 2, 3, 4, 5], 7)],
  tv: ['The screen turns on while its antenna and feet stay fixed.', [light([0], 8, 19, 42, .25)]],
  'usb-flash-drive': ['The contacts activate as the drive connects; the casing stays fixed.', [
    light([2, 3], 12, 27, 46, .18),
  ]],
};
