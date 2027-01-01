# Changelog

Changes are recorded under Unreleased until a package release is published and tagged.

## Unreleased

### Changed

- The circles of **currency-circle**, **currency-dram-circle**, **currency-lari-circle**,
  **currency-manat-circle**, **currency-naira-circle**, **currency-peso-circle**,
  **currency-taka-circle** and **currency-tenge-circle** have squarer corners at 32, 48
  and 64 px, like the other currency circles. 16 and 24 px are unchanged.
- **Letters, Greek letters and numbers** are redrawn with the letter shapes of Fos
  Sans, so every character in the set matches: A to Z, 24 Greek letters and 1 to 20,
  170 icons in all sizes, with their animations. Names are unchanged.
- **Every other icon that carries a letter or a number** now uses the same Fos shapes:
  149 icons, among them the calendar days, file types, text formatting, sorting,
  network, skip, letter-pair and parking icons. All sizes and animations are updated;
  names are unchanged.
- The small **12**, **24**, **4K**, **HD**, **AI** and file-type badges use the Fos shapes too.

### Fixed

- The letters of the **letters-…-off** icons keep their open counters while animated.

## 1.2.0 (2027-01-01)

### Added

- **35 currency icons.** 16 new signs: afghani, baht, cedi, colón, đồng, guaraní,
  hryvnia, kip, rial, riel, rufiyaa, rupee (Rs), shekel, som, tugrik and the Omani
  rial. Each has a circle version except the rial, which would be too dense to
  read. The Belarusian ruble, UAE dirham, Nepali rupee and Saudi riyal get their
  circle versions too.

### Changed

- **command** and **simcard** Filled redrawn: the command sign is an open looped line,
  and the SIM chip shows its four contact pads.
- **Kotlin Compose** now builds with Kotlin 2.5 and Compose Multiplatform 1.13.
  It needs Android 7.0 (API 24) or later instead of API 21, and Kotlin 2.5 for
  iOS apps. Version 1.1.0 stays available for older projects.

### Removed

- **Kotlin Compose** no longer supports the iOS simulator on Intel Macs, because
  Compose Multiplatform dropped it.

## 1.1.0 (2026-12-24)

### Added

- **Short names** in the React, Vue, Svelte and Solid packages. `import { Camera }`
  from the package root is the Regular icon, and each style path (`/regular`,
  `/filled`) exports the same names in its own style. Names with a style, such as
  `CameraRegular` and `CameraFilled`, still work and are the same components.
- **Kotlin Compose** is on Maven Central as `com.fosicons:fos-icons-compose`.

### Changed

- **inbox** redrawn with the rounded tray of **inbox-full**. Filled now shows the
  tray slot as a clear line.
- **sparkle**, **sparkles**, **stars**, **crescent-star**, **moon-star**, **zap**,
  **zap-fast**, **fast-backward** and **fast-forward** Filled now have the same
  rounded points as Regular.

## 1.0.0 (2026-12-23)

### Added

- **861 icons**, bringing the library to 2,876: arrows and shapes, letters and
  currencies, git and developer tools, files and folders, places, people, food,
  sports, weather, zodiac signs and more.
- **Six modifiers:** star, clock, play, stop, rss and zap.

- `flip` and `rotate` on every package's icon: React, Vue, Solid, Svelte,
  Angular and React Native take `flip` (`'horizontal'`, `'vertical'` or
  `'both'`) and `rotate` (degrees clockwise). SwiftUI takes `flip:` and
  `rotation:`, Compose `flip` and `rotate`, and Flutter `flip:` and `rotate:`.
  Both turn the artwork around its centre without changing the icon's size.
- `strokeWidth` and `absoluteStrokeWidth` in all six npm packages, working like
  Lucide's props of the same name.

### Removed

- **codepen** and **scissors-left**. Use **cube** for a generic cube, and
  flip **scissors** horizontally for a left-facing pair.

### Changed

- **Clearer layout names.** `layout-dashboard-header` is now
  `layout-header-sidebar-left`, `layout-bottom` is `layout-bottom-sidebar-left`,
  and `layout-columns-header-two` is merged into `layout-columns-header`. The old
  names still work as aliases.
- **Flat line ends.** In Filled and Duotone, lines that meet the edge of a solid
  shape are cut straight instead of rounded, and Duotone lines no longer carry a
  pale rim.
- **Piano, gift, mailbox, edit, syringe, coffee-beans, ball-basketball** and
  **ball-volleyball** were redrawn in Filled and Duotone.

- Letters share one sans alphabet. Every A follows `font-size`: rounded
  apex, the same width-to-height ratio and crossbar height (`case-sensitive`,
  `text-color`, `translate`, `translate-sparkles`, `sort-a-z-*`, `sort-z-a-*`).
  T and H drop their serifs (`type`, `type-square`, `type-strikethrough`,
  `clear-formatting`, `heading`, `heading-square`), and `bold` uses the same
  cap height as the other letters. `bold-square` Filled is now a solid square
  like the other square icons. `italic` keeps its bars, which make the slanted
  I read as italic rather than a slash.

- **Professions.** person-professional, person-doctor, person-engineer,
  person-judge and person-lawyer now use the same head and shoulders as
  **user**.
- **Workspace.** tool and tool-crossed have a hexagonal spanner jaw;
  drafting-compass, bezier-curve, ruler (balanced ticks), paintbrush,
  letter-spacing (rounded apex), circle-cut and perspective were redrawn so no
  line overruns its neighbor or the live area. tool-crossed at 32, 48 and 64
  now masks at full size.
- **Brands.** Every brand mark now sits inside the 2–22 live area, like the
  other icons; square tiles keep the 3.05 corner inset.

- **Kotlin Compose.** Added a native vector library for Android, JVM desktop
  and iOS in Regular and Filled, `com.fosicons:fos-icons-compose`.

## 0.10.1 (2026-12-20)

