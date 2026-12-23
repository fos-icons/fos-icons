# Fos Icons for Flutter

Fos Icons for Flutter provides <!-- fact:icons -->2,876<!-- /fact --> icons, each in the free Regular and
Filled styles, under the MIT license. Duocolor, Duotone and Shaded are paid
styles and are not part of this package. It requires Flutter 3.44 or later.

Add it to your app:

```sh
flutter pub add fos_icons
```

Use `FosIcon` with a constant from `FosIcons`. Names are lower camel case with
the style suffix: `binocularsRegular` or `binocularsFilled`.

```dart
import 'package:flutter/widgets.dart';
import 'package:fos_icons/fos_icons.dart';

Widget confirmedCalendar() => const FosIcon(
  FosIcons.calendarCheckRegular,
  size: 32,
  primaryColor: Color(0xFF245B9E),
  modifierColor: Color(0xFF0F7B0F),
  strokeWidth: 1.5,
  semanticLabel: 'Calendar confirmed',
);
```

By default, glyphs use `IconTheme.color`. Set `primaryColor` to override it,
and `modifierColor` to tint a badge separately. Omit `semanticLabel` when nearby text or a
button already provides an accessible name. Stroke overrides apply to explicit
SVG strokes; they do not expand filled shapes or change badge cutouts.
`flip: FosIconFlip.horizontal` (or `vertical`, `both`) mirrors a glyph, and
`rotate` turns it clockwise by that many degrees, both around its centre.

Each glyph is a separate Dart constant, not a Flutter asset. Release compilers
can discard unused constants; the renderer is shared. See the [usage example](example/fos_icons_example.dart).

## Contributing

From `packages/flutter`, with Python 3, Flutter and Chrome installed:

```sh
python3 tool/generate.py --check
flutter pub get
flutter analyze lib test example
python3 tool/compare.py
```

Run `python3 tool/generate.py` after canonical SVG changes. The generator
emits only Regular and Filled (`PACKAGE_STYLES`) and fails if a Pro style
would be generated; see [PACKAGING.md](../../PACKAGING.md). It validates
manifest digests, then resolves SVG color inheritance and lowers
nested viewports to transformed, clipped groups for `flutter_svg`. It does not
rewrite source artwork.

`tool/compare.py` checks that all glyphs decode and compares representative
Flutter output against Chrome at 96 x 96 pixels. Cases include palette and
stroke overrides, modifier badges, transparent cutouts, and scaled viewports.
Use `--chrome PATH` or `--flutter PATH` to override the executables. See
[benchmark](benchmark/) for release footprint and unused-glyph checks.
