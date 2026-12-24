# Fos Icons for SolidJS

Typed icon components in Regular and Filled. Duocolor and Duotone are Pro styles and are not part of this package.
The package
targets Solid 2 and includes browser and server renderers.

## Install

Works with Solid 2 (tested with 2.0.4).

```sh
npm install @fos-icons/solid solid-js @solidjs/web
```

```tsx
import { Binoculars } from '@fos-icons/solid';
import { Telescope } from '@fos-icons/solid/filled';

export function ExploreIcons() {
  return (
    <>
      <Binoculars size={20} aria-label="Explore" />
      <Telescope color="#245B9E" />
    </>
  );
}
```

The import path picks the style: the package root and `@fos-icons/solid/regular`
are Regular, and `@fos-icons/solid/filled` is Filled. Every icon also has a name
with its style, such as `BinocularsRegular` and `BinocularsFilled`. Use these to
show both styles in one file, or to avoid short names that match a browser or
Solid name, such as `Image`, `Map` and `Repeat`. Both forms are the same component.

Individual icons are also default exports, such as
`@fos-icons/solid/regular/binoculars`. Components accept native SVG attributes,
`size`, `strokeWidth`, `absoluteStrokeWidth`, `flip` (`'horizontal'`, `'vertical'` or `'both'`), `rotate`
(degrees clockwise, around the centre), and color overrides. Icons are decorative by default.
Supply `title`, `aria-label`, or `aria-labelledby` to give one an accessible name.

## Build from source

Run these commands from `packages/solid` in the monorepo on Node.js 24.15 or a newer Node.js 24 release.

```sh
npm ci
npm test
npm pack --dry-run
```

The build reads the root manifest and canonical SVGs. Consumers of the npm
package only need the generated components and the Solid peer dependencies.
