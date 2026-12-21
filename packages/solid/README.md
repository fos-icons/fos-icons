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
import { BinocularsRegular, TelescopeFilled } from '@fos-icons/solid';

export function ExploreIcons() {
  return (
    <>
      <BinocularsRegular size={20} aria-label="Explore" />
      <TelescopeFilled color="#245B9E" />
    </>
  );
}
```

Import by style from `@fos-icons/solid/regular` or `/filled`. Individual icons are also default exports, such as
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
