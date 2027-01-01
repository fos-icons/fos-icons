# Changelog

Changes are recorded under Unreleased until a release is published to npm.

## Unreleased

## 1.2.0

- Added 35 currency icons in Regular and Filled, bringing both styles to 2,911
  icons. The new signs are afghani, baht, cedi, colón, đồng, guaraní, hryvnia,
  kip, rial, riel, rufiyaa, rupee (Rs), shekel, som, tugrik and the Omani rial.
  All but the rial have a circle version, and so do `belarusian-ruble`,
  `emirati-dirham`, `nepali-rupee` and `saudi-riyal` now.
- Redrew the Filled `command` and `simcard` icons.

## 1.1.0

- Added short names: `import { Camera } from '@fos-icons/react'` is the Regular
  icon, and each style path (`/regular`, `/filled`) exports the same names in
  its own style. Suffixed names such as `CameraRegular` and `CameraFilled`
  still work and are the same components.
- Redrew `inbox`, and gave nine Filled icons the rounded points of Regular:
  `sparkle`, `sparkles`, `stars`, `crescent-star`, `moon-star`, `zap`,
  `zap-fast`, `fast-backward` and `fast-forward`.

## 1.0.0

- Added 861 icons in Regular and Filled, bringing both styles to 2,876 icons.
- Removed `codepen` and `scissors-left`. Use `cube`, and `scissors` flipped
  horizontally.
- Renamed `layout-dashboard-header` to `layout-header-sidebar-left` and
  `layout-bottom` to `layout-bottom-sidebar-left`, and merged
  `layout-columns-header-two` into `layout-columns-header`. The old names
  still work as aliases.
- Lines that meet the edge of a Filled icon now end flat instead of rounded.
- Letters, professions, books, receipts and several workspace icons were redrawn.
- Added `flip` (`'horizontal'`, `'vertical'` or `'both'`) and `rotate` (degrees
  clockwise) to every icon.
- Added `strokeWidth` and `absoluteStrokeWidth` props that work like Lucide's.
  `strokeWidth` sets the width of the standard 1.25 line, and lines drawn at
  other widths keep their proportion to it. All six packages support both.

## 0.10.0

- Added 28 icons in Regular and Filled, bringing both styles to 2,018
  icons: six chess pieces (King, Queen, Rook, Bishop, Knight and Pawn),
  Arrow Block Up, Down, Left and Right Lines, Chevrons Triple Left and
  Right, Stage Chain, and 15 side chat and symbol icons such as Message
  Side, Messages Side, Gender Male, Gender Female, Network Cloud, Plus
  Shape and Sparkles Scattered.
- Redrew 43 icons outside the arrow family with straight arrowheads,
  including Collapse, Expand, Move, Undo, Redo, Refresh, Repeat, Shuffle,
  Trend Up and Trend Down and the sort icons.
- All house icons now share one base: the same roof, walls and size.
  Warehouse and the Home icons are redrawn onto it.
- Navigation Pointer Off is drawn with strokes, so it matches the weight
  of the other icons.

## 0.9.0

- Added 181 icons in Regular and Filled, bringing both styles to 1,990 icons.
- Redrew Edit Circle and Edit Square to match the library's pencil.
- Added Briefcase Dollar, Tag Dollar, Tag Percent, Invoice, Coins Stacks
  and Credit Cards in Regular and Filled.
- Redrew Building Bank with a pediment medallion, five columns and a
  stepped base.

## 0.8.0

- Added 177 icons in Regular and Filled: the lowercase Greek alphabet (also
  in circles and squares), letter-pair caption icons with -off versions,
  64 straight arrows and more. The packages now contain 1,803 icons.
- Added a Characters category.
- Redrew all arrow-* and arrows-* icons with straight shafts and heads.
- Added Team, Abacus, Air Conditioner, Modem Wired, Folder File, Folders,
  Orbit and Plugin Connect in Regular and Filled. `router` is a new alias
  for Modem. The packages now contain 1,626 icons.