### Added

- **SwiftUI.** Published `FosIcons` through Swift Package Manager with 2,018
  icons in both free styles, native drawing, foreground styles and accessibility
  support on iOS, macOS, tvOS and watchOS. The SwiftUI-only release retains
  the 0.10.0 catalog; npm and Flutter packages remain at 0.10.0.

## 0.10.0 (2026-12-19)

### Breaking

- **Angular 22 only (2026-12-19).** `@fos-icons/angular` 0.10.0 is built
  with Angular 22 and needs `@angular/core` 22. Stay on 0.9.0 for Angular
  20 or 21.

### Added

- **Chess pieces (2026-12-19).** chess-king, chess-queen, chess-rook,
  chess-bishop, chess-knight and chess-pawn in Media & devices, on one shared
  base, with all styles and sizes. When animated, the piece lifts off its
  base.
- **Block arrows with lines, triple chevrons and stage chain
  (2026-12-19).** Added arrow-block-up-lines, arrow-block-down-lines,
  arrow-block-left-lines, arrow-block-right-lines, chevrons-triple-left,
  chevrons-triple-right and stage-chain in Regular and Filled at all five
  optical sizes, with animated versions.
- **Side chat and symbol icons (2026-12-19).** Added message-side,
  messages-side, message-text-side, message-check-side, message-heart-side,
  message-info-side, gender-male, gender-female, gender-female-male,
  network-cloud, network-drive, plus-shape, asterisk-shape,
  percent-up-right and sparkles-scattered in Regular and Filled at all five
  optical sizes, with animated versions. The catalog now contains 2,018
  icons.

### Changed

- **navigation-pointer-off stroke (2026-12-19).** The Regular pointer is
  drawn with strokes instead of an outline, so it follows the stroke width
  like every other icon and no longer looks heavier at 16 px in Figma.
- **One house base (2026-12-19).** All house icons share the home
  outline: the same roof with overhanging eaves, walls and size in every
  style. home-user, home-garage, home-database, home-cabin, home-open and
  warehouse are redrawn onto it, home-wifi's Filled and Duotone match the
  home silhouette, and home, home-door, home-smile and home-profile now
  use round line ends like the rest of the library.
- **Straight arrowheads beyond the arrow family (2026-12-19).** 43 icons
  outside arrow-* now use straight arrowheads with sharp tips, like
  arrow-diagonal: collapse, expand, move, redo, undo, refresh, repeat,
  rotate, shuffle, trend, resize, the sort icons and the download and
  upload squares. Nearly straight shafts are now straight lines, and the
  Filled style is rebuilt from the new lines, at all five optical sizes.
- **Shaded style (2026-12-19).** A fifth style, Shaded, draws each icon
  as a sketched line with diagonal shading. Like Duocolor and Duotone it is
  a paid style kept in the private repository; free packages still contain
  Regular and Filled only.

## 0.9.0 (2026-12-10)

### Added

- **Fluent gap batch (2026-12-10).** Added 181 icons in Regular and Filled
  at all five optical sizes, closing gaps found in an audit against Fluent
  UI's set and adding requested icons. They include table editing
  (table-insert-row, table-freeze-column, table-cells-merge and others),
  shape booleans (shape-union, shape-subtract, shape-intersect,
  shape-exclude), skip-back and skip-forward by 10, 15 and 30 seconds,
  debugger steps, carets, parking, ballots, clothing, kitchen appliances,
  tap gestures, signature-pen, game-blocks, globe-americas, and the folded
  suite-fold, user-fold, file-fold and calendar-fold. Icons in animated
  categories have an animated version. The catalog now contains 1,990
  icons.
- **Money and commerce icons (2026-12-08).** Added Briefcase Dollar, Tag
  Dollar, Tag Percent, Invoice, Coins Stacks and Credit Cards in Regular
  and Filled at all five optical sizes, each with an animated version.
  briefcase-dollar and both tags reuse the briefcase and tag outlines
  exactly. The catalog now contains 1,809 icons.

### Changed

- **Edit redraw (2026-12-10).** edit-square and edit-circle now place a
  smaller frame in the bottom-left with a plain pencil breaking out to the
  top-right and a wider gap between them, at all five optical sizes. The
  animated versions wiggle the pencil.
- **Building Bank redraw (2026-12-08).** building-bank now has a
  pediment with a round medallion, five columns, a step and a rounded
  plinth, at all five optical sizes. The animated version traces the
  columns from left to right.

## 0.8.0 (2026-12-07) and earlier

### Changed

- **Straight arrows and a Characters category (2026-12-07).** All 78
  arrow-* and arrows-* icons now have straight shafts and straight
  arrowheads, and their turns and U-turns use the library's 4.24 corner
  radius. Endpoints and tips are unchanged. A new Characters category
  holds letters, numbers and typographic symbols: number-1 to number-20
  move there from Shapes, and sigma, asterisk, asterisk-8, asterisk-12,
  hash, percent, percent-circle, plus, minus, x, equal, divide,
  equal-not and equal-circle move there from Essentials and Workspace.
- **Camera, edit and Food & drink redraws (2026-12-07).** camera,
  camera-plus and camera-off have a more distinctive body with a
  viewfinder, flash and layered lens. puzzle-piece is redrawn. edit-circle
  and edit-square now use the same pencil, breaking out of the container at
  the same corner. All 36 Food & drink icons are redrawn in one consistent
  style. rocket, missile and space-shuttle are redrawn as one family with
  rounded fins and a flame. Every redraw ships at all five optical sizes,
  and the animated camera, camera-plus, edit-circle, edit-square and rocket
  follow the new artwork.
- **Animations and Duotone for the December 4 icons (2026-12-05).** Road,
  Honeycomb, Radar Rings and Equal Circle are now animated, so every icon
  added on December 4 has an animated version. Duotone for Flame, Road,
  Honeycomb, Radar Rings, Equal Circle, Home Database and Garage now uses
  the light body and dark details of the rest of the library.
