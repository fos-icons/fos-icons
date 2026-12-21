# Fos Icons for React Native

Fos Icons for React Native and Expo uses `react-native-svg` to draw the same
24-unit artwork as Fos Icons for React. Regular and Filled are
available, including authored modifiers. Duocolor and Duotone are Pro styles and are not part of this package. Animated SVGs and the other
optical sizes are not part of this package.

## Install a local build

From the repository root, build the free archive into an existing directory
outside the checkout:

```sh
npm run pack:release --registry https://registry.npmjs.org -- --tier free --framework react-native --out /path/to/archives
```

From your app directory, install the resulting tarball:

```sh
npx expo install react-native-svg
npm install /path/to/archives/fos-icons-react-native-0.10.0.tgz --registry https://registry.npmjs.org
```

In a bare React Native app, use `npm install react-native-svg` instead of Expo's
command and follow [the renderer's native setup instructions](https://github.com/software-mansion/react-native-svg#installation),
including CocoaPods for iOS. Use React Native 0.78 or later with React 19 and
`react-native-svg` 15.13 or later within v15.

## Use an icon

Prefer a direct per-icon import. It avoids bringing the catalog into Metro's module
graph even when the app does not tree-shake package entry points.

```tsx
import CameraFilled from '@fos-icons/react-native/filled/camera';

export function CameraIcon() {
  return <CameraFilled size={28} color="#245B9E" />;
}
```

Named imports are also available from `@fos-icons/react-native` and from style
entry points such as `@fos-icons/react-native/filled`. The `size` prop defaults
to 24 and scales the 24-unit artwork. Regular and Filled default to black; set
`color` explicitly to match your app's theme. Use `modifierColor` for an
independently colored badge. `strokeWidth` sets the width of the standard
1.25 line, and `absoluteStrokeWidth` keeps the rendered width the same at any
numeric `size`. `flip` (`'horizontal'`, `'vertical'` or `'both'`) mirrors the
icon and `rotate` turns it clockwise by that many degrees, both around its centre.

Icons are decorative by default. Give standalone meaningful icons an
`accessibilityLabel`, and put the label on the `Pressable` instead when the icon
is part of an icon-only button.

## Build and validate

Run `npm test` from this directory. The generator reads canonical files directly
from the monorepo's manifest, so there is no separate artwork snapshot to sync.