- Redrew Camera, Camera Plus, Camera Off, Puzzle Piece, Rocket, Missile,
  Space Shuttle and all 36 Food & drink icons. Edit Circle and Edit Square now share the same pencil.

## 0.7.0

- Added Flame, Radar Rings, Equal Circle, Honeycomb, Road, Home Database and
  Home Garage in Regular and Filled.
- Added Closed Captions, Closed Captions Off, Picture In, Picture Out, Plugin,
  Browser Globe, Traces, Circle Dot Dashed and Hexagon Dot in Regular and
  Filled. The packages now contain 1,618 icons.
- Updated the Arrows to Circle, Save, Settings and Settings User artwork.

## 0.6.0 - 2026-12-03

### Breaking

- The public package now contains only Regular and Filled. The `/duocolor`
  and `/duotone` imports and the `*Duocolor` and `*Duotone` components are
  removed; they will be available as a Pro download.
- 0.5.0 and 0.5.1 were withdrawn from npm because they included Duocolor and
  Duotone by mistake. Upgrade to 0.6.0.

## 0.5.1 - 2026-12-02 (withdrawn)

The first npm release of these changes: 0.5.0 was never published.

### Added

- `Asterisk8*` and `Asterisk12*`: asterisks with 8 and 12 arms (1,602 icons).
- Duotone v2: a solid light body with a soft diagonal shade and dark details.

### Changed

- The 9 in numeric icons uses a straight stem; message-* icons share one
  bubble; watch-circle is analogue and watch-square digital with rounded
  bands; lighthouse, more-square, edit-square and mail-letter redrawn.

## 0.4.0 - 2026-11-28

### Breaking

- `Mark*` components (for example `MarkRegular`) are now `MarkerPinAdd*`,
  following the core `mark` → `marker-pin-add` rename. Update the imports.
  `MarkerPin*` and `MarkerPinAdd*` are redrawn with a symmetric pin and a rounded tip.

### Added

- `BadgeVerified*` and `Window*` components. The `*Window*` icons, `Wand*`,
  `EditSparkles*`, `MessageSparkles*`, and the bottom-right Edit presets are
  redrawn (same component names).

### Changed

- Synchronized the core snapshot (fos-icons@8f0713c): 1,593 icons and 6,372
  components. New `PackageOpen*`; redrawn `Attachment*`, `FileAttachment*`,
  `HeadphonesAudio*`, `TableOff*`, `Certificate*`, `Stand*`, `BatCricket*`,
  `BatBaseball*`, `Barbell*`, `PlanetRinged*`, `Motorcycle*`, `Syringe*`, `Harp*`;
  rounder `Clapperboard*`, `LinkExternal*`, `NavigationPointer*`, `Flash*`,
  `FirstAidKit*`, `TreePine*` (same component names).
- Synchronized the core snapshot (fos-icons@8af0d8b): 1,319 icons and 5,276
  components.
  - New, in every style: `ArrowUpToLine*`, `ArrowDownToLine*`,
    `ArrowLeftToLine*`, `ArrowRightToLine*`, `ArrowsDiagonal*`,
    `ArrowsDiagonalReverse*`, `ArrowUturnUp*`, `ArrowUturnDown*`,
    `ArrowWaveRight*`, `RefreshOff*`, `ChevronCircle{Up,Down,Left,Right}*`,
    `ChevronSquare{Up,Down,Left,Right}*`, `ChevronsCollapseVertical*`,
    `ResizeHorizontal*`, `ResizeVertical*`, `HeadProfileMan*`,
    `HeadProfileWoman*`, and the buildings `Buildings*`, `BuildingOffice*`,
    `BuildingApartment*`, `Hotel*`, `School*`, `Factory*`, `Warehouse*`,
    `Barn*`, `WaterTower*`, `Fence*`, `Castle*`, `Lighthouse*`, `Bridge*`,
    `Stadium*`, `Monument*`, `Tent*`, `FerrisWheel*`, `BeachUmbrella*`.
  - Redrawn: chevrons are straight with a rounded corner, `Building*` has a
    grid of rounded-square windows, `HeadProfile*` is redrawn, and every
    person figure (`User*`, `Users*`, `HomeUser*`, `ImageUser*`) has a
    squircle-curved base.