- **Settings gear redraw (2026-12-03).** settings now has 6 teeth with
  softly rounded tips and roots, and a slightly larger hub, at every size.
  Its animation turns 60° to match the new symmetry. settings-user shrinks
  the gear slightly so the user badge clearance cuts it cleanly.
- **Icon fixes (2026-12-01).** The 9 in calendar-month-29, number-9,
  number-19 and the sort-0-9/9-0 icons now uses a straight stem, so it no
  longer reads as a g at small sizes. The 9 in the sort icons has a shorter
  bowl and an open counter. Every message-* icon now uses the exact
  message-circle or message-square bubble. watch-circle is now an analogue
  watch and watch-square a digital one, both with rounded bands. Lighthouse
  Filled has a lantern window and a separate dome. more-square dots sit
  closer together.
- **Duotone fixes (2026-12-01).** number-1 to number-20 keep their counters
  open. edit-square has a dark pencil, mail-letter a dark letter, and
  phone-ringing at 64px no longer fills its waves.
- **Motion.dev for animated SVGs (2026-12-01).** Regenerated the animated
  catalog with build-time easing and spring sampling. SVGs remain CSS-only
  with configurable playback speed and reduced-motion support.

### Added

- **Greek letters, arrows and more (2026-12-07).** Added 177 icons in
  Regular and Filled at all five optical sizes:
  - Characters: the lowercase Greek alphabet (greek-alpha to
    greek-omega), each also in a circle and a square; letter pairs on the
    closed-captions frame (letters-ab, -bc, -ad, -xy, -on, -no, -ok, -ed,
    -do) with -off versions; asterisk, asterisk-8 and asterisk-12 in a
    circle and a square; hash-circle, hash-square, percent-square and
    percent-burst.
  - Navigation: 64 new straight arrows, including arrow-autofit-*,
    dashed, move, ramp, rotary, roundabout, sharp-turn, wave, bar, tail,
    arc and double-headed arrows.
  - apps-shapes, book-open-thin, air-balloon, ai-gateway, binary-tree,
    binary-tree-2, gem, triangle-square-circle, currency-cent,
    currency-cent-circle, lectern, popcorn and movie-camera.

  Every new Navigation, Communication, Data & commerce, Interfaces and
  Workspace icon is animated. The catalog now contains 1,803 icons.

- **Team, workspace and folder icons (2026-12-07).** Added Team, Abacus,
  Air Conditioner, Modem Wired, Folder File, Folders, Orbit and Plugin
  Connect in Regular and Filled at all five optical sizes. Team, Abacus,
  Orbit and Plugin Connect are animated. `router` is now an alias for
  modem, so the wired modem has its own name and nothing is renamed. The
  catalog now contains 1,626 icons.
- **Video, developer and shape icons (2026-12-05).** Added Closed Captions,
  Closed Captions Off, Picture In, Picture Out, Plugin, Browser Globe,
  Traces, Circle Dot Dashed and Hexagon Dot in Regular and Filled at all five
  optical sizes, each with an animated version. The catalog now contains
  1,618 icons.
- Added Flame, Radar Rings, Equal Circle, Honeycomb, Road, Home Database,
  and Garage in Regular and Filled at all five optical sizes. Added the
  reusable Database modifier. The catalog now contains 1,609 icons.

- **asterisk-8 and asterisk-12 (2026-12-01).** Two new asterisks with 8 and
  12 arms. In Duotone every other arm is dark. 1,602 icons.

- **Animated Interfaces (2026-12-01).** Added 140 animations to complete the
  149-icon Interfaces category. The local gallery plays every visible SVG
  automatically and respects reduced motion. The category uses build-time
  Motion.dev spring timing and supports adjustable playback speed.

- **Standard container shapes (2026-11-30).** Containers now follow one rule
  per shape. `*-circle` icons (search-circle, triangle-circle,
  gauge-circle-low) use the Fos squircle. `*-square` icons use a true rounded
  square, 16.75 wide with a 4.24 corner radius (the arrow-square-down shape).
  This replaces the squircles, clipped corners and small radii they used
  before, so alert-circle and alert-square no longer share a shape. Window
  and layout frames (window, cursor-window, gauge-window, layout-*, table)
  and the calendar family take the same 4.24 radius and keep their
  proportions. triangle, triangle-down/left/right, alert-triangle and the
  triangle inside triangle-circle get matching 2.0 fillets, scaled so each
  keeps its footprint on the grid. 92 icons change in all four styles at every optical
  size, plus 24 presets built on calendar and window. Filled silhouettes
  follow the new outlines. The animations on the ten animated icons are
  unchanged.

- **Animated Essentials (2026-11-30).** Added 67 animations to complete the
  Essentials category. Each uses the Regular drawing, with CSS-only motion
  and a static reduced-motion fallback.

- **One search glass (2026-11-30).** Every search icon now uses the
  search-sparkles magnifier: search, zoom-in, zoom-out and search-scan at full
  size (centred), with search-circle and search-selection drawing it smaller
  inside their frames. The `search` modifier badge uses the same solid glass,
  so search-window, credit-card-search, filter-search and folder-search update
  too. terminal-browser and browser-code are rebuilt on the browser base
  (folded corner, header bar and dots). check-circle-broken loses the short
  dash at the top right. All four styles at every optical size.

- **Dollar and Coins modifiers.** The coin-stack modifier with a `$` is now
  called **dollar**; **coins** is the same stack with no currency symbol. The
  `$` is drawn as a fill so it passes the Regular stroke check.
  **filter-dollar** is now a preset of filter with the dollar badge, so its
  funnel matches the other filter-* icons.

