# Fos Icons for Compose

Native vector icons for Jetpack Compose and Compose Multiplatform, with the <!-- fact:icons -->2,876<!-- /fact -->
canonical icons in Regular and Filled under the MIT license. The library targets
Android (API 21+), JVM desktop, and iOS. It loads the 24-unit vector artwork on
demand from Compose Multiplatform resources and inherits Material 3's content color.

## Install

The package is on Maven Central. Make sure your project uses that repository
(new Android and Compose projects already do):

```kotlin
repositories {
    mavenCentral()
}
```

Add the dependency to your shared Compose source set or Android app module:

```kotlin
implementation("com.fosicons:fos-icons-compose:1.1.0")
```

The library builds for Android, JVM desktop and iOS. Its version matches the
Fos Icons release whose artwork it carries, like the npm, pub.dev and SwiftUI
packages.

To work on the library itself, clone this repository beside your app and add
`includeBuild("../fos-icons/packages/kotlin")` to your `settings.gradle.kts`.

## Usage

```kotlin
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import com.fosicons.compose.FosIcon
import com.fosicons.compose.FosIconFlip
import com.fosicons.compose.FosIcons

FosIcon(
    FosIcons.Home.Regular,
    contentDescription = "Home",
    tint = Color.Blue,
    size = 24.dp,
)

FosIcon(FosIcons.Heart.Filled, contentDescription = null)
FosIcon(FosIcons.Scissors.Regular, contentDescription = null, flip = FosIconFlip.Horizontal)
FosIcon(FosIcons.ArrowUp.Regular, contentDescription = null, rotate = 45f)
```

`flip` mirrors the icon and `rotate` turns it clockwise by that many degrees,
both around its centre and inside its bounds.

Icon names use PascalCase with a style property: `fuel-pump` becomes
`FosIcons.FuelPump.Regular` or `FosIcons.FuelPump.Filled`. Use `contentDescription = null`
for a decorative icon and label the enclosing button when it is an icon-only control.

The entire vector resource catalog is bundled. Drawing data is loaded as needed and
cached in a bounded cache. The 24-unit master scales to any display size.

## Development

The build uses Kotlin 2.2.21, Compose Multiplatform 1.9.3, Gradle 8.14.9, JDK 17+
and Android SDK 36 when building Android. Xcode is needed for the iOS targets.

These versions are older than the newest ones on purpose, so apps that haven't
upgraded can use the library. `consumer/` is a small app on the newest Kotlin and
Compose; CI builds it against the staged package to confirm newer apps work too.

From the repository root:

```sh
python3 packages/kotlin/tool/generate.py
python3 packages/kotlin/tool/generate.py --check
cd packages/kotlin
./gradlew -PdesktopOnly=true desktopTest
```

To compare all generated vector renderings against the canonical SVGs, run from
the repository root with Node 26 and npm dependencies installed:

```sh
node packages/swift/tool/generate-fixtures.mjs /tmp/fos-compose-audit
FOS_KOTLIN_AUDIT_DIR=/tmp/fos-compose-audit packages/kotlin/gradlew -p packages/kotlin -PdesktopOnly=true desktopTest
```

`./gradlew publishAllPublicationsToLocalBuildRepository` builds the multiplatform
Maven artifacts, with sources and javadoc jars, into `build/repository`.
`python3 tool/check-publication.py --version 1.1.0` then audits them: complete
POMs, only Regular and Filled artwork, and the MIT license. Builds without a
signing key stay unsigned and need no credentials. Releases to Maven Central
follow "Releasing Kotlin Compose" in the repository's `PACKAGING.md`.

### Validation

Every vector rendering passed comparison against the canonical SVGs in
Compose desktop. CI builds the Android release and iOS targets and generates
local Maven publications. An independent desktop consumer has resolved the
locally published Maven artifact and loaded its artwork successfully. The desktop JAR is
approximately 5.1 MB and includes the complete free catalog and MIT license.
