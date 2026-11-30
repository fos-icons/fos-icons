# Fos Icons

1,602 icons in Regular, Filled, Duocolor, and Duotone styles, each drawn at five
optical sizes (16, 24, 32, 48, and 64px): **31,760 SVGs**. The canonical 24 x 24
grid uses 1.25px strokes; each other size has its own grid and stroke (see
[Optical sizes](#optical-sizes)). Negative space and modifier clearances are
transparent.

See [CHANGELOG.md](CHANGELOG.md) for unreleased changes.

The goal of Fos Icons is to help people find the right icon quickly and ship it
consistently, from design to code. Icon count is not the success metric.

## Packages

| Framework | Package | Source |
| --- | --- | --- |
| React | `@fos-icons/react` | [packages/react](packages/react/) |
| React Native / Expo | `@fos-icons/react-native` (local build) | [packages/react-native](packages/react-native/) |
| Vue | `@fos-icons/vue` | [packages/vue](packages/vue/) |
| Svelte | `@fos-icons/svelte` | [packages/svelte](packages/svelte/) |
| SolidJS | `@fos-icons/solid` | [packages/solid](packages/solid/) |
| Angular | `@fos-icons/angular` | [packages/angular](packages/angular/) |
| Flutter | `fos_icons` (unpublished) | [packages/flutter](packages/flutter/) |

### Preparing downloadable releases

Follow [PACKAGING.md](PACKAGING.md) for every build and release: what each
tier contains, the publishing safeguard and the release steps.

The release packer stages the static styles separately, without changing the
development builds or publishing anything. Run `npm ci` in each framework
package you intend to build. Use an existing output directory outside this
checkout, and include `--preview` for local tests:

```sh
npm run pack:release -- --tier pro --framework react --preview --out /path/to/archives
npm run pack:release -- --tier free --framework react --preview --out /path/to/archives
```

Free builds contain Regular and Filled; Pro builds contain Duocolor and
Duotone. The packer does not include Animated or Flutter. Omit `--framework`
to pack every npm framework. For a production Pro build, omit `--preview`
and pass `--pro-source /path/to/private-artwork` from a clean public checkout.
The private directory contains `pro-artwork.json` with `schemaVersion: 1`,
the public commit as `publicRevision`, and a `files` map of canonical
`icons/duocolor/<name>.svg` or `icons/duotone/<name>.svg` paths to SHA-256
digests. The directory uses those same paths. Builds apply the verified
private SVGs in temporary storage; artwork not listed in the map comes
from the existing public catalog. This does not move or relicense that
existing artwork.
The downloaded `.tgz` includes the [Pro terms](PRO-LICENSE.md) as `LICENSE`
and the MIT notice for reused material as `NOTICE`.
Pro archives are marked private to prevent accidental `npm publish`;
install them from a downloaded file.
Archives take each package's own version; pass `--version x.y.z` to override.
Already released MIT versions keep their original license.

**Publishing to npm:** publish only the free archives, for example
`npm publish /path/to/archives/fos-icons-react-0.6.0.tgz --access public`.
The framework folders are marked `private` because their development builds
include Duocolor and Duotone, so `npm publish` from `packages/*` is refused.

## Plugins

| Plugin | What it does | Source |
| --- | --- | --- |
| Framer | Search, customize, and insert Fos Icons in the editor | [plugins/framer](plugins/framer/) |
| Claude Code | The MCP server plus both agent skills in one install | [plugins/claude](plugins/claude/) |
| ChatGPT and Codex | The same, packaged for OpenAI's plugin directory | [plugins/openai](plugins/openai/) |
| Cursor | A rule file for agents without MCP: names, packages, and accessibility | [plugins/cursor](plugins/cursor/fos-icons.mdc) |

Setup for every agent, including one-click MCP installs for Cursor and VS Code,
is at [fosicons.com/ai-agents](https://www.fosicons.com/ai-agents).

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
  optimize` only touches the four static styles.

To add one, add an entry to `metadata/animated.json` and run
`npm run animate`. The motions are documented in
[skills/fos-icons-animate](skills/fos-icons-animate/SKILL.md).

## Source files

| Path | What's inside |
| --- | --- |
| [icons/](icons/) | Canonical SVGs in Regular, Filled, Duocolor, and Duotone, plus generated animated icons |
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

The core source release is `v0.1.0`. It contains all four SVG styles, reusable
modifiers, and a Python composition tool.

The duo styles default to blue, with 16 editable Figma color presets:
Slate, Blue, Sky, Cyan, Teal, Green, Indigo, Violet, Lime, Yellow, Amber,
Orange, Red, Rose, Fuchsia, and Stone.
Each preset has Light/Dark primary and secondary variables in **Fos / Theme**.
Alias `color/duo-primary` and `color/duo-secondary` to a matching
`color/palette/{name}` pair to change the library's duo colors. For arbitrary
colors, edit `color/custom/primary` and `color/custom/secondary` and alias the
duo variables to that pair. Individual vector fills and strokes can also use
the palette variables. Duotone retains its 16% interior fill.

Optional full warm-neutral themes are available in Figma: **Ivory, Sand, and
Stone**, with backgrounds, surfaces, borders, text, and matching icon colors.
Select **Warm Light** or **Warm Dark** in **Fos / Theme**, then choose the
palette in **Fos / Warm palette**. Original Light/Dark values and blue
defaults are unchanged. `metadata/warm-themes.json` records the editable
variables, native mode IDs, colors, and contrast verification. These are Figma
theme presets; SVG defaults remain blue. For warm inline SVGs, use the matching
primary/secondary values with `--fos-primary` and `--fos-secondary`.

Duocolor accents separate details. Single-contour icons without a separate
detail stay primary-only; continuous outlines are not split just to force
two colors.

The expansion preserves 30 approved duo masters and derives the remaining
variants from native Regular geometry. Contour length distinguishes dominant
structure from smaller details, without arbitrarily recoloring equal repeated
strokes. Duotone tints explicitly closed contours at 16% with NORMAL isolation;
open-only symbols do not get invented interior regions.

AI editing includes `image-user-sparkles` (portrait/reference),
`image-hd-sparkles` (resolution enhancement), `layers-rename-sparkles`,
`content-replace-sparkles`, `scissors-sparkles`, and `wand-sparkles`.
These six additions and the existing `image-sparkles`, `edit-sparkles`, and
`translate-sparkles` use solid AI sparkle accents in all four styles.
Standalone `sparkle`/`sparkles` style choices remain unchanged.
`metadata/ai-editing.json` records native sources, action meanings, and
Light/Dark proof verification.

`dataflow-vertical` adds top-to-bottom flow alongside the existing horizontal
`dataflow`. Rounded shopping contours, evenly spaced coin rings, and the curved
wallet flap are recorded in `metadata/commerce-refinements.json`.

Modifiers compose a base icon with a reusable glyph rather than requiring a
separate drawing for every combination. There are 70 modifiers in seven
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

**Fos / Stroke** exposes the FLOAT variable `icon/stroke-width` for Regular,
Duocolor, and Duotone. Select a frame or instance and apply a collection mode:

| Stroke preset | Default value |
| --- | --- |
| 16 px | 1px |
| 24 px (default) | 1.25px |
| 32 px | 1.5px |
| 48 px | 2px |
| 64 px | 2.5px |

Edit a mode's value in local variables to customize its weight. All 10,094 live
core outline strokes are bound; Filled silhouettes, filled accents, and legacy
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
Light mode); duo styles retain their semantic green, red, and other accent colors.

### SVG

Copy SVGs from `icons/regular/`, `icons/filled/`, `icons/duocolor/`, or
`icons/duotone/`. There is no runtime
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

Duo SVGs use `--fos-primary` and `--fos-secondary` with blue defaults.
Set these CSS custom properties on an inline SVG or its ancestor; a CSS
`color` rule can also override the root's primary default. Named duo presets
add `--fos-modifier` for their solid glyph. `metadata/colors.json` records
the 16 Light/Dark Figma palette pairs. Standalone SVGs default to Light;
use the composer with `--theme dark` for dark-theme exports.

## Compose an SVG with a modifier

The dependency-free Python tool uses the canonical core asset and modifier
geometry exported from Figma. It does not create or alter named core icons:

```sh
python3 scripts/compose_svg.py user --modifier add --output user-add.svg
python3 scripts/compose_svg.py file --style filled --modifier pdf --output file-pdf.svg
python3 scripts/compose_svg.py user --style duocolor --modifier add --theme dark \
  --color '#93C5FD' --secondary-color '#60A5FA' --cutout --output user-add-duo.svg
python3 scripts/compose_svg.py home-smile --modifier key --position bottom-right \
  --color '#212121' --modifier-color '#245B9E' --output home-key.svg
```

Available modifiers (70, grouped as in `metadata/modifiers.json`):

| Group | Modifiers |
| --- | --- |
| Actions | `add`, `arrow-down`, `arrow-left`, `arrow-right`, `arrow-up`, `block`, `chat`, `code`, `copy`, `delete`, `download`, `edit`, `forward`, `hash`, `home`, `link`, `list`, `note`, `phone`, `question`, `record`, `refresh`, `remove`, `reply`, `search`, `shield`, `sparkle`, `upload` |
| Status | `check`, `dot`, `warning` |
| Access and identity | `clip`, `key`, `lock`, `user` |
| Commerce | `coins`, `money`, `tag` |
| Time | `24` |
| Image | `hd`, `indent-left`, `indent-right`, `4k` |
| File types | `ai`, `css`, `csv`, `doc`, `eps`, `fig`, `gif`, `html`, `jpg`, `js`, `json`, `md`, `mov`, `mp3`, `mp4`, `pdf`, `png`, `ppt`, `psd`, `sql`, `svg`, `ts`, `txt`, `wav`, `xls`, `xml`, `zip` |

`auto` (the default) uses the modifier's approved corner where it has one:
Add top-left; Delete, Sparkle, and `24` bottom-right; Dot top-right; file
types bottom-left. Other modifiers require an explicit `--position`:
`top-left`, `top-right`, `bottom-left`, or `bottom-right`.

Use `--theme dark` for dark-theme modifier and duo colors. `--color` controls the base;
`--secondary-color` controls Duocolor details;
`--modifier-color` and `--glyph-color` override the modifier's primary and stencil
colors. Colors accept `#RGB`, `#RRGGBB`, `#RRGGBBAA`, or `currentColor`.
Theme selection never paints a background. Regular/Filled retain inherited
`currentColor`; duo styles receive the selected theme's blue defaults.
Use `--cutout` for transparent stencil marks rather than a theme-colored glyph.

The exported SVG uses a contour-matched clip path, not a background-colored halo,
and unique internal IDs for safe inline reuse. Each composition verifies source
SHA-256 digests before using the assets. The raw files in `modifiers/` use
`currentColor` and `--fos-glyph-color` (white fallback); the composer resolves
the selected theme or custom colors into the output.

`metadata/modifiers.json` is the shared source contract for downstream generators:
native dimensions, glyph provenance, theme colors, approved defaults, four corner
origins, and actual 1.25px clearance contours. The Python composer supports all
four styles. The website's modifier picker composes them in the browser.
Runtime modifier composition in the framework packages and automatic modifier
conflict rules have not shipped.

### Compatible named presets

The original thirty-seven reusable compositions include `briefcase-lock`,
the eleven `user` action/status variants, the nine `users` action variants,
the thirteen `credit-card` action variants, `settings-user`, `mail-sparkles`,
and `message-sparkles`. Their names, paths, and canonical component IDs are unchanged.
`user-circle`, `user-square`, `user-focus`, `user-identity`, and `user-badge`
retain their structural artwork.

The catalog now contains **174 named compositions**, including the paper/file families,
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

Regular/Filled presets remain monochrome `currentColor`; duo presets retain
their base color roles and solid semantic modifier color. All use genuinely
transparent stencil marks and clearance gaps in SVG. The same presets are native
four-style Figma components. Regenerate the named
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

The Fos Icons design file (`5zcUV9E4Bu8FSssDfhyOWw`) has 1,589 core sets on
the Components page with
`Style=Regular/Filled/Duocolor/Duotone` and `Size=24`, with original
Regular/Filled component IDs preserved. The separate Brands page contains the
Fos Icons mark and five existing third-party sets, with Regular/Filled only
and an ownership disclaimer. Brand drawings remain outside the four-style SVG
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

Validation checks twenty files per name (four styles at five sizes), XML, each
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
An old two-style snapshot cannot downgrade an existing four-style library.
Add or remove icons in the manifest
deliberately before exporting; unmanifested files are not silently deleted.

Optical sizes are exported from the `Size=16/32/48/64` variants. Clone each
size's variants into a sheet (one row per icon; Regular, Filled, Duocolor,
Duotone columns on a fixed pitch; duo paints swapped to `#123456` and
`#654321`), export it as SVG, and split it. Figma writes about six significant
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

For a duo-only refresh, run `scripts/export_duo_figma.js` and call
`exportFosDuo()`, then import its snapshot with
`python3 scripts/import_duo.py /path/to/duo-export.json`. This stages and validates
the complete expansion, refreshes the live palette pairs, and refuses
to rewrite Regular/Filled files or their original source IDs.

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
151 compositions declared in `metadata/presets.json`. `exportFosPresets()` in the same JavaScript
file exports the live preset definitions after checking their nested sources.
Import an updated preset snapshot with
`python3 scripts/build_presets.py --snapshot /path/to/preset-export.json`.
Core sheet imports automatically rebuild declared presets so monochrome
normalization cannot collapse stencil marks into solid badges.

Modifier tests verify all 76 corner compositions in both monochrome styles, source
digests, transparent-clearance paths, ID isolation, theme/custom colors, and
rejection of unapproved automatic defaults. Preset tests cover transparent
stencils, optical fits, deterministic regeneration, shared-glyph updates,
preserved names/IDs, and core re-imports. Duo tests cover explicit paint roles,
theme/custom colors, palette persistence, transparent composition, original
asset preservation, and rejection without partial writes.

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