- **Scissors family, knife, and star-off (2026-11-30).** Redrew scissors as a
  line pair with two equal finger loops and straight crossing blades, now
  pointing right; scissors-dashed and scissors-sparkles follow. New icons:
  **scissors-left**, **scissors-circle**, **scissors-square**,
  **scissors-square-left**, **scissors-square-dashed** (dashed bottom edge),
  **scissors-selection** (scissors cutting along a dashed area), and
  **star-off**. Redrew knife (straight spine, curved edge, capsule handle) and
  cutlery to match. The download and upload modifiers now use a solid block
  arrow, so every download/upload preset updates too. All four styles at every
  optical size.

- **Redraw batch (2026-11-28).** Softer, rounder corners on clapperboard,
  link-external, navigation-pointer(-off), flash(-off), first-aid-kit and
  tree-pine. Redrawn: attachment (a real gem paperclip), file-attachment (the
  clip now holds the page), headphones-audio, table-off, certificate, stand,
  bat-cricket, bat-baseball, barbell, planet-ringed, motorcycle, syringe and
  harp. The `-off` icons share one slash with a clean gap. New icon:
  **package-open**, an open box with its flaps folded out. All four styles at
  every optical size.

- **Megaphone.** Redrew the horn, grip, and sound rays across all four
  styles and five optical sizes.

- **phone-missed.** A diagonal handset with a bent incoming arrow.
- **Hammer, shovel, and plane.** Redrew the hammer with its striking face
  pointing down and the shovel with a D-grip. Rotated the plane to face right.
- **Redrawn bone and skull; one skull.** `skull-simple` is now an alias of
  `skull` with identical files. settings-sliders and sliders-vertical share
  one knob size.

- **Redraw batch (2026-11-26).** Redrawn: copy, copy-doc, edit-circle,
  edit-square, infinity, trash-open, whistle, wand-sparkles, folder-open,
  inbox-full, swatchbook, tool-crossed, dumbbell, table-tennis, surfboard,
  signal, ai-chip, robot-dog, person-boxing, ball-soccer, piano, trombone,
  trophy and trophy-star. info-* and help-* share one "i" and one "?", and the
  message-dots/smile/question squares share glyph sizes. New icons:
  home-signal and text-square. New modifiers: `12`, `settings`, `bug` and
  `sms`, used by the new clock-12 and file-sms presets and by file-settings and
  bug-shield. file-shield, the unread/notification icons and bug-shield are now
  presets; the `dot` modifier sits further into the top-right corner, with a
  gap so strokes never touch it. Animations for copy, edit-circle, edit-square
  and wand-sparkles follow the new artwork.

- **AI agent skills.** `skills/fos-icons` teaches coding agents to find icons
  through the Fos Icons MCP server and write correct imports, and
  `skills/fos-icons-migrate` switches projects from lucide, heroicons or
  react-icons using name maps generated by `scripts/migration-maps.mjs`.
- **Claude Code plugin.** `plugins/claude` bundles both skills and the MCP
  server; this repository is its marketplace
  (`claude plugin marketplace add fos-icons/fos-icons`).
- **ChatGPT and Codex plugin.** `plugins/openai` packages the MCP server and
  skills for OpenAI's plugin directory, with an onboarding skill and review
  test cases; `scripts/openai_plugin.py` checks it and builds the upload ZIP.
  `.agents/plugins/marketplace.json` makes this repository a Codex marketplace.
- **Cursor rule.** `plugins/cursor/fos-icons.mdc` gives agents without MCP the
  naming scheme, packages, and accessibility rules.

- **Optical sizes.** Every icon in every style is now also drawn at 16, 32,
  48, and 64px (`icons/<size>/<style>/<name>.svg`), beside the canonical 24px
  files. Each size has its own stroke (1, 1.25, 1.5, 2, and 2.5px), grid,
  and squircle corners; presets are composed at every size. `manifest.json`
  gains `sizes`, `sizePath`, `strokeWidths`, and per-icon `sizes` digests.
  The 24px paths and digests are unchanged.

- `badge-verified`: the `badge-minus` seal with a check, in every style and
  size (Essentials).
- `window`: an app window with a title bar and two dots, on the `calendar`
  frame (Interfaces). It is the base of every `*-window` preset.
- **Home** modifier: a solid house, at every corner and size. `home-window`
  uses it.
- **Forward** modifier: the Reply arrow mirrored, at every corner and size.
- 57 icons:
  - Navigation: `collapse-reverse`, `collapse-four`, `collapse-dot`,
    `arrows-to-circle`, `collapse-circle`, `collapse-circle-reverse`,
    `collapse-square`, `collapse-square-reverse`,
    `arrows-swap-vertical-circle`, `arrows-swap-vertical-square`,
    `arrows-vertical-circle`, `arrows-vertical-square`,
    `arrows-diagonal-square`, `chevrons-circle-down`, `chevrons-square-down`,
    `chevrons-square-left`, `chevrons-collapse-horizontal`, `compass-square`.
  - Interfaces: `apps`, `apps-add`, `apps-edit`, `apps-remove`,
    `apps-settings`, `apps-square-add`, `apps-square-edit`,
    `apps-square-remove`, `apps-square-settings`, `layout-bento`,
    `layout-bento-alt`, `layout-bottom-dots`, `layout-sidebar-left-dots`,
    `layout-sidebar-right-dots`, `layout-sidebar-left-open`,
    `layout-sidebar-left-close-dashed`, `layout-sidebar-right-close`,
    `layout-panel-top-close`, `layout-panel-bottom-open`, `pocket`.
  - Data & commerce: `gauge-square`, `gauge-window`, `gauge-circle-low`.
  - Health & medical: `pulse`, `pulse-square-wave`, `pulse-sharp`,
    `hand-pinch`.
  - Food & drink: `coffee-takeaway`, `coffee-beans`.
  - Communication: `person-burst`, `user-tag`, `user-voice`, `user-headset`.
  - Media & devices: `mobile-phone-chat`, `mobile-phone-edit`.
  - Other: `clock-24`, `code-dots`, `badge-minus`, `share-square`.
