# Icon Style Principles

Use this guide when designing or reviewing Fos Icons. Apply it across
Regular, Filled, Duocolor, and Duotone so each icon stays recognizable and
consistent with the library. The shared baseline is a 24 × 24 grid with
a 1.25 px default stroke for line styles at 24 px.

## Visual character

- Keep the icons recognizable and visually coherent as one family.
- Favor a friendly, softly rounded character. Use restrained corner rounding
  and squircle-like forms where the shape calls for them; avoid both sharp,
  mechanical corners and excessive rounding.
- Keep strokes balanced and not overly heavy. Make stroke weight editable
  through the shared variable rather than adjusting paths independently.

## Grid and geometry

- Fit each icon to the shared 24 × 24 grid and align it to the Figma pixel grid.
  Respect the intended inset and padding; optically adjust individual shapes
  when needed without making the icon feel merely scaled up or down.
- Design for clarity at the actual UI size. Check the finished icon in its grid,
  not only enlarged.
- Use outside references to understand a metaphor, then adapt custom icons to
  Fos's visual language rather than copying an unrelated style.
- At 24 px, Regular uses a 1.25 stroke with round caps and joins, and the
  painted ink stays inside the 2–22 live area. Keylines are stroke
  centerlines, 0.625 inside the ink, so a full-size shape runs 2.625–21.375.
  Center the silhouette on the 9, 12 and 15 guides.
- Containers share one shape per family:
  - `*-circle` icons use the Fos squircle (2.625–21.375, handle 0.68), not a
    true circle.
  - `*-square` icons use a rounded square (3.625–20.375, corner radius 4.2368).
  - Frames such as windows, tables and calendars use corner radius 4.2368.
  - Triangles use 2.0 fillets.
  - Corners are rounded unless the idea needs a point. Arrows use straight
    shafts and straight chevron heads.
- A new icon that builds on an existing base, such as calendar, burst, file,
  folder or user, reuses that base's exact paths and measurements. Only the
  added or cleared details change.
- `*-off` icons draw the slash from 3.625,3.625 to 20.375,20.375 over the
  base icon. Modifier badges sit in the bottom-right zone from 11.5, with a
  1.25 gap cut into the base icon.

## Stroke and detail quality

- Keep internal strokes contained within their enclosing shapes unless an
  intentional detail calls for an extension.
- Avoid accidental overlaps, protruding strokes, and misaligned joins.
  Internal lines should sit cleanly against the outer form and remain balanced.
- Use symmetry when it supports the symbol; don't force mechanical symmetry
  onto forms that should look natural.
- Keep related geometry consistent across Regular and Filled interpretations.
- **Characters.** Letters, Greek letters and numbers follow the shapes of Fos
  Sans, drawn as centre lines at the icon stroke so they match the other icons.
  Take a character from its existing icon when a new icon needs one, scaled to
  fit, instead of drawing another form. Capital I keeps its two bars so it is
  never read as a small l.

## Style variants

- Make Filled a deliberate, legible filled interpretation—not simply a heavier
  outline. Preserve meaningful counters and open negative space. If a symbol
  does not naturally support a filled form, use a considered alternative rather
  than forcing a solid silhouette.
- Keep Duocolor and Duotone variants coherent with their base icon. Use color
  for meaningful details; do not split a continuous outline just to introduce
  a second color.
- Keep color and stroke controls editable so users can adapt icons without
  manually changing individual paths.

## Shaded style

Shaded is a playful, hand-drawn take on the line icons: the outline shades its
main shape with diagonal lines, like a quick pen sketch. It's an Advanced
style: its artwork lives in the private Pro repository and ships only in the
Pro packages, never in the public ones.

Three marks set Shaded apart from Regular. An icon that has the shading
without all three is not Shaded yet:

1. **Crossed corners.** At sharp corners, the two sides run straight past
   each other and cross like a quick pen stroke, instead of turning a
   rounded corner. See **Corners**.
2. **Overshooting lines.** About 1 in 7 shading lines runs past the outline,
   and crossed corners overshoot by about 1.4. See **Shading lines**.
