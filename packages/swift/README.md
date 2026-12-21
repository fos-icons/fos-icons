# Fos Icons for SwiftUI

Native, scalable Fos Icons for SwiftUI on iOS, macOS, tvOS and watchOS. The
package includes <!-- fact:icons -->2,016<!-- /fact --> icons in the free Regular and Filled styles from the canonical 24-unit
artwork, licensed under MIT. It requires no external runtime dependency.

## Installation

The Swift Package Manager manifest is at the root of the Fos Icons repository.
In Xcode, choose **File > Add Package Dependencies** and enter:

```
https://github.com/fos-icons/fos-icons.git
```

Choose [version `0.10.1`](https://github.com/fos-icons/fos-icons/releases/tag/v0.10.1) or later and add the `FosIcons` library product to your app. See the [website setup guide](https://www.fosicons.com/docs/swift).

To try the package from a local checkout, choose **File > Add Package Dependencies**
in Xcode, choose **Add Local**, and select the `fos-icons` repository directory.
Select the `FosIcons` library product for your app target.

Minimum versions: iOS 15, macOS 12, tvOS 15, watchOS 8, Swift 5.9. Package tests use Swift 6 or later.

## Usage

```swift
import SwiftUI
import FosIcons

struct ContentView: View {
    var body: some View {
        HStack {
            FosIcons.home.regular
                .foregroundStyle(.blue)
                .frame(width: 24, height: 24)

            FosIcons.heart.filled
                .foregroundStyle(.red)
                .frame(width: 32, height: 32)
        }
    }
}
```

Use `FosIcon` for an explicit style, size, or accessibility label:

```swift
FosIcon(.home, style: .regular, size: 24, accessibilityLabel: "Home")
FosIcon(.scissors, flip: .horizontal)
FosIcon(.arrowUp, rotation: .degrees(45))
```

`flip` mirrors the icon and `rotation` turns it clockwise, both around its
centre and inside the icon's frame.

The typed catalog uses lower camel case (`filter-lines-x` becomes
`FosIcons.filterLinesX`). Both styles use the same canonical icon names.
Icons inherit the foreground style. They are decorative by default; provide a
localized accessibility label when the icon independently conveys information.
Use the enclosing button's label when the icon is part of a control.

The package renders the 24-unit master at any display size.
It stores vector paths, clips and masks as package resources and draws them with
SwiftUI Canvas. All icons can be loaded individually on demand.

## Development

From the repository root, with Node 26 and the root npm dependencies installed:

```sh
python3 packages/swift/tool/generate.py
python3 packages/swift/tool/generate.py --check
node packages/swift/tool/generate-fixtures.mjs
swift test --disable-xctest
```

The generator verifies the canonical manifest and its SVG hashes and emits only
Regular and Filled. Do not hand-edit the generated catalog or artwork.
See [PACKAGING.md](../../PACKAGING.md) for the repository's license and release
rules.

To compare the entire catalog against the canonical SVGs, install the root npm
dev dependencies using Node 26, then generate reference images in a temporary
directory and run the visual audit:

```sh
npm ci
node packages/swift/tool/generate-fixtures.mjs /tmp/fos-swift-audit
FOS_SWIFT_AUDIT_DIR=/tmp/fos-swift-audit swift test --disable-xctest
```

## Benchmarks and iOS tests

Run the release-mode rendering benchmark from the repository root:

```sh
swift test -c release --disable-xctest --filter renderBenchmark
```

The benchmark reports average cold JSON read/decode time, warmed SwiftUI
render time at 24pt/2x, and process resident memory at three points. The numbers
reflect the host and test process. The iOS CI job runs the same rendering tests,
checks accessibility with a native consumer app, and measures the size difference
between two release simulator apps using the same source and target settings.

### Release 0.10.1 results

All 4,036 vector renderings passed the macOS comparison against canonical SVGs.
The iOS 18.5 simulator passed rendering, size, color and consumer accessibility tests.

| Measurement | Result |
| --- | ---: |
| iOS cold read/decode (200 icons) | 0.64 ms/icon |
| iOS warmed render, 24pt at 2× (500 icons) | 0.56 ms/icon |
| iOS test-process RSS, before / after | 170.2 / 165.8 MiB |
| Added release simulator app payload | 7.98 MB |
| Added ZIP-compressed payload | 3.42 MB |

The app sizes compare a small consumer app using Fos Icons with a baseline
built without the dependency. The catalog is bundled and decoded on demand.