- **Tag** modifier (commerce): a solid price tag with a hole in the modifier
  glyph color.
- **Chat** modifier: a solid speech bubble with two glyph lines.
- **Coins** modifier (commerce): two overlapping coins with an opaque $ in
  the modifier glyph color.
- **24** modifier (time): stroke-weight digits for 24-hour icons such as a
  clock; it defaults to the bottom-right corner.

### Fixed

- The **Edit** modifier's clearance at the bottom-right and top-left corners
  was a leftover square, leaving a notch in Filled and Duotone presets such as
  `credit-card-edit`, `filter-edit`, and `user-edit`. It now follows the
  pencil at every corner.
- `burger` and `ufo` Filled were missing parts (the top bun and the dome)
  at 24px; both are complete again.

### Changed

- **edit-circle and edit-square match Figma again.** They are hand-drawn
  icons (open squircle / open square with a pencil) instead of
  `circle` / `square-rounded` + `edit` presets. Their animations wiggle the
  pencil around its tip.

- **A bolder Refresh badge (2026-11-30).** The `refresh` modifier is now two
  heavy arcs with solid arrowheads, close in weight to the Upload badge and
  a little narrower, so it holds up on top of other icons. Its clearance is
  redrawn to match, and credit-card-refresh and refresh-window are
  re-exported at every size.
- **edit-circle and edit-square use the `edit` modifier.** They are now
  presets (circle / square-rounded + edit, top-right) like edit-window and
  user-edit. Their animations still wiggle the pencil:
  `scripts/animate-core.mjs` now reads composed presets, keeps the base's
  clearance clip and animates the badge as its own part.
- **`code-browser` is now `browser-code`.** `code-browser` stays as an alias
  with identical files.
- Made `slash-divider` an alias of `slash`. Only `slash` is listed in the
  canonical catalog, while old component imports, selectors, Flutter
  constants, and raw SVG paths now use the `slash` artwork.

- `download-window`, `upload-window`, `edit-window`, `plus-window`,
  `minus-window`, `close-window`, `refresh-window`, `search-window`, and
  `home-window` are now presets: the new `window` with the matching modifier
  at the bottom right, instead of a glyph drawn inside a squircle.
- Redrew `wand`: three even rays fan out from the tip instead of uneven
  sparks.
- Redrew `coins`: two flat coins overlap on a diagonal, and the front one has
  an inner ring. Before, a flat coin sat over a tilted ellipse.
- `pencils` and `mail-open` Filled are rebuilt: the pencils have clean bodies
  with the band cut out, and the open envelope's flap fold is cut so it no
  longer reads as a house.
- `edit-sparkles` is now a preset: the `edit` pencil with the shared Sparkle
  modifier at the bottom right, replacing the hand-drawn version whose sparks
  looked unbalanced. `message-sparkles` moves its sparkle to the bottom right,
  and the Sparkle modifier now defaults to the bottom right.
- The **Edit** modifier is now a bare solid pencil instead of a pencil
  cut out of a squircle. Its clearance follows the pencil, so `user-edit`,
  `users-edit`, `credit-card-edit`, `filter-edit`, and `filter-lines-edit`
  show more of their base icon.
- Redrew the **Key** modifier: the ring is at the top right with a centered
  hole, and the teeth are at the end of the shaft.
- Redrew `layout-sidebar-left`, `layout-sidebar-right`,
  `layout-sidebar-narrow-left`, `layout-sidebar-narrow-right`, and
  `layout-sidebar-rows` on a rounded-square frame.
- `coffee` now has wavy steam.
- Redrew `scissors`, `scissors-dashed`, `scissors-sparkles`, `eyedropper`,
  `scale`, `piggy-bank`, `paint-roller`, `paintbrush`, `paintbrush-round`, and
  `paint-pour`.
- Redrew `marker-pin` and `marker-pin-add` (formerly `mark`) at every size
  and style: the head is a true circle, the pin is symmetric (the old top
  curve leaned right), and the tip is rounded. Both icons now share one
  outline.

### Breaking

- Split the **Time & weather** category into **Time & calendar** (62 icons:
  clocks, alarms, calendars, hourglasses, stopwatch, timer, watches) and
  **Weather** (51 icons: sky, clouds, precipitation, wind, temperature). Code
  that filters `manifest.json` by the old category name needs updating.
- Renamed the project from Fedora Icons to **Fos Icons** (`fos-icons`,
  fosicons.com). The SVG color variables are now `--fos-primary`,
  `--fos-secondary`, `--fos-modifier`, and `--fos-glyph-color`, and definition
  IDs use the `fos-` prefix. The previous `--fedora-*` names are no longer read.
  Only names changed: geometry, paints, and fallback colors are identical.
- Renamed `airpods` to `earbuds` to avoid a trademarked product name. The
  `icons/*/airpods.svg` files are now `icons/*/earbuds.svg`.
- Renamed the numbered calendars to one `calendar-month-<n>` family:
  `calendar-day` is now `calendar-month-1`, `calendar-week` is now
  `calendar-month-7`, and `calendar-month` is now `calendar-month-31`. The old
  names stay in each icon's `aliases`; the old SVG files are removed.
- Renamed `mark` to `marker-pin-add`, following the `<base>-add` convention
  and avoiding a clash with the `marker` highlighter. `mark` stays in its
  `aliases`; the `icons/**/mark.svg` files are now `marker-pin-add.svg`.

### Added

- 22 four-style icons, bringing the library to 1,530 icons and 6,120 SVGs:
  - Legal (Professions): `person-judge`, `copyright`, `registered`,
    `trademark`, `handcuffs`, `police-badge`, `police-cap`, `prison`,
    `sheriff-star`, `legal-document`.
  - Construction (Professions, tagged `construction`): `hard-hat`, `crane`,
    `traffic-cone`, `road-barrier`, `brick-wall`, `drill`, `pickaxe`, `hammer`,
    `excavator`, `blueprint`, `trowel`, plus `cement-mixer` in Transport & space.