3. **Filled shading shapes.** The shading lines are thin filled shapes, cut off
   square where they meet the white gap. They are not stroked lines with
   round caps. See **Shading shapes**.

**Generate, don't hand-draw.** In the private Pro repository,
`scripts/shaded/shaded.py` applies every rule below. It takes the Regular
outline and the shape Duotone tints, at body opacity 0.35. For a new icon,
run it and adjust the result instead of drawing the shading by hand. If a
draft Duotone uses gradient fills, the light tint layer is the shape to
shade. Run `scripts/shaded/check.mjs` on the output.

- **Outline.** Start from the Regular icon: the same paths, 1.25 stroke, round
  caps and currentColor. Filled details, such as dots and piano keys, stay
  filled, with the same fill rule, so the counters in letters such as β and
  "ab" stay open.
- **Modifiers.** In an icon with a modifier badge, draw the base layer the
  same way as the base icon on its own, at the badge layout's position and
  scale. Keep the badge solid and exactly as in Regular. Shading, overshoots
  and ticks never enter the badge or its clearance gap, so the badge stays
  easy to read.
- **Corners.** Shaded corners are sharper than Regular, and the two sides
  cross and run about 1.4 past the corner.
  - This applies to a tight turn (over 45° within 2 units) and to a rounded
    frame corner (over 65° within 7 units), but only where both sides are
    straight for at least 1.8. Smooth curves such as bells, circles, clouds
    and gear teeth stay smooth.
  - The crossing point must stay within 1.6 of the corner it replaces. Where
    the sides would only meet far away, as with the radiation blades, the
    bow tie's knot or a camera aperture, keep the Regular corner.
  - If the crossing point would leave the live area, keep the Regular corner.
    Shorten an overshoot that would leave the live area instead of bending it.
  - Letters, Greek letters and numbers cross only at their real corners, such
    as the top of A or the turns of M: a turn of over 45° within 1.75 units,
    with at least 25° at the corner itself. Their sides run less far past it:
    1.4 on a plain character, 1.0 in a circle or square and 0.35 on a number.
  - If an overshoot would touch or come within 0.6 of another part of the
    drawing, keep the Regular corner. For example, the serif of an "i" runs
    up into its dot.
  - Each side runs on in a straight line past the crossing and ends in a
    round cap, like the rest of the outline.
- **Where the shading goes.** Shade the shape that Duotone tints. Leave
  details such as clock hands, the pin's center and calendar dots clear.
  - Icons that share a base shade it the same way. For example, users-check,
    users-edit and users-up all shade both heads and the body.
  - The shading fills the sharpened corners too, so a crossed corner never
    leaves an empty wedge.
  - Where Duotone tints only a plate's frame, as with the clipboard family
    and airplay, Shaded fills the whole plate. Openings that are part of
    the drawing, such as letter counters, hourglass bulbs and the eye, stay
    clear.
- **Shading lines.** "/" diagonals at 45°, 0.5 wide and 1.75 apart at 24 px.
  Drop pieces shorter than 1.0, except in corners, where pieces down to 0.5
  stay so the corner reads as shaded. Never leave a short piece in a narrow
  gap. About 1 in 7 lines runs up to 0.7 past the outline, staying clear of
  inner details.
- **Shading shapes.** Draw the shading as one filled path of thin strips,
  not as stroked lines. Each strip is a closed shape 0.5 wide. Its ends
  follow the boundary they're cut against: the shape's white gap, or the
  overshoot limit. So the ends are angled where the lines meet the outline,
  never rounded. All strips of an icon go in a single `<path>` with the
  shading fill and opacity. In Figma that's one vector layer named `Shade`,
  with a fill and no stroke, and its opacity bound to `icon/shade-opacity`.
  The outline layers are named `Vector`, with their stroke weight bound to
  the size's stroke variable.
- **White around strokes.** Keep the shading 0.6 away from every stroke, so
  outlines and inner details stay easy to read.
- **Icons with nothing to shade.** If the tinted shape leaves fewer than 4
  shading pieces, as with arrows, sunrise or a snowflake, add light ticks across
  the strokes instead: 0.45 wide and 2.7 long, crossing the stroke at 60°,
  about every 3.2 along it, with no ticks within 1.1 of a stroke's ends.
  Icons drawn only as solid shapes, such as the sport figures, stay as they
  are.
