# Fos Icons for React Native

Fos Icons for React Native and Expo uses `react-native-svg` to draw the same
24-unit artwork as Fos Icons for React. Regular, Filled, Duocolor, and Duotone
are available, including authored modifiers. Animated SVGs and the other
optical sizes are not part of this package.

## Install a local build

From `packages/react-native` in a checkout of this repository, run `npm ci`
and `npm pack`. From your app directory, install the resulting tarball:

```sh
npx expo install react-native-svg
npm install /path/to/fos-icons/packages/react-native/fos-icons-react-native-0.1.0.tgz
```

In a bare React Native app, use `npm install react-native-svg` instead of Expo's
command and follow [the renderer's native setup instructions](https://github.com/software-mansion/react-native-svg#installation),
including CocoaPods for iOS. Use React Native 0.78 or later with React 19 and
`react-native-svg` 15.13 or later within v15.

## Use an icon

Prefer a direct per-icon import. It avoids bringing the catalog into Metro's module
graph even when the app does not tree-shake package entry points.

```tsx
import CameraDuocolor from '@fos-icons/react-native/duocolor/camera';

export function CameraIcon() {
  return <CameraDuocolor size={28} primaryColor="#245B9E" secondaryColor="#5B87B7" />;
}
```

Named imports are also available from `@fos-icons/react-native` and from style
entry points such as `@fos-icons/react-native/filled`. The `size` prop defaults
to 24 and scales the 24-unit artwork. Regular and Filled default to black; set
`color` explicitly to match your app's theme. Use `primaryColor` and
`secondaryColor` for duo styles and `modifierColor` for an independently colored
badge.

Icons are decorative by default. Give standalone meaningful icons an
`accessibilityLabel`, and put the label on the `Pressable` instead when the icon
is part of an icon-only button.

## Build and validate

Run `npm test` from this directory. The generator reads canonical files directly
from the monorepo's manifest, so there is no separate artwork snapshot to sync.