### Changed

- Redrew the whole **Nature & animals** category (26 icons) with consistent
  viewpoints: pets as faces, sea and land animals in side profile, insects and
  octopus from the front or top.
- Redrew `person-doctor`, `person-engineer`, `person-lawyer`, and
  `person-professional` on one shared person master.
- Moved `gavel` and `scales` to **Professions** and redrew them.

- 16 four-style icons, bringing the library to 1,508 icons and 6,032 SVGs:
  `send-folded`, `shopping-basket`, `plane-takeoff`, `plane-landing`,
  `annotation-24`, `annotation-7`, `bill-tag`, `money`, `money-square`,
  `home-wifi`, `gift-bow`, `phone-out`, `phone-in`, `calendar-month-go`,
  `microphone-live`, and `sms`.
- A **Money** modifier (`modifiers/money.svg`): a curled bank note in the new
  `commerce` group, with clearance contours for all four corners.

### Changed

- `send`, `send-right`, and `send-up` have softer rounded corners, and the
  midline now stops halfway to the tip.
- `globe` has curved parallels (a slightly tilted view).
- `gift`, `microphone`, `microphone-off`, `headset`, `headset-mic`, and
  `microscope` are redrawn with rounder, fuller forms.
- The `calendar-month-*` family moves the divider below the number, near the
  bottom edge, and the number moves up into the open space.

- Added 34 four-style icons from the Figma Scratchpad, including lightbulbs,
  typography tools, hand gestures, and two recycling bins. The library now has
  1,492 icons and 5,968 SVGs.

- `bookmark-off`, `bookmark-block`, `bookmark-square`, and `book-bookmark` in
  all four styles, bringing the library to 1,458 icons and 5,832 SVGs.

- 135 icons in all four styles, bringing the library to 1,454 icons and 5,816
  SVGs, and the presets to 138.
  - Chevrons: `chevron-outline-*` (hollow, bold) and `chevron-large-*` (longer
    than the compact `chevron-*`), in four directions.
  - Filters and sort: `filter-off`, `filter-dollar`, `filter-circle`,
    `filter-square`, `sort-a-z-*`, `sort-z-a-*`, `sort-0-9-*`, `sort-9-0-*`
    (down and up), `sort-lines-ascending`, `sort-lines-descending`,
    `sort-vertical`, `sort-swap`, and the presets `filter-plus`, `filter-x`,
    `filter-check`, `filter-edit`, `filter-search`, `filter-lines-plus`,
    `filter-lines-x`, `filter-lines-edit`.
  - Cursors: `cursor-hand`, `cursor-hand-click`, `cursor-lasso`,
    `cursor-select`, `cursor-target`, `cursor-window`, `cursor-busy`,
    `cursor-text`, and the presets `cursor-plus`, `cursor-minus`,
    `cursor-block`, `cursor-check`, `cursor-question`, `cursor-sparkle`,
    `cursor-hand-plus`, `cursor-hand-block`.
  - Devices: `mouse-scroll`, `mouse-left-click`, `mouse-right-click`,
    `mouse-wired`, `loader-spinner`, `loader-rays`, `network-3g`, `network-4g`,
    `network-5g`, `network-6g` (signal bars over the generation label),
    `game-controller`, `joystick`, `magnet-zap`.
  - Awards: `trophy-star`, `award-star`, `award-crystal`, `crown`,
    `crown-simple`, `laurel-wreath`, `laurel-wreath-1`, `laurel-branch`,
    `medal-1`, `medal-2`, `medal-3`, `medal-military`, `rosette`,
    `award-check`, `pennant`, and the presets `trophy-check`, `crown-plus`,
    `crown-minus`.
  - Numbers: `number-1` to `number-20`, in the library squircle with the
    calendar digit set.
- 36 Security icons in all four styles, taking the Security category from 22
  to 58 icons.
  - Shields: `shield-alert`, `shield-dots`, `shield-wifi`, `shield-block`,
    `shield-user`, `shield-star`, `bug-shield`.
  - Locks: `lock-dots`, plus the presets `lock-check`, `lock-plus`,
    `lock-minus`, `lock-x`, and `lock-question`.
  - Biometrics: `fingerprint-scan`, `iris-scan`, and the presets
    `fingerprint-check`, `fingerprint-plus`, `fingerprint-minus`, and
    `fingerprint-x`.
  - Identity: `id-card`, `id-badge`, `key-card`, and the preset
    `id-card-check`.
  - Devices: `phone-lock`, `monitor-lock`, `monitor-shield`, `laptop-shield`,
    `usb-lock`.
  - Threats and credentials: `cctv-camera`, `firewall`, `incognito`, `siren`,
    `encryption`, `password-manager`, `key-skeleton`, `signature`.
  The ten presets reuse the shared modifier badges, bringing the catalog to
  119 presets.

- 39 Navigation icons in all four styles, bringing the library to 1,319 icons
  and 5,276 SVGs.
  - Arrows: `arrow-up-to-line`, `arrow-down-to-line`, `arrow-left-to-line`,
    `arrow-right-to-line`, `arrows-diagonal`, `arrows-diagonal-reverse`,
    `arrow-uturn-up`, `arrow-uturn-down`, `arrow-wave-right`, `refresh-off`.
  - Chevrons: `chevron-circle-*` and `chevron-square-*` (up, down, left,
    right), `chevrons-collapse-vertical`, `resize-horizontal`,
    `resize-vertical`.
  - Buildings and places: `buildings`, `building-office`, `building-apartment`,
    `hotel`, `school`, `factory`, `warehouse`, `barn`, `water-tower`, `fence`,
    `castle`, `lighthouse`, `bridge`, `stadium`, `monument`, `tent`,
    `ferris-wheel`, `beach-umbrella`. Windows use the calendar-dots square, in
    a slightly larger size.

