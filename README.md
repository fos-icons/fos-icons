# Fos Icons

Open-source icons for product UI, drawn on one 24px grid with the same
rules throughout. The library has <!-- fact:icons-plus -->2,800+<!-- /fact --> icons
with <!-- fact:variants -->5<!-- /fact --> variants in <!-- fact:categories -->22<!-- /fact -->
categories. Regular and Filled are free under the MIT license, each drawn at
<!-- fact:sizes -->5<!-- /fact --> optical sizes (16, 24, 32, 48 and 64px).
Components cover React, React Native, Vue, Svelte,
Solid, Angular, Flutter, SwiftUI and Kotlin Compose. An MCP server lets coding
agents find and import icons. Browse, customize and download them at
[fosicons.com](https://www.fosicons.com).

The goal is to help people find the right icon quickly and ship it
consistently, from design to code. Icon count is not the success metric.

## Styles

| Style | What it is | License |
| --- | --- | --- |
| Regular | A 1.25px line at 24px, with round caps and joins | MIT, in this repository |
| Filled | Its own solid interpretation, with counters and details kept open | MIT, in this repository |
| Duocolor | Regular with a second color on the meaningful detail | Pro |
| Duotone | A tinted body under dark details | Pro |
| Shaded | A sketched line with diagonal hatching | Advanced |
| Animated | CSS-only motion for <!-- fact:animated -->2,607<!-- /fact --> Regular icons, in `icons/animated` | MIT, not in the packages |

Duocolor, Duotone and Shaded are paid styles kept in a private repository.
Releases before December 3, 2026 included Duocolor and Duotone under MIT,
and those copies stay MIT. Negative space and modifier clearances are
transparent in every style; see [Optical sizes](#optical-sizes) for each
size's grid and stroke, and the [docs](https://www.fosicons.com/docs) for
colors, sizes, modifiers and code.

See the [releases](https://github.com/fos-icons/fos-icons/releases) for what
changed in each version, or [CHANGELOG.md](CHANGELOG.md) for the full history.

## Packages

| Framework | Package | Source |
| --- | --- | --- |
| React | `@fos-icons/react` | [packages/react](packages/react/) |
| React Native / Expo | `@fos-icons/react-native` | [packages/react-native](packages/react-native/) |
| Vue | `@fos-icons/vue` | [packages/vue](packages/vue/) |
| Svelte | `@fos-icons/svelte` | [packages/svelte](packages/svelte/) |
| SolidJS | `@fos-icons/solid` | [packages/solid](packages/solid/) |
| Angular | `@fos-icons/angular` | [packages/angular](packages/angular/) |
| Flutter | [`fos_icons`](https://pub.dev/packages/fos_icons) | [packages/flutter](packages/flutter/) |
| SwiftUI | [`FosIcons` 1.0.0](https://github.com/fos-icons/fos-icons/releases/tag/v1.0.0) (Swift Package Manager) | [packages/swift](packages/swift/) |
| Kotlin Compose | [`com.fosicons:fos-icons-compose`](https://central.sonatype.com/artifact/com.fosicons/fos-icons-compose) (Maven Central) | [packages/kotlin](packages/kotlin/) |

Flutter is available on pub.dev, SwiftUI through Swift Package Manager, and Kotlin
Compose on Maven Central. Each native package includes Regular and
Filled artwork. See the package READMEs or the [SwiftUI setup guide](https://www.fosicons.com/docs/swift).

### Preparing downloadable releases

Follow [PACKAGING.md](PACKAGING.md) for every build and release: what each
tier contains, the publishing safeguard and the release steps.

The release packer stages the static styles separately, without changing the
development builds or publishing anything. Run `npm ci` in each framework
package you intend to build. Use an existing output directory outside this
checkout, and include `--preview` for local tests:

```sh
npm run pack:release -- --tier free --framework react --preview --out /path/to/archives
npm run pack:release -- --tier pro --framework react --preview --pro-source /path/to/fos-icons-pro --out /path/to/archives
```

Free builds contain Regular and Filled; Pro builds contain Duocolor and
Duotone; Advanced builds (`--tier advanced`) add Shaded. The packer does not include Animated, Flutter, SwiftUI or Compose. Omit `--framework`
to pack every npm framework. Every Pro and Advanced build needs `--pro-source`, a checkout
of the private `fos-icons/fos-icons-pro` repository: its `pro-manifest.json`
must list exactly the icons in this repository's `manifest.json`, with a
SHA-256 for each Duocolor, Duotone and Shaded SVG. The packer merges the two in
temporary storage. For a production Pro build, omit `--preview` and run from
a clean checkout.
The downloaded `.tgz` includes the [Pro terms](PRO-LICENSE.md) as `LICENSE`
and the MIT notice for reused material as `NOTICE`.
Pro archives are marked private to prevent accidental `npm publish`;
install them from a downloaded file.
Archives take each package's own version; pass `--version x.y.z` to override.
Already released MIT versions keep their original license.

**Publishing to npm:** build and audit the <!-- fact:version -->1.0.0<!-- /fact --> free archives using the
[release workflow](PACKAGING.md). The framework folders are marked private to
prevent direct publication.

## Plugins

| Plugin | What it does | Source |
| --- | --- | --- |
| Framer | Search, customize, and insert Fos Icons in the editor | [plugins/framer](plugins/framer/) |
| Claude Code | The MCP server plus both agent skills in one install | [plugins/claude](plugins/claude/) |
| ChatGPT and Codex | The same, packaged for OpenAI's plugin directory | [plugins/openai](plugins/openai/) |
| Cursor | A rule file for agents without MCP: names, packages, and accessibility | [plugins/cursor](plugins/cursor/fos-icons.mdc) |

Setup for every agent, including one-click MCP installs for Cursor and VS Code,
is at [fosicons.com/docs/ai-agents](https://www.fosicons.com/docs/ai-agents).

The [MCP Registry manifest](server.json) lists the hosted server, not an npm
package. To publish a listing version, run **Publish to MCP Registry** from
`main` in GitHub Actions. Update `server.json` before publishing a new version.

## AI agent skills

Three [Agent Skills](https://agentskills.io) teach coding agents to use Fos Icons
without guessing names or drawing SVG. They pair with the MCP server at
`https://www.fosicons.com/mcp`.

| Skill | What it does |
| --- | --- |
| [fos-icons](skills/fos-icons/SKILL.md) | Picks the library, finds icons through the MCP tools, writes the right import, style, size and accessibility |
| [fos-icons-migrate](skills/fos-icons-migrate/SKILL.md) | Switches a project from lucide, heroicons or react-icons, using generated name maps |
| [fos-icons-animate](skills/fos-icons-animate/SKILL.md) | Adds a curated animated icon, or animates any icon with a motion through the MCP server |

In Claude Code, install the skills and the MCP server as one plugin:

```sh
claude plugin marketplace add fos-icons/fos-icons
claude plugin install fos-icons@fos-icons
```

In Codex, without waiting for the directory listing:

```sh
codex plugin marketplace add fos-icons/fos-icons
codex plugin add fos-icons@fos-icons
```

In any other agent that reads `SKILL.md` files:

```sh
npx skills add fos-icons/fos-icons
```

Both plugins carry a copy of `skills/`. After editing a skill, run
`npm run sync:plugin`; `npm test` fails if a copy is out of date.

The migration maps in `skills/fos-icons-migrate/maps/` are generated. To
refresh them after icons are added or renamed, unpack `lucide-static` and
`heroicons` from npm and run:

```sh
node scripts/migration-maps.mjs --lucide <lucide-static dir> --heroicons <heroicons dir>
```

## Animated icons

[icons/animated/](icons/animated/) holds a curated set of common icons with a
CSS animation inside the SVG: check, heart, wifi, bell, refresh, loaders,
download, upload, and more. They are built from the Regular artwork by
[scripts/animate.mjs](scripts/animate.mjs), using the motions listed in
[metadata/animated.json](metadata/animated.json).

The full Time & calendar category is covered, including month and date
variants, alarm and watch faces, and calendar badges. Numbered calendars
roll the date down through a fixed window, with the right digit following
the left on two-digit dates. The bottom divider dips while the frame stays still.
The globes turn around their own axes, and the Ferris wheel turns around its
hub without moving the base.

The complete Interfaces category is animated too. Switches travel along their
tracks, layout dividers resize panes, and sort arrows move in their indicated
direction. Run `npm run preview:interfaces` and open `interfaces-in-motion.html`
to review the full set. It plays on load without hover; set **Playback speed**
from 0.25× to 2×, or use **Show stills** and **24 px** to inspect the artwork.
For inline animated SVGs, set `--fos-animation-speed: 0.5` on the icon or an
ancestor for half-speed (`1` is the default). This scales both durations and
stagger delays. Host CSS cannot reach inside an SVG embedded with `<img>`.

Motion.dev is a build-only dependency: sampled spring and easing curves are
baked into the SVGs without a browser library. Authored keyframes, steady
turns, and discrete steps keep their choreography. Run `npm ci` before
generating the SVGs. `npm run preview:interfaces -- --all` builds the full
animated catalog gallery; use `--springs` to compare six original Interfaces
loops to their spring versions. Use `--semantic` for the file and modifier
animations: the file outline stays put while the action moves, and format
labels keep transparent letters that animate independently of the badge.
Use `npm run preview:interfaces -- --weather` to review the weather set.
For a before-and-after comparison, set `FOS_WEATHER_BEFORE` to the website's
`public/icons/animated` snapshot directory.
Use `npm run preview:interfaces -- --shapes` to review the Shapes category,
including the rolling numbers and their calendar reference.
Use `npm run preview:interfaces -- --workspace` to review the Workspace
icons by selection, typography, code, and tools.
Use `npm run preview:interfaces -- --navigation-communication` to review the
complete Navigation and Communication categories: arrows move in their
pointing direction, routes trace between stops, building windows switch on and
off without moving the walls, and message dots take turns.
Use `npm run preview:interfaces -- --data-commerce` to review Data & Commerce.
The waterfall bars move with their connectors, gauge needles leave their
dials still, and receipts write line by line.

```sh
npm run animate        # regenerate icons/animated/*.svg
npm run animate:check  # CI: fail if a file is stale
```

- Every class and keyframe is prefixed `fa-<name>-`, so many inline icons can
  share a page without their styles colliding.
- The un-animated frame is the normal icon. Reduced motion, or a host that
  sets `animation: none` until hover, shows it unchanged.
- **Don't run SVGO on these files.** Its `collapseGroups` merges the animated
  groups into transformed paths, which sends rotations off-canvas. `npm run
  optimize` only touches the static styles.

To add one, add an entry to `metadata/animated.json` and run
`npm run animate`. The motions are documented in
[skills/fos-icons-animate](skills/fos-icons-animate/SKILL.md).

### Two-state animations

[icons/stateful/copy.svg](icons/stateful/copy.svg) is an alternative to
[icons/animated/copy.svg](icons/animated/copy.svg). Copy starts at its normal
pose; the two squares separate on hover and return when the pointer leaves.
The SVG also accepts `data-state="active"` and `data-state="inactive"` for
controlled state. Set `--fos-active: 1` on an enclosing button to activate the
icon from the entire button, including keyboard focus. For example, place the
SVG inline inside a button and use this CSS:

```css
.copy-button:hover,
.copy-button:focus-visible,
.copy-button[aria-pressed="true"] {
  --fos-active: 1;
}
```

An explicit `data-state` on the SVG takes precedence over automatic hover and
inherited state. The host controls accessibility semantics with its button.
Reduced-motion preferences switch the pose instantly. The same
`--fos-animation-speed` variable adjusts transition duration. Inline SVG is
required for state controlled by the host; an `<img>` cannot inherit these
controls. The loop continues to be available at its original path.

Two-state SVGs are generated by `npm run animate` from the selected authored
keyframe in `metadata/animated.json`; `npm run animate:check` verifies both
variants.

## Source files

| Path | What's inside |
| --- | --- |
| [icons/](icons/) | Canonical SVGs in Regular and Filled, plus generated animated icons |
| [modifiers/](modifiers/) | Reusable modifier glyphs and backplates |
| [manifest.json](manifest.json) | Icon names, categories, tags, and Figma source IDs |

## Product principles

These are research-informed product priorities, not a customer-survey ranking
or a claim that every planned capability has shipped.

For design guidance and the review checklist, see the
[Icon Style Principles](ICON_STYLE_PRINCIPLES.md).

- **Recognizable meaning.** Prefer familiar actions and concepts; consider
  cultural differences rather than assuming every metaphor is universal.
- **One visual family.** Keep stroke weight, proportions, spacing, and optical
  balance coherent across icons and matching styles.
- **Useful coverage.** Prioritize real product actions, objects, statuses, and
  domain needs over adding icons solely to increase the count.
- **Fast discovery.** Use predictable names, categories, synonyms, and useful
  previews so finding an icon does not require knowing its exact name.
- **Design-to-code parity.** Keep canonical names and source geometry aligned
  across Figma, SVGs, and generated packages. Handoff should not require redrawing.
- **Native-size clarity.** Judge detail at actual UI sizes, not only enlarged.
  Every icon is drawn at five optical sizes (16, 24, 32, 48, and 64px), each
  checked on its own grid at its own stroke.
- **Controlled flexibility.** Support color, size, style, and reusable modifiers
  without manual path edits. New weights or optical sizes must be designed and
  validated, not implied by arbitrary stroke overrides.
- **Accessible usage.** Explain labels, accessible names, contrast, and
  interactive targets. An icon library alone cannot make an interface accessible.
- **Production confidence.** Keep licensing and provenance explicit, delivery
  lightweight, and distribution dependable.

## Core SVGs

This repository holds every icon as Regular and Filled SVG, the reusable
modifiers, and a Python composition tool. Each version is tagged on the
[releases](https://github.com/fos-icons/fos-icons/releases) page.

Duocolor and Duotone colors, palettes and authoring notes are documented in the
private `fos-icons-pro` repository.

Optional full warm-neutral themes are available in Figma: **Ivory, Sand, and
Stone**, with backgrounds, surfaces, borders, text, and matching icon colors.
Select **Warm Light** or **Warm Dark** in **Fos / Theme**, then choose the
palette in **Fos / Warm palette**. Original Light/Dark values and blue
defaults are unchanged. `metadata/warm-themes.json` records the editable
variables, native mode IDs, colors, and contrast verification. These are Figma
theme presets; SVG defaults remain blue. For warm inline SVGs, use the matching
primary/secondary values with `--fos-primary` and `--fos-secondary`.

AI editing includes `image-user-sparkles` (portrait/reference),
`image-hd-sparkles` (resolution enhancement), `layers-rename-sparkles`,
`content-replace-sparkles`, `scissors-sparkles`, and `wand-sparkles`.
These six additions and the existing `image-sparkles`, `edit-sparkles`, and
`translate-sparkles` use solid AI sparkle accents in every style.
Standalone `sparkle`/`sparkles` style choices remain unchanged.
`metadata/ai-editing.json` records native sources, action meanings, and
Light/Dark proof verification.

`dataflow-vertical` adds top-to-bottom flow alongside the existing horizontal
`dataflow`. Rounded shopping contours, evenly spaced coin rings, and the curved
wallet flap are recorded in `metadata/commerce-refinements.json`.

Modifiers compose a base icon with a reusable glyph rather than requiring a
separate drawing for every combination. There are 82 modifiers in seven
groups: actions, statuses, access and identity, commerce, time, image quality,
and file-type labels (see [the full list](#compose-an-svg-with-a-modifier)).
All of them are reusable Figma components and SVG assets.
Glyphs remain solid independently of the base style. The six new glyphs,
Key, Lock, User, and Clip have no colored backplate.

Add (`+`) defaults to the top-left corner; Delete (a cross) defaults to the
bottom-right. Dot defaults to the top-right. An explicit corner can override
the default. The Add/Delete Figma
proof uses squircle backgrounds and a matching 1.25px transparent clearance
gap so the badge never touches the underlying icon. Warning and Check also use
squircles. The six extended glyphs have explicit corner variants; no automatic
defaults have been assigned to them.

The file-type proof uses reusable PDF, SVG, EPS, and PSD labels, defaulting to
bottom-left, on a rounded document base with a softened fold. Existing named
action and file-type icons remain compatible; the rounded base is currently
a separate Figma prototype, not a replacement of the published file-type geometry.
Remove uses a minus, Delete uses a cross, and Block uses a prohibition mark.
Structural details remain part of the base icon.
Automatic semantic/geometric conflict handling is deferred.

On [fosicons.com](https://www.fosicons.com) you choose an icon, style, size,
colors, and an optional modifier and corner, then copy SVG, framework code, or
a PNG, or download SVG, PNG, or JPG. Every export reflects those choices.
Regular is free; Pro adds Filled, Duocolor, and Duotone and bulk ZIP exports;
Advanced adds the modifier picker. XAML export is not available.

## Use

### Figma

The **Get Started** page contains an original Figma quick-start with linked
instances, style-page navigation, live warm-theme samples, and editable stroke
examples. It covers styles, instances, themes, modifiers, and native exports.
The supplied reference guide remains alongside it.

**Fos / Stroke** exposes the FLOAT variable `icon/stroke-width` for the
stroked styles. Select a frame or instance and apply a collection mode:

| Stroke preset | Default value |
| --- | --- |
| 16 px | 1px |
| 24 px (default) | 1.25px |
| 32 px | 1.5px |
| 48 px | 2px |
| 64 px | 2.5px |

Edit a mode's value in local variables to customize its weight. Core outline
strokes are bound; Filled silhouettes, filled accents, and legacy
brands are excluded. The default 24px appearance is preserved.

Modes change stroke weight, **not icon dimensions**. Each component set also
has **Size** variants (16, 24, 32, 48, 64): separately drawn optical sizes with
their own grid, stroke, and squircle corners (see [Optical sizes](#optical-sizes)).
Pick the Size variant for the final size rather than scaling 24. SVG exports resolve the current
appearance rather than retaining Figma variable bindings; the checked-in SVGs
keep their default strokes. `metadata/stroke-variables.json` records native
bindings and verification, and `metadata/get-started.json` identifies the guide.

Component descriptions contain the icon name and relevant metaphors/synonyms,
without pixel-grid or drawing-specification boilerplate.

Named icon instances expose their nested **Modifier** controls in the properties
panel; there is no need to drill into the layers. The credit-card actions,
`settings-user`, `mail-sparkles`, and `message-sparkles` share a chooser with
21 action glyphs and four corner positions. Existing user/briefcase presets
retain their modifier-family choices. The two optically fitted Add presets
expose the nested Badge's **Glyph** (Add/Delete), not a Position control.
Credit-card modifiers match the base foreground in Regular and Filled (black in
Light mode).

### SVG

Copy SVGs from `icons/regular/` or `icons/filled/`. There is no runtime
dependency, framework wrapper, or icon font.

```html
<img src="./icons/regular/text-align-left.svg" width="24" height="24"
     alt="Align text left">
```

### Optical sizes

Each icon is drawn at five sizes. The 24px files stay where they always were;
the other sizes live under `icons/<size>/<style>/<name>.svg`:

| Size | Folder | Stroke | Grid (live area) |
| --- | --- | --- | --- |
| 16 | `icons/16/regular/` | 1px | 13.33 in 16 |
| 24 | `icons/regular/` | 1.25px | 20 in 24 |
| 32 | `icons/32/regular/` | 1.5px | 26.67 in 32 |
| 48 | `icons/48/regular/` | 2px | 40 in 48 |
| 64 | `icons/64/regular/` | 2.5px | 53.33 in 64 |

Use the size you render at, or the nearest one when you render in between
(say, 48 for 40px). Larger sizes get a lighter stroke relative to the icon
and squarer squircle corners, so they don't read heavy; small sizes keep a
relatively heavier stroke so they stay legible. Every size has the same
names, styles, color roles, and presets. `manifest.json` lists `sizes`, the
`sizePath` pattern, `strokeWidths`, and per-icon `sizes` digests.

```html
<img src="./icons/48/regular/text-align-left.svg" width="48" height="48"
     alt="Align text left">
```

For CSS theming, inline the SVG markup instead of using an `<img>`: the SVG's
`currentColor` follows the containing element's `color`. Use `aria-hidden="true"`
on decorative inline SVGs and give icon-only controls an accessible name. For
meaningful standalone inline SVGs, use `role="img"` and an accessible label.
Do not globally override path fills: Filled icons use real transparent cutouts.

## Compose an SVG with a modifier

The dependency-free Python tool uses the canonical core asset and modifier
geometry exported from Figma. It does not create or alter named core icons:

```sh
python3 scripts/compose_svg.py user --modifier add --output user-add.svg
python3 scripts/compose_svg.py file --style filled --modifier pdf --output file-pdf.svg
python3 scripts/compose_svg.py home-smile --modifier key --position bottom-right \
  --color '#212121' --modifier-color '#245B9E' --output home-key.svg
```

Available modifiers (82, grouped as in `metadata/modifiers.json`):

| Group | Modifiers |
| --- | --- |
| Actions | `add`, `arrow-down`, `arrow-left`, `arrow-right`, `arrow-up`, `block`, `bug`, `chat`, `code`, `copy`, `delete`, `download`, `edit`, `forward`, `hash`, `home`, `link`, `list`, `note`, `phone`, `play`, `question`, `record`, `refresh`, `remove`, `reply`, `rss`, `search`, `settings`, `shield`, `sparkle`, `star`, `stop`, `upload`, `zap` |
| Status | `check`, `dot`, `warning` |
| Access and identity | `clip`, `key`, `lock`, `user` |
| Commerce | `coins`, `database`, `dollar`, `money`, `tag` |
| Time | `12`, `24`, `clock` |
| Image | `4k`, `hd`, `indent-left`, `indent-right` |
| File types | `ai`, `css`, `csv`, `doc`, `eps`, `fig`, `gif`, `html`, `jpg`, `js`, `json`, `md`, `mov`, `mp3`, `mp4`, `pdf`, `png`, `ppt`, `psd`, `sms`, `sql`, `svg`, `ts`, `txt`, `wav`, `xls`, `xml`, `zip` |

`auto` (the default) uses the modifier's approved corner where it has one:
Add top-left; Dot top-right; file types bottom-left; and Delete, Sparkle, Star,
Clock, Play, Stop, RSS, Zap, Database, `12` and `24` bottom-right. Other modifiers require an explicit `--position`:
`top-left`, `top-right`, `bottom-left`, or `bottom-right`.

Use `--theme dark` for dark-theme modifier colors. `--color` controls the base;
`--modifier-color` and `--glyph-color` override the modifier's primary and stencil
colors. Colors accept `#RGB`, `#RRGGBB`, `#RRGGBBAA`, or `currentColor`.
Theme selection never paints a background. Regular/Filled retain inherited
`currentColor`.
Use `--cutout` for transparent stencil marks rather than a theme-colored glyph.

The exported SVG uses a contour-matched clip path, not a background-colored halo,
and unique internal IDs for safe inline reuse. Each composition verifies source
SHA-256 digests before using the assets. The raw files in `modifiers/` use
`currentColor` and `--fos-glyph-color` (white fallback); the composer resolves
the selected theme or custom colors into the output.

`metadata/modifiers.json` is the shared source contract for downstream generators:
native dimensions, glyph provenance, theme colors, approved defaults, four corner
origins, and actual 1.25px clearance contours. The Python composer supports
Regular and Filled. The website's modifier picker composes them in the browser.
Runtime modifier composition in the framework packages and automatic modifier
conflict rules have not shipped.

### Compatible named presets

The original thirty-seven reusable compositions include `briefcase-lock`,
the eleven `user` action/status variants, the nine `users` action variants,
the thirteen `credit-card` action variants, `settings-user`, `mail-sparkles`,
and `message-sparkles`. Their names, paths, and canonical component IDs are unchanged.
`user-circle`, `user-square`, `user-focus`, `user-identity`, and `user-badge`
retain their structural artwork.

The catalog now contains **243 named compositions**, including the paper/file families,
`palette-sparkles`, `scissors-sparkles`, and the calendar actions (`calendar-add`,
`calendar-reply`, `calendar-phone`, and others, each with a bottom-right badge), and
`clock-check` / `clock-plus` (`clock` with a bottom-left badge, so neither hand is clipped). Native family-specific wrappers keep
the selected corner while switching host styles, without pinning the old base
style. The palette and scissors families pass 128 override-then-style checks.

`metadata/presets.json` records each base, modifier, explicit corner, and any
deliberate optical fit. Add is top-left; Sparkle is explicitly top-right;
the other actions are explicitly bottom-right without inventing new automatic
defaults. The two optically fitted Add
presets fit their base around the badge without cutting through a head, while
retaining the 1.25px Regular stroke. This is authored placement, not automatic
conflict detection. The composer also uses that fit when the selected base,
modifier, and corner exactly match a declared preset.

Regular/Filled presets remain monochrome `currentColor`. All use genuinely
transparent stencil marks and clearance gaps in SVG. The same presets are native
five-style Figma components. Regenerate the named
SVGs after changing their shared base or modifier:

```sh
python3 scripts/build_presets.py
```

## Find an icon

`manifest.json` contains canonical kebab-case names, categories, semantic tags,
legacy search aliases, paths, SHA-256 digests, keylines, and Figma source IDs.
Per-icon `aliases` are search terms, not guaranteed one-to-one names.
For exact legacy names, use the separate `iconAliases` map (old name →
canonical name). Resolve through that map before looking up artwork or icon
metadata, but enumerate only `icons` when building a catalog.

`slash-divider` resolves to `slash`. The old component imports, Angular
selectors, Flutter constants, and raw SVG paths still work and use `slash`
artwork. The old SVG paths are compatibility copies at every size and style;
edit only `slash.svg` and run `npm run optimize` to refresh them.

Tags are hand-curated search keywords: synonyms, alternate and glyph names, and
common uses that the name and category don't already cover. Edit them in
`manifest.json`; the Figma export carries each icon's metadata through from the
manifest, so re-exporting keeps them. `tests/test_search_tags.py` checks that
every icon has 3–8 lowercase tags that don't repeat its name, category, or
aliases.

```python
import json

icons = json.load(open("manifest.json", encoding="utf-8"))["icons"]
query = "weather"
matches = [
    icon["name"] for icon in icons
    if query in " ".join(
        [icon["name"], icon["category"], *icon["tags"], *icon["aliases"]]
    ).lower()
]
print(matches)
```

## Figma source

The Fos Icons design file (`5zcUV9E4Bu8FSssDfhyOWw`) has one component set
per icon on the Components page, with
`Style=Regular/Filled/Duocolor/Duotone/Shaded` and `Size=16/24/32/48/64`, and the
original Regular/Filled component IDs preserved. The separate Brands page contains the
Fos Icons mark and five existing third-party sets, with Regular/Filled only
and an ownership disclaimer. Brand drawings remain outside the SVG
core. Source catalogs and native/4x validation tiles remain
linked. Select a catalog or verification board and change its **Fos / Theme**
mode to switch Light/Dark.

The SVG core excludes five third-party brand drawings still present in the
design file. See [BRANDS.md](BRANDS.md) for exclusions and the unfinished
official-logo import. The Figma source is not included as a `.fig` archive.

## Validate and re-export

Validation uses Python 3.10+ without third-party Python packages. SVG optimization
additionally uses Node.js 20+ and the pinned development dependencies:

```sh
npm ci
npm test
npm run optimize:check
python3 -m unittest discover -s tests
python3 scripts/validate.py
```

Validation checks ten files per name (Regular and Filled at five sizes), XML, each
size's dimensions, explicit color roles, line-style stroke widths for that size
(including strokes that rely on the 1-unit default), internal references, unique
source IDs, searchable metadata, SHA-256 digests, and unmanifested SVGs.

For updates, run `scripts/export_figma.js` in a Figma plugin context and call
`exportFosIcons(manifest)` with the current manifest object. Save the returned
snapshot JSON (including `styles` and `paintRoles`) outside the repository, then run:

```sh
python3 scripts/import_figma.py /path/to/figma-export.json
npm run optimize
python3 scripts/validate.py
```

The exporter clones sources into a temporary sheet, exports current live
geometry with stable group IDs, and removes its temporary section. The importer
splits the sheet into standalone 24px SVGs, restores each tile's coordinate
origin, converts visible primary paints to `currentColor`, maps secondary duo
paints explicitly, retains referenced definitions, and regenerates the manifest.
Only Regular and Filled are written here: Duocolor and Duotone columns in a
full export are skipped, and `scripts/validate.py` fails if Pro artwork
appears in this repository.
Add or remove icons in the manifest
deliberately before exporting; unmanifested files are not silently deleted.

Optical sizes are exported from the `Size=16/32/48/64` variants. Clone each
size's variants into a sheet (one row per icon; Regular, Filled, Duocolor,
Duotone columns on a fixed pitch; duo paints swapped to `#123456` and
`#654321`), export it as SVG, and split it. Only the Regular and Filled
columns are written here; extract the duo columns into `fos-icons-pro` with
`--root /path/to/fos-icons-pro --extract duocolor,duotone`. Figma writes about six significant
digits, so keep each sheet under 1000px: long lists wrap into side-by-side
blocks of `--rows` icons (block after block, left to right). The split moves
every cell to the origin, so the files carry no sheet offset.

```sh
# 48px: pitch 64, 15 rows per block, 3 blocks (45 icons) per sheet
python3 scripts/import_sizes.py /path/to/sheet.svg 48 accordion,activity,... --pitch 64 --rows 15
npm run optimize
python3 scripts/import_sizes.py --register   # record the size digests
python3 scripts/build_presets.py             # compose presets at every size
npm run optimize
python3 scripts/validate.py
```

The current sheets use pitch 32/48/64/80 with 31/20/15/12 rows per block for
16/32/48/64px.

A 24px re-import keeps the recorded optical sizes; presets are recomposed at
every size from their base and modifier, with the badge and clearance scaled
to the size.

Duocolor and Duotone refreshes use the duo export and import scripts in the
private `fos-icons-pro` repository.

For modifier updates, run `scripts/export_modifiers_figma.js` in the same live
plugin context and call `exportFosModifiers()`. Save its returned snapshot
outside the repository, then run:

```sh
python3 scripts/import_modifiers.py /path/to/modifier-export.json
python3 scripts/build_presets.py
npm run optimize
python3 -m unittest discover -s tests
```

The modifier importer preserves the core; the preset builder updates only the
243 compositions declared in `metadata/presets.json`. `exportFosPresets()` in the same JavaScript
file exports the live preset definitions after checking their nested sources.
Import an updated preset snapshot with
`python3 scripts/build_presets.py --snapshot /path/to/preset-export.json`.
Core sheet imports automatically rebuild declared presets so monochrome
normalization cannot collapse stencil marks into solid badges.

Modifier tests verify the corner compositions in both monochrome styles, source
digests, transparent-clearance paths, ID isolation, theme/custom colors, and
rejection of unapproved automatic defaults. Preset tests cover transparent
stencils, optical fits, deterministic regeneration, shared-glyph updates,
preserved names/IDs, and core re-imports.

### Conservative SVG optimization

Run `npm run optimize` after native imports or preset regeneration. The explicit
SVGO configuration removes redundant markup without rewriting path coordinates,
numeric precision, authored strokes, color roles, IDs, transforms, dimensions, or
viewBoxes. It processes all canonical icons and reusable modifier SVGs, then
refreshes their SHA-256 metadata. Composition remains dependency-free at runtime.

Before writing, every changed asset must render identically at 24px and 48px
in Light, Dark, and custom colors. The pinned resvg renderer resolves CSS paint
roles for this comparison only; the distributed SVGs retain their variables.
Regression fixtures cover masks, transparent cutouts, namespaced references,
16% tints, and nested optical-fit viewports. Optimization must be idempotent.
`npm run optimize:check` detects SVG or hash drift without writing; CI runs it
alongside the Node and Python tests.

After committing the canonical SVG and manifest changes, run the package sync
from the repository root and commit the refreshed snapshots in the same PR.

```sh
npm run sync:packages
```

Each package keeps its own lockfile and can be tested independently. For
example, to test and build the React package from the repository root:

```sh
npm --prefix packages/react ci
npm --prefix packages/react test
npm --prefix packages/react pack --dry-run
```

The November 10, 2026 source audit is recorded in
[metadata/figma-audit.json](metadata/figma-audit.json).

## License

The Fos Icons core artwork and repository tooling are available under the
[MIT License](LICENSE). Third-party brand artwork is **not included** in this
grant or SVG package. Product names and trademarks belong to their respective
owners; this project does not imply affiliation or endorsement.

The [Fos Icons Pro License](PRO-LICENSE.md) applies only to new proprietary
artwork distributed in the Pro packages. Anything already released under MIT
keeps that license.
