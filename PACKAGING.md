# Packaging and releasing

These rules decide what ships in the code packages and how it is published.
They apply to every person and every agent who builds or releases packages.
The approved plan behind them is `docs/plans/paid-styles-in-packages.md` in
the fosicons.com repository.

## What goes where

| Style | Tier | Where it ships |
| --- | --- | --- |
| Regular, Filled | Free, MIT | Public npm: `@fos-icons/{react,vue,svelte,solid,angular,react-native}` |
| Duocolor, Duotone | Pro (Pro plan) | `@fos-icons-pro/*` archives, downloaded from Polar. **Never on npm.** |
| Duocolor, Duotone, Shaded | Advanced (Advanced plan) | `@fos-icons-advanced/*` archives, downloaded from Polar. **Never on npm.** |
| Animated Regular | Free | Website only |
| Animated Duotone | Advanced | Website only, through the authenticated artwork API |

- Public packages must never contain Duocolor, Duotone, Shaded or Animated artwork.
  That includes file paths, exports, types and the root barrel.
- Animated artwork stays out of the Pro and Advanced archives as well. Shaded
  stays out of the Pro archives. The website requires
  a paid styles entitlement for Duocolor and Duotone and an Advanced plan for
  Animated Duotone.
- Pro archives are not a re-export of the free packages, and the free
  packages do not depend on them. Import paths stay the same apart from the
  scope, for example `@fos-icons/react/regular`, `@fos-icons-pro/react/duotone`
  and `@fos-icons-advanced/react/shaded`.