- `head-profile-man` and `head-profile-woman` in all four styles, bringing the
  library to 1,280 icons and 5,120 SVGs. Both use the new `head-profile` head.
  The man has short hair: a hairline from the forehead to the temple with a small
  sideburn, passing above the ear. The woman has long hair to the shoulder that
  stops above the neck base, with a hairline framing the face; the hair covers
  the ear.
- Ten icons in all four styles, bringing the library to 1,278 icons and 5,112
  SVGs:
  - `hourglass-start`, `hourglass-half`, `hourglass-end`, `hourglass-horizontal`,
    and `hourglass-horizontal-sand`: sand states with rounded sand inset from the glass.
  - `temperature-celsius`, `temperature-fahrenheit`, and their `-square`
    versions, sharing one °C/°F glyph; the badges use the library `squircle`.
  - `tornado`: a storm seen from the ground, with curved bands.
- `clock-check` and `clock-plus` are now named presets (`clock` + Check / Add,
  bottom-left so both hands stay whole), bringing the catalog to 109 presets.

- Sixteen calendar icons in all four styles, bringing the library to 1,268
  icons and 5,072 SVGs:
  - `calendar-month-5`, `-25`, `-28`, `-29`, and `-30`, sharing one fixed-size
    digit set with `calendar-month-1`, `-7`, and `-31`.
  - `calendar-3-day`, `calendar-agenda`, `calendar-copy` (alias
    `calendar-multiple`), `calendar-dots-rtl`, and `calendar-event`.
  - `calendar-reply`, `calendar-note`, `calendar-record`, `calendar-link`,
    `calendar-person`, and `calendar-phone` as calendar + modifier presets.
- Five modifiers: `reply`, `note`, `record`, `link`, and `phone`, in all four
  corners, in both the colour and monochrome Figma wrappers.
- Search tags for every icon: 3–8 lowercase synonyms, alternate names, glyph
  names, and common uses each (for example `chevron-down`: caret, angle
  bracket, expand, dropdown), 7,966 in all. Tags that only repeated the icon's
  name, its category, or a broad group such as "lifestyle" were removed.
  `tests/test_search_tags.py` keeps new tags to these rules.
- Eighteen icons in all four styles, bringing the library to 1,252 icons and
  5,008 SVGs:
  - `dataflow-vertical`, `fuel-pump`, and `pause`.
  - `image-4k`, `image-4k-sparkles`, and `image-hd`.
  - Franc, lira, won, and yuan currency symbols and their circle variants.
  - `music-clef-treble`, `music-note-half`, `music-note-single`, and `music-sharp`.
- Expanded reusable modifier assets and style-safe compositions, with 92 named
  presets and preserved source metadata.
- Added the first-party Fos Icons mark to a separate Figma Brands page in
  Regular and Filled only; it is not part of the four-style core exports.
- `brand-assets/`: 32 third-party marks (28 social, plus Google Chrome and
  Microsoft Edge, Teams, and Windows) with a manifest of owners, sources, and
  SHA-256 digests. They sit outside `icons/` and the MIT core; see `BRANDS.md`.

### Changed

- Redrew 18 existing icons in four styles, including block arrows, batteries,
  gaming pad, mobile phone, tablet, hard drive, graduation hat, and calculator.
  The battery artwork uses the latest small-bar revision.

- Rounder bookmarks: `bookmark`, `bookmark-add`, `bookmark-check`,
  `bookmark-minus`, `bookmark-x`, and `bookmarks` have rounded corners and a
  softened notch instead of the folded corner and sharp points.
- A softer heart (fuller lobes, a rounded tip) in `heart`, `hearts`,
  `heart-circle`, `heart-square`, `heart-hexagon`, `heart-octagon`,
  `heart-hand`, `heart-pulse`, `heart-medical`, `check-heart`,
  `activity-heart`, `annotation-heart`, `calendar-heart`, `file-heart`, and
  `message-heart-*`.
- Redrawn: the `alert-*` exclamation is now a tapered stem, thicker at the
  top; `id-badge` is wider and uses the `user` figure; `cursor` (rounded corners); `magnet` (a horseshoe with pole
  bands); `log-in-circle` and `log-out-circle` (the squircle is pulled in so it
  clears the arrowhead, with shorter arrows); and the knobs in
  `settings-sliders`, `sliders-square`, and `sliders-vertical`, which are now
  squircles.
- Chevrons (`chevron-*`, `chevrons-*`, `chevron-selector-*`) are now straight
  lines with a rounded corner instead of curves. The single chevrons are more
  compact (13 × 6.5).
- `building` has larger windows: a 3 × 3 grid of rounded squares in place of
  dashes.
- Redrew `head-profile`. The nose tip, chin and jaw are rounded, and the jaw
  curves back into the neck. The neck ends in the same curved base as the `user`
  body. The ear is a rounder curl with a lobe, with its rim at the back of the
  head. Filled is now the full silhouette (the outer edge of the Regular stroke)
  with the ear cut out. The nose now stays inside the portrait keyline.
- Redrew the person figure across every icon that uses it. The body has fuller
  shoulders and a base that curves like the bottom of the `user-circle`
  squircle, with the same 0.86 handle ratio, in place of the flat base and
  sharp corners. Width, head, and lowest point are unchanged. This covers
  `user`, `users`, `user-square`, `user-circle`, `user-focus`, and `home-user`;
  the 20 `user-*` and `users-*` modifier icons; and, through the `user`
  modifier glyph and its 1.25px clearance contour, `home-profile`,
  `image-user`, its eight variants, `calendar-person`, and `settings-user`.