- **Live area.** Everything stays inside 2–22, or no further out than the
  Regular icon already reaches.
- **Sizes.** Build 16, 32, 48 and 64 from that size's Regular and Duotone
  icons, with the same rules in 24-unit terms, so spacing, overshoots and
  the live area scale with the icon. Line weights follow the size's stroke
  instead: the shading lines, the ticks and the white gap scale by the size's stroke
  relative to 1.25 at 24. At 16 px, for example, the lines are 0.4 px wide.
- **Color.** The shading has its own color and opacity:
  `fill="var(--fos-shade, currentColor)"` and
  `opacity="var(--fos-shade-opacity, 0.6)"`. By default it's the stroke
  color at 60%. In Figma, the shading layer's fill is bound to the Theme
  variable `color/shade` and its opacity to `icon/shade-opacity`, as Duotone's
  tinted body is bound to `icon/duotone-opacity`.

## Animated icons

Animated icons are Regular icons that move. They are generated, never drawn
by hand: add a spec to `metadata/animated.json` in `fos-icons`, then run
`npm run animate`. The motions are documented in
`skills/fos-icons-animate/SKILL.md`. Don't run SVGO on these files.

**The motion tells the icon's story.** Show what the object does in real life,
not a generic wiggle:

- Things that point move where they point: arrows and chevrons nudge in their
  direction. Double chevrons ripple one after the other; selectors spread
  outward; collapse icons move inward.
- Slider knobs travel along their own axes while the frame and outer rail
  ends stay still. The break in each rail follows the knob so no stroke shows
  inside its hollow center.
- Things that fill go from empty to full and hold. A battery adds its bars
  one by one (0 → 5, borrowed from `battery-full`). An hourglass starts with
  the top full and the bottom empty. Move the visible sand level with clipping,
  not by rescaling its shape. Then the whole glass turns over
  (180°), so the full sand ends on top and the loop starts again seamlessly.
- Things that open, open upward. A trash lid lifts from its right-hand hinge,
  just enough to read: about 9°, never past the icon's edge.
- Parts that move at different rates in real life do so here too. A clock's
  minute hand turns 12× faster than its hour hand (3 s and 36 s).
- Signals and progress reveal in order. Wi-Fi arcs light from the dot outward,
  sound waves fade from the speaker, and checks and crosses draw their strokes
  in writing order. Lightbulb rays appear one by one from their inner tips;
  the glass and base stay fixed. Do not add rays to variants drawn without them.
- Standalone numbers use the calendar's downward counter roll. Keep the
  enclosing frame still and roll each complete digit rather than its strokes.
- Characters never use a whole-icon zoom. Trace Greek strokes and letter pairs
  in writing order, reveal filled glyphs without breaking their counters, and
  draw only the slash on the disabled letter variants. Keep frames fixed.
  Keep pending strokes invisible until they draw; round dash caps must not
  appear as standalone dots.
- Trace closed geometric outlines from start to finish, then hold the complete
  drawing. Do not retract partway and reverse.
  When a shape has an enclosing frame, trace the inner detail and keep the frame still.
- Write currency marks as connected pen strokes, not as the path fragments at
  their intersections. Draw the main letterform before its crossbars or ticks.
  Keep the currency circle and the bill tag's feed slot still; write on the
  bill only after the paper has come down.
- Workspace tools animate the operation: move the selection, write the
  text or caret, close the scissors at the pivot, or trace the paint flow.
  Leave the supporting frame or guide in place. The crop corners move
  together as the crop area changes; a telescope tilts at its tripod mount.
- On a composed icon, animate the modifier before moving the base. Make an
  exception for a meaningful detail, such as a file's folded corner cueing
  the format label. Keep the document outline and label background still.
  When a badge contains a line symbol, draw the symbol in writing order;
  do not scale the badge. A chat badge writes one line at a time.
- Attention icons (bell, alert) swing from their natural pivot, with a decay.
- Keep rigid silhouettes undistorted. Trace package seams in sealing order
  and hinge open flaps independently; do not flatten the whole icon.
