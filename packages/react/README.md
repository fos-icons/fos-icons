# React Fos Icons

Fos Icons for React: an open-source SVG icon library in **Regular and
Filled**, drawn on a 24 x 24 grid with 1.25px line strokes and transparent
cutouts. Duocolor and Duotone are Pro styles and are not part of this package.

TypeScript declarations, tree-shakeable ESM exports, CommonJS imports, and SVG
refs are included. React 18 and 19 are supported; React is not bundled.

See [CHANGELOG.md](CHANGELOG.md) for release notes.

## Installation

```sh
npm install @fos-icons/react
```

## Usage

```tsx
import { Camera } from '@fos-icons/react';

export default function App() {
  return <Camera color="currentColor" size={24} />;
}
```

For an icon-only button, give the button an accessible name:

```tsx
import { Camera } from '@fos-icons/react';

export function PhotoButton() {
  return (
    <button type="button" aria-label="Take a photo">
      <Camera size={24} />
    </button>
  );
}
```

## Two styles

The import path picks the style. The package root is Regular:

```tsx
import { Camera } from '@fos-icons/react';        // Regular
import { Camera } from '@fos-icons/react/filled'; // Filled
```

Canonical names become PascalCase: `fuel-pump` becomes `FuelPump`. Names that
start with a digit get an `Icon` prefix.

Every icon also has a name with its style, such as `CameraRegular` and
`CameraFilled`. Use these to show both styles in one file, or to avoid short
names that match a browser or framework name, such as `Image`, `Map` and `Link`:

```tsx
import { CameraRegular, CameraFilled } from '@fos-icons/react';
```

Both forms are the same component, so existing imports keep working.

## Imports

Root ESM exports are tree-shakeable. Style and individual-icon entry points
are also available, including matching TypeScript and CommonJS exports:

```tsx
import { Bell } from '@fos-icons/react/filled';
import Camera from '@fos-icons/react/regular/camera';
```

```js
const { Camera } = require('@fos-icons/react');
```

The components are client components that also support server rendering and
hydration. They do not use the DOM during render. In React Server Component
frameworks, their `'use client'` boundary is retained.

## Size, color, and refs

```tsx
import { createRef } from 'react';
import { CameraRegular, CameraFilled } from '@fos-icons/react';
import type { IconProps } from '@fos-icons/react';

const ref = createRef<SVGSVGElement>();
const props: IconProps = { size: 32, color: 'currentColor' };

<CameraRegular {...props} ref={ref} className="camera" />;
<CameraFilled size="2em" color="#245B9E" />;
```

`size` defaults to 24 and sets both dimensions. Explicit `width` and `height`
override it. Preserve equal dimensions for the intended square canvas.
Sizing scales the original artwork; it does not select a separately drawn
optical size. Native SVG props, event handlers, and SVG refs are supported.

Regular and Filled inherit `currentColor`. `color` or `primaryColor` can
override it; `color` takes precedence when both are supplied. Presets with an independent glyph color accept `modifierColor`.
Other glyphs keep the paint roles encoded in their source SVGs.

The `--fos-primary` CSS variable works on the SVG or an ancestor:

```tsx
<CameraFilled style={{ '--fos-primary': '#245B9E' }} />;
```

Inline `style` values override custom properties supplied by the color props.
Strokes, fills, masks, and nested SVG viewports are preserved rather than
overwritten globally. Definition IDs are scoped per rendered instance to
avoid collisions when the same masked icon appears more than once.

## Stroke width

```tsx
<Camera strokeWidth={2} />;
<Camera size={16} absoluteStrokeWidth />;
```

`strokeWidth` sets the width of the standard line in the 24 grid. It defaults
to the drawn 1.25, and the few lines drawn thinner or thicker keep their
proportion to it. `absoluteStrokeWidth` keeps the rendered width the same at
any numeric `size`, as in Lucide; CSS sizes such as `2em` leave it unchanged.
Filled shapes are not affected.

## Flip and rotate

```tsx
<Scissors flip="horizontal" />;
<ArrowUp rotate={45} />;
```

`flip` mirrors the icon (`'horizontal'`, `'vertical'` or `'both'`), and
`rotate` turns it clockwise by that many degrees. Both act around the icon's
centre, inside the SVG, so its size and layout don't change. For example,
flip `scissors` horizontally for a left-facing pair.

## Accessibility

Icons are decorative by default (`aria-hidden="true"`, `focusable="false"`).
Label the containing button or link for icon-only controls.

For a meaningful standalone icon, provide `title`, `aria-label`, or
`aria-labelledby`:

```tsx
<Camera title="Photography" />;
<Camera aria-label="Photography" />;
<Camera aria-labelledby="photography-heading" />;
```

`title` creates an escaped SVG title and a unique associated ID. `titleId`
can supply an explicit ID; ensure custom IDs are unique. Explicit ARIA labels
take precedence over the generated title association. Caller-provided
`role` and `aria-hidden` remain authoritative.

## Source and development

The canonical artwork lives in [the root icons directory](../../icons/). This
package owns the React API, build, tests, and releases. Update canonical SVGs
at the repository root, then synchronize the package snapshots.

Until the core library has a package dependency, `source/icons.json` contains
an explicit snapshot of its SVGs. `source/lock.json` records the originating
Git revision, whether local changes were included, and manifest/snapshot
SHA-256 digests. The snapshot can be built without the core checkout or network
access.

To synchronize a local core checkout and verify the package:

```sh
npm run sync -- --source ../..
npm test
npm pack
```

Review and commit snapshot changes alongside the lock file.

`npm run build` verifies the snapshot and per-SVG SHA-256 digests, then generates
ESM, CommonJS, and declarations for both styles. Generated output is ignored
by git. Building requires Node.js 20 or later; consumers do not need the XML
parser, SVG snapshot, or build scripts.

Use Node.js 24.15 or a newer Node.js 24 release for `npm ci` and `npm test`.
`npm test` builds the package and checks all components against their source
SVGs, repeated-instance IDs, accessibility, props, refs, events, hydration,
tree-shaking, TypeScript, and an isolated packed-package consumer.

Rebuild after synchronizing SVG changes. The package does not generate
animation, runtime modifier composition, a website, or a dynamic icon-name
registry; existing named modifier icons are exported like every other icon.

## License

MIT. The original Fos Icons license is included in every package.