## 0.3.0 - 2026-11-18

### Breaking

- The `CalendarDay*`, `CalendarWeek*`, and `CalendarMonth*` components (for
  example `CalendarDayRegular`) are now `CalendarMonth1*`, `CalendarMonth7*`,
  and `CalendarMonth31*`, following the core `calendar-month-<n>` rename.
  Update the imports.

### Changed

- Synchronized the core snapshot (fos-icons@2f2217a): 1,268 icons and 5,072
  components. Adds sixteen calendar icons in every style (`CalendarMonth5*`,
  `CalendarMonth25*`, `CalendarMonth28*`, `CalendarMonth29*`,
  `CalendarMonth30*`, `Calendar3Day*`, `CalendarAgenda*`, `CalendarCopy*`,
  `CalendarDotsRtl*`, `CalendarEvent*`, `CalendarReply*`, `CalendarNote*`,
  `CalendarRecord*`, `CalendarLink*`, `CalendarPerson*`, `CalendarPhone*`)
  and the redrawn calendar family fitted to the 24px keyline grid.

## 0.2.0 - 2026-11-14

### Breaking

- Renamed the package to `@fos-icons/react` (Fos Icons, fosicons.com). It
  replaces `@fedora-icons/react`, which is deprecated. Component names are
  unchanged; update the import specifier.
- The color variables are now `--fos-primary`, `--fos-secondary`, and
  `--fos-modifier`, and generated definition IDs use the `fos-` prefix. CSS
  that sets the previous `--fedora-*` variables must be renamed.
- The exported component type `FedoraIcon` is now `FosIcon`.

### Changed

- Synchronized the renamed core snapshot (fos-icons@729ea30). Geometry,
  paints, and fallback colors are unchanged.

## 0.1.2 - 2026-11-13

### Fixed

- Synchronized Duotone `tool-crossed`, which now tints only the wrench and
  screwdriver handle (fos-icons@573481e).

## 0.1.1 - 2026-11-13

### Changed

- Synchronized the redrawn `thermometer`, `thermometer-cold`,
  `thermometer-warm`, and `tool-crossed` icons in all four styles.

### Documentation

- Replaced the local-tarball installation steps with `npm install @fos-icons/react`.

## 0.1.0

### Changed

- Synchronized connected image-family hill borders in all four styles and the
  transparent, two-stroke-color `head-profile` Duocolor correction.
- Synchronized the verified core SVG snapshot: 1,252 icons in four styles,
  generating 5,008 React components.
- Included the new currency, music, image-resolution, fuel-pump, pause, and
  vertical-dataflow artwork.
- Synchronized curved battery terminals, rounded receipts, and the balanced
  podcast, cupped-hand/two-coin, and circular pie-chart redraws in all styles.
- Synchronized the smaller foreground-panel radius in `layers-offset` across
  all four styles, retaining the offset lines.
- Synchronized the anatomical torso, clearer wheelchair, and articulated-spine
  redraws, including optically balanced Filled details.
- Synchronized the straight test-tube redraw with its rounded base, rim,
  graduation marks, and liquid-level details.
- Synchronized hot-dog, tea, and wavy-noodle redraws, the slimmer bandage, and
  the recognizable flexed-arm silhouette across all four styles.
- Updated cake and triangle-arrow redraws, rounded play triangles, image hills,
  and home-family corners.
- Synchronized matched L-shaped corner radii, softer triangle-arrow bends, and
  rounded navigation pointers, retaining stroke caps and semantic modifier colors.
- Carried through Filled cutout repairs, solid sparkle accents, modifier
  clearances, and corrected scissors stroke geometry.
- Synchronized conservatively optimized SVG markup without changing the icon
  names, component API, color roles, or transparent cutouts.
- Retained source commit and content hashes in the synchronization lockfile,
  including the dirty-source state of local artwork updates.

### Documentation

- Added this changelog to the repository and npm package contents.