- Flutter (`fos_icons`) is published to pub.dev with the free packages (see
  [Releasing the free packages](#releasing-the-free-packages)) and gets no paid release. Its generator
  (`packages/flutter/tool/generate.py`) emits only Regular and Filled
  (`PACKAGE_STYLES`) and fails if a Pro style would be generated. Do not add
  Duocolor, Duotone or Shaded to it.
- SwiftUI (`FosIcons`) is a Swift Package Manager library. Its
  generator (`packages/swift/tool/generate.py`) verifies the public manifest and
  emits only Regular and Filled. It is outside the npm release packer. Release
  SwiftUI by creating a new semantic version Git tag and GitHub release from a
  tested main commit. The SwiftUI-only 0.10.1 release uses the same 2,018-icon
  catalog as 0.10.0 and does not require publishing new npm or pub.dev archives.
- Kotlin Compose (`com.fosicons:fos-icons-compose`) is published to Maven Central
  (see [Releasing Kotlin Compose](#releasing-kotlin-compose)). The generator
  verifies the public catalog and emits only Regular and Filled with the MIT license.
  Gradle stages its Maven artifacts independently of the npm release packer, and
  `packages/kotlin/tool/check-publication.py` audits them in CI and before every upload.
- Duocolor, Duotone and Shaded artwork lives only in the private
  `fos-icons/fos-icons-pro` repository. Never add it to this public repository:
  anything merged here is MIT. `scripts/validate.py` fails if a duo folder
  appears, and the Figma importers write only Regular and Filled here.
- Versions already released under MIT stay MIT. 0.4.0 and earlier include
  Duocolor and Duotone; that cannot be undone and is accepted. 0.5.0 and 0.5.1
  were withdrawn because they included them by mistake. 0.6.0 is the first
  free-only release.

## The safeguard

The framework folders in `packages/*` contain the **development build**. It
now has only Regular and Filled, but its `package.json` still declares the Pro
export paths that `pack:release` needs. To stop that build from being published:

- Each `packages/<framework>/package.json` has `"private": true`. npm refuses
  to publish a private package, so `npm publish` from a package folder fails.
- **Do not remove `"private": true`**, and do not work around it with a copied
  `package.json`, `--force` or another tool.
- The only publishable artifact is a free archive staged by `pack:release`.
  The packer writes a fresh manifest with only the chosen tier's exports and
  files, and it fails if a file from the other tier is packed.
- Pro and Advanced archives are always `"private": true`, and their production
  builds require a final (non-draft) `PRO-LICENSE.md`.

## Releasing the free packages

1. **Bump the version** in every `packages/<framework>/package.json` (and its
   lockfile) in a PR. Use semver: removing an export or style is breaking, so
   bump the minor version while on 0.x. Add a changelog entry to the React,
   Vue and Svelte `CHANGELOG.md`, and update version strings in READMEs.
2. **Merge only after CI passes.** For icon changes, also run
   `npm run optimize` and `npm run optimize:check` (SVGO), and regenerate the
   Flutter glyphs with `python3 packages/flutter/tool/generate.py`.
3. **Build the archives** from a clean `main`, into an existing directory
   outside the repository:

   ```sh
   npm run pack:release -- --tier free --out /path/outside/repo
   ```

   Archives take each package's own version. Pass `--version x.y.z` only to
   override it. Never rebuild or delete the archives while a publish is in
   progress.
4. **Check the contents before anyone publishes.** For each `.tgz`, confirm
   and report:
   - the name is `@fos-icons/<framework>` at the expected version, with MIT license
   - `exports` lists only `.`, `./regular`, `./regular/*`, `./filled`, `./filled/*` and `./package.json`
   - `dist` contains only `regular` and `filled` style folders
   - no path or file content mentions `duocolor` or `duotone`
   - a smoke install works, and importing `/duotone` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`

   If any premium artwork shows up, stop. Do not publish.
5. **Publish from the maintainer's own terminal.** 2FA is a browser approval,
   so it cannot run from an agent's shell:

   ```sh
   npm publish /path/outside/repo/fos-icons-<framework>-<version>.tgz --access public --registry https://registry.npmjs.org
   ```

   Always pass `--registry https://registry.npmjs.org`, because this machine's
   default registry is a different feed.
6. **Verify on npm, not from npm's output.** A new version can take some time
   to appear after `+ @fos-icons/<pkg>@<version>`. Check
   `npm view @fos-icons/<pkg> dist-tags.latest --prefer-online --registry https://registry.npmjs.org`
   for all six.
7. **Publish Flutter to pub.dev** at the same version. Bump `version` in
   `packages/flutter/pubspec.yaml` and add a `packages/flutter/CHANGELOG.md`
   entry in the release PR. From a clean `main`, check what would be uploaded
   (only `lib`, `example`, README, CHANGELOG, LICENSE and pubspec; no duo or
   shaded glyphs), then publish from the maintainer's own terminal, which
   signs in to the fosicons.com publisher through the browser:

   ```sh
   cd packages/flutter
   python3 tool/generate.py --check
   dart pub publish --dry-run
   dart pub publish
   ```

   A pub.dev version can't be deleted (only retracted within 7 days), so check
   the dry run first. Verify with
   `curl -s https://pub.dev/api/packages/fos_icons | jq -r .latest.version`.
8. **Then update the website** (fosicons.com): version badge
   (`REACT_PACKAGE_VERSION`), changelog and docs. Merge that PR only after
   steps 6 and 7 show the new version as latest. Package code snippets on the site
   and in its MCP server must only import Regular and Filled.
9. **Update the READMEs and the GitHub release. Every version needs both.**
   - In the release PR, read `README.md` from top to bottom, not only the
     `<!-- fact:… -->` markers: modifier and composition counts, style and size
     lists, package table and links. Do the same for the package READMEs.
   - Prepare the organization profile (`fos-icons/.github`,
     `profile/README.md`) in its own PR with
     `node scripts/public-pages.mjs --write --profile <path>`, and check its
     package table. Merge it after steps 6 and 7.
   - Draft the GitHub release `v<version>` from the changelog: what changed,
     what was removed or renamed, and how to upgrade. Publish it from the
     tested `main` commit, which also creates the tag SwiftUI installs from.
   - Finish with `npm run public:check -- --online`.

## Releasing Kotlin Compose

Maven Central releases are permanent: a version can't be changed or deleted
after it is published, so audit the signed artifacts first.

**One-time setup, on the maintainer's machine:**

1. Sign in to the [Central Portal](https://central.sonatype.com) and add the
   `com.fosicons` namespace. Verify it with the DNS TXT record the Portal shows,
   on `fosicons.com`.
2. Generate a Portal user token and put it in `~/.gradle/gradle.properties`
   (never in this repository):

   ```properties
   mavenCentralUsername=<token username>
   mavenCentralPassword=<token password>
   ```

3. Create a signing key, publish its public half, and note its ID:

   ```sh
   gpg --quick-gen-key "Fos Icons" rsa4096 sign 0
   gpg --keyserver keyserver.ubuntu.com --send-keys <KEY_ID>
   ```

4. Install JDK 21 and the Android SDK (`platforms;android-36`,
   `build-tools;36.0.0`) and set `sdk.dir` in `packages/kotlin/local.properties`.
   The iOS artifacts build only on macOS.

**Each release:**

1. Set `version` in `packages/kotlin/build.gradle.kts` to the library release
   whose artwork it ships (it matches npm, pub.dev and the SwiftUI tag), update
   the README install line and the changelog, and merge after CI passes.
2. From a clean `main`, in the maintainer's own terminal, stage and audit the
   signed artifacts:

   ```sh
   cd packages/kotlin
   export ORG_GRADLE_PROJECT_signingInMemoryKey="$(gpg --export-secret-keys --armor <KEY_ID>)"
   export ORG_GRADLE_PROJECT_signingInMemoryKeyPassword='<passphrase>'
   rm -rf build/repository
   ./gradlew publishAllPublicationsToLocalBuildRepository
   python3 tool/check-publication.py --version <version> --signed
   ```

   It must list `fos-icons-compose` plus its `-android`, `-desktop`,
   `-iosarm64`, `-iossimulatorarm64` and `-iosx64` publications. If it reports
   any problem, stop. Do not publish.
3. Upload. Releases are not automatic: the upload waits in the Portal.

   ```sh
   ./gradlew publishToMavenCentral
   ```

4. In the Portal's **Deployments** page, check that the deployment validated
   and lists the same publications, then select **Publish**.
5. Verify on Maven Central, which can take 30 minutes or more:
   `curl -s https://repo1.maven.org/maven2/com/fosicons/fos-icons-compose/maven-metadata.xml`.
6. Then update the website's Kotlin install snippet and changelog.

## Releasing Pro and Advanced archives

Pro and Advanced archives are not released yet. When they are:

```sh
npm run pack:release -- --tier pro --pro-source /path/to/fos-icons-pro --out /path/outside/git            # production
npm run pack:release -- --tier advanced --pro-source /path/to/fos-icons-pro --out /path/outside/git       # production
npm run pack:release -- --tier pro --preview --pro-source /path/to/fos-icons-pro --out /path/outside/repo  # local test
```

- Upload the versioned archives and their checksums to the Polar File
  Downloads benefit: `@fos-icons-pro/*` to the Pro plan and
  `@fos-icons-advanced/*` to the Advanced plan. Never replace a released file with different bytes at
  the same version.
- Never `npm publish` a Pro or Advanced archive, and never commit one to a public repo.
- Every Pro and Advanced build, preview included, reads Duocolor, Duotone
  and Shaded from a
  checkout of the private `fos-icons-pro` repository (`--pro-source`). Its
  `pro-manifest.json` must list exactly the icons in this repository's
  `manifest.json`, with a SHA-256 for each of its SVGs. The build refuses a
  missing or extra icon, a wrong digest or a symbolic link; production builds
  also refuse a dirty public checkout. Run `node scripts/verify.mjs` in
  `fos-icons-pro` first.
- Production Pro and Advanced archives must be written outside any Git worktree.

## When something goes wrong

- **E404 on `npm publish`** usually means the login expired. If
  `npm whoami --registry https://registry.npmjs.org` returns 401, run
  `npm login --registry https://registry.npmjs.org` and publish again.
- **E409 "previously staged"**: a staged upload permanently reserves its
  version number. Bump to the next version.
- **Premium artwork published by mistake**: publish a clean replacement
  first, then `npm unpublish @fos-icons/<pkg>@<version>` within 72 hours of
  publishing. Order matters: if every version of a package is removed, npm
  blocks that name from being published again for 24 hours. Record the
  withdrawn versions in the changelogs.
- **After any unpublish, check `latest`.** Unpublishing can move `latest`
  back to an older version even when a newer one exists. Point it at the
  intended version with
  `npm dist-tag add @fos-icons/<pkg>@<version> latest --registry https://registry.npmjs.org`,
  then confirm with `npm view @fos-icons/<pkg> dist-tags.latest`.