- Weather is staged around the phenomenon: keep the cloud fixed, give
  lightning two flashes, and let precipitation fall independently of the
  sun's rays or the moon's tilt. At sunrise and sunset, animate the rays
  without reshaping the sun. On the umbrella, pivot the handle at its
  attachment and keep the entire canopy still.
- When a motion "doesn't look right", replace it; don't tune it. A mail flap
  flipping read as broken, so mail hops and wiggles instead.

**Rest pose.** With the animation off (reduced motion, or a grid cell that
isn't hovered), the icon must look like its normal still drawing. Parts that
only exist during the motion, such as the hourglass's bottom sand, are hidden
at rest (`base` in the spec).

**Bounds.** Every frame stays inside the 24 px icon: 2–22 live area,
stroke included. Check the extreme frames, not just the rest pose. In SVG's
y-down space, a positive rotation lifts the left side of a part hinged on
its right.

**Timing.** Loops of 1–3 s, with small moves (under 3 px or 15°) and the
library easing `cubic-bezier(.65,0,.35,1)`. Only a slow secondary part, like
an hour hand, takes longer. Loops restart from the rest pose, or from a
symmetric angle (90° for a plus, 72° for a star, 45° for sun rays), so they
never visibly jump.

The catalog bakes Motion.dev curves into CSS. Use springs where they serve the
motion, such as a switch snapping into place, and preserve the original easing
on choreographed sequences. Continuous turns and stepped loaders keep their
cadence. The speed multiplier scales durations and delays together.

**Scope.** Extend motion by meaning and preserve finished choreography.
When one icon in a family is animated, animate the rest of the family
with the same motion logic (every chevron, not just one). Leave an icon
unanimated rather than adding a generic whole-icon move.
All asterisks turn by one spoke and hold, with the same rhythm at every
spoke count. Keep badges, screens, and mounts still when an inner mark,
scan, or tool part can show the action instead.

**Code rules** (the generator enforces these):

- Class and keyframe names are prefixed `fa-<name>-`. An inline `<style>`
  applies to the whole page, so a bare `.c` once moved the page's own cards.
- Moving parts are top-level groups with no transformed ancestor, so their
  origins are plain 24px-grid coordinates.
- Every icon stops under `prefers-reduced-motion`.

**Review.** Render frames across the loop, at rest and at about 250, 500 and
800 ms (plus later frames for long loops), with the 24 px boundary drawn.
Check the story, the rest pose, the bounds, and that the loop has no jump.
Hover-test on the site's Animated tab before calling it done.

## Brand marks

- Keep third-party logos authentic and unmodified, separate from the custom core
  icon style. Adapt non-brand reference icons to Fos's style.

## Product and workflow instructions

- Prioritize coverage of real user needs over increasing the icon count.
- Draw every new icon in all five styles: Regular, Filled, Duocolor, Duotone
  and Shaded. Shaded is part of the drawing, not a later pass: generate it
  with `scripts/shaded/shaded.py` from the new Regular and Duotone (see
  **Shaded style**), and show all five side by side when the icon is
  presented for review. Build each style at all five sizes (16, 24, 32, 48
  and 64) before the icon ships.
- Make icons easy to find with predictable names, sensible categories, useful
  previews, and relevant synonyms.
- Keep design and code aligned: preserve canonical names and geometry across
  Figma, SVG exports, and generated packages so handoff does not require
  redrawing or reinterpretation.
- Whenever the grid or icon dimensions change, recheck every icon against the
  updated grid and at its intended UI size.
- Keep icon descriptions concise and focused on the name, meaning, and useful
  synonyms. Avoid drawing-specification boilerplate such as pixel-grid or
  cap-style details.

## Review checklist

- Is the meaning clear at 24 px?
- Does the icon sit cleanly on the grid with its intended inset?
- Are its stroke weight, rounding, and optical balance consistent with the set?
- Are all internal details contained and free of accidental overlaps?
- Do its style variants preserve the same recognizable structure?
- Is it drawn in all five styles, Shaded included, at every size?
- If it's animated: does the motion tell the icon's story, does it rest as the
  still icon, and does every frame stay inside the icon?