- The second person's head in `users` and the `users-*` icons now has the same
  radius as the front head (2.5px; 3.05px outer in Filled) and sits at the
  same height. Before, it was a taller 5.8px arc.
- Filled `user-square` and `user-circle` now cut out the body as well as the
  head.
- `user-badge` now uses the same closed person body, slightly narrower
  (7.3–16.7), in place of the open shoulder arc. The badge outline stops
  earlier to keep a 1.25px gap around the body. Duotone tints the body and
  Duocolor draws it in the secondary colour. Filled has a solid badge with
  the head cut out and the body set in a 1.25px gap.
- Redrew the weather family on one shared cloud fitted to the landscape keyline,
  with an inner mark. Every `cloud-*` icon uses the same cloud and opens its
  stroke around the sun, moon, rain, snow, hail, lightning, fog, wind, rainbow,
  or slash with a 1.25px clearance; Filled cuts the elements out of a solid
  cloud. The sun's rays now clear the disc, and the lightning bolt is
  point-symmetric.
- Redrew `wind`, `snowflake`, `umbrella`, the `thermometer` family (mercury
  level now reads empty, half, and high), and `hourglass` (round bulbs with pill
  caps).
- Redrew the alarm family on one squircle body with ears parallel to its
  corners and feet, and `clock-refresh`, `history`, `clock-forward`, and
  `rewind-clock` with an opening, a full arrowhead on the straight edge, and
  hands that point away from the arrow. Their Filled versions use a solid face
  inset from the arrow line.
- `droplets` and `hurricane` are unchanged.
- Redrew the calendar family across all four styles: a straight-sided rounded
  body in place of the egg-shaped squircle, shorter round-capped hooks, and
  rounded-square dots in `calendar-dots`. Icons with a symbol inside (star,
  home, heart, clock, settings, minus) drop the divider and centre a larger
  symbol; their Filled cut-outs are traced from Regular. `calendar-settings`
  has a new six-tooth cog.
- Fitted the calendar family to the 24px keyline grid: Filled calendar bodies
  end at 21.94 instead of 22, and `calendar-3-day` and `calendar-agenda` sit on
  the 17.9px square keyline.
- `calendar-add`, `-remove`, `-check`, `-download`, `-upload`, `-lock`,
  `-alert`, `-disabled`, and `-sparkles` are now calendar + modifier presets
  with a bottom-right badge, bringing the catalog to 107 named presets.
- `mail-sparkles` and `message-sparkles` use the monochrome sparkle in Regular
  and Filled in Figma, matching their SVGs.

- Redrew `thermometer`, `thermometer-cold`, `thermometer-warm`, and
  `tool-crossed` across all four styles.
- Curved battery-family terminals to follow their casings and rounded the
  receipt family's upper corners and torn edges across all four styles.
- Redrew `podcast` with balanced broadcast arcs, `coins-hand` with a cupped
  palm and two coins, and `chart-pie` with matching circular sectors.
- Moved the five existing third-party brand sets and their catalog instances,
  including Figma and Framer, to the Brands page with an ownership disclaimer.
- Matched the Brands catalog to the main Regular catalog's header, margins,
  category spacing, and compact 24px icon grid.
- Reduced the `layers-offset` foreground panel's corner radius across all four
  styles, preserving the two offset lines.
- Redrew `torso` with curved shoulders, a tapered waist, and separated chest
  details; rebuilt `wheelchair` with a connected seated figure and rounded
  footrest; replaced `spine`'s pill-like shapes with articulated vertebrae and
  a tapered lower end, optically balancing Filled vertebral weight.
- Rebuilt `test-tube` with straight parallel walls, a rounded bottom, a distinct
  rim, graduation marks, and a horizontal liquid level.
- Redrew `hot-dog` with separate bun lobes and flowing mustard, `tea` with curved
  steam and a hanging tea tag, and `noodles` with wavy strands.
- Slimmed `bandage` with a central dressing pad and ventilation holes; rebuilt
  `arm` as a recognizable flexed arm with fist, wrist, and bicep details.
- Redrew `cake` with connected candles, flame details, rounded corners, and
  scalloped icing; Filled uses a transparent icing cutout.
- Rebuilt `arrows-triangle` as three evenly rotated arrows with consistent turns,
  arrowheads, spacing, and softer main bends.
- Matched exposed L-shaped bends to surrounding corner radii across offset
  stacks, document folds, crop/focus marks, chart axes, and related artwork,
  retaining rounded line caps and style-safe modifier colors.
- Rounded `navigation-pointer` and `navigation-pointer-off`, preserving the
  direction, off-state slash, and transparent gaps.
- Rounded play triangles, the image family's hills, and home-family corners,
  preserving structural details and linked modifiers.
- Refined commerce, document, instrument, currency, and music artwork across
  matching styles.

### Fixed

- Duotone `tool-crossed` tints only the wrench and screwdriver handle; the
  extra 2.5px tint strokes on the shaft and crossguard broke the 1.25px
  Duotone stroke rule.
- Connected the image family's rounded hills to both frame borders in all four
  styles, including transparent Filled cutouts and the lower-left silhouette.
- Removed the opaque fill from `head-profile` Duocolor and made the ear its
  secondary-color accent, preserving the original profile geometry.
- Restored Filled details and transparent negative space.
- Preserved solid AI sparkle accents, themed modifier clearances, and modifier
  controls when changing a host icon's Style.
- Corrected `scissors-dashed` stroke scaling across Figma's 16px, 24px, and 32px
  stroke modes.

### Tooling

- Added pinned, conservative SVGO optimization for canonical and modifier SVGs.
  Geometry, numeric precision, paints, IDs, viewBoxes, and dimensions are not
  rewritten.
- Added Light, Dark, and custom-color pixel-parity checks at 24px and 48px before
  optimized assets are written, plus idempotence and manifest-hash checks.
- Added optimizer regression tests and CI validation; documented synchronization
  with the separate React package.
