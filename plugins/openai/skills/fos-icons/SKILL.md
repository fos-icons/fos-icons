---
name: fos-icons
description: Add or change icons in UI code with Fos Icons (React, Vue, Svelte, SolidJS, Angular, Flutter, or plain SVG). Use when a task adds an icon, icon button, or icon-labeled control and the project uses @fos-icons/* or fos_icons, when the user asks for Fos Icons, or when a UI needs icons and the project has no icon library yet. Resolves catalog names through the Fos Icons tools and uses the MCP drawing guide to draft a Regular SVG only when no existing icon fits and the user explicitly asks for one.
---

# Fos Icons

Fos Icons is an MIT icon library: <!-- fact:icons-about -->about 2,700<!-- /fact --> icons in Regular and Filled,
drawn on a 24px grid with 1.25px strokes. Duocolor and Duotone are Pro styles:
they are not in the open-source packages, so don't import them.

## Two rules

1. **Never guess an icon name.** Every name you write must come from
   `search_icons` or pass `check_icon_names`. Names from memory, from another
   library, or already in the code count as guesses until checked.
2. **Never redraw existing icons.** Use the package component or the SVG that
   `get_icon_code` returns. If no existing icon fits, say so. Draw only when
   the user explicitly asks for a custom draft.

## Pick the library first

Read `package.json`, or `pubspec.yaml` for Flutter.

- **`@fos-icons/*` or `fos_icons` is already a dependency:** use it. Match how the
  code already imports and sizes icons.
- **Another icon library is in use** (lucide, heroicons, react-icons, Material,
  Font Awesome…): keep using it. Only switch when the user asks; then use the
  `fos-icons-migrate` skill.
- **No icon library:** use Fos Icons. Call `get_framework_setup` and install the
  package for the framework.

React, React Native, Vue, Svelte, SolidJS and Angular install from npm
(`@fos-icons/<framework>`), and Flutter from pub.dev (`flutter pub add
fos_icons`); `get_framework_setup` gives the exact steps. Tell the user before
you install a package.

## Workflow

1. **List every icon the task needs** before searching. For a screen, that's
   one entry per control: "close", "search", "settings", "delete", "user avatar".
2. **Search once, for all of them.** Call `search_icons` with every query in
   the `queries` array. Choose from the results by meaning, not by the first
   hit. If a query comes back empty, try a synonym ("trash" for "delete",
   "gear" for "settings") or take one of the suggestions.
3. **Get the code.** Call `get_icon_code` for one icon to get the import and
   props for this framework and style. The rest follow the same pattern:
   component name = icon name in PascalCase + style (`fuel-pump` →
   `FuelPumpRegular`). Flutter: `FosIcons.fuelPumpRegular`.
4. **Check before you finish.** Run `check_icon_names` on every component or
   constant you wrote. Fix any that come back invalid.

## Draw a missing icon

Search the concept and synonyms before drawing. If nothing fits and the user
asks for a custom icon, call `get_icon_drawing_guide` and follow its grid and
review instructions. Return one unofficial 24 px Regular SVG draft, not a
package export. The user can optionally submit it through the linked public
backlog form for possible inclusion in a future release. Do not submit it or
modify the catalog. If the tool isn't available, say so rather than claiming
to have used the Fos template.

If the icon builds on an existing Fos base, such as calendar, burst, file,
folder or user, fetch that base with `get_icon_code` and copy its paths with
the same coordinates. Only add or clear the details the new meaning needs;
never redraw, rescale or move the base.

The guide's keylines are 1.25-stroke centerlines. Keep the painted ink inside
2–22, use the Fos squircle for `*-circle` and the rounded square for
`*-square`, and measure the painted bounds from a render before returning the
draft.

## Style

- **Regular** is the default. Keep one style per UI. Use Filled for a selected
  or active state (the selected tab in a tab bar), not at random.
- The website and the code both call it Filled (the `Filled` suffix).
- **Size:** 24 is the default. Use 16 or 20 in dense UI and inline with small
  text. Set `size` once per context instead of sizing every icon differently.
- **Color:** Regular and Filled inherit `currentColor`, so set color on the
  parent (text color) instead of on every icon.

## Accessibility

Icons are decorative (`aria-hidden`) by default.

- Icon next to a text label: leave it decorative.
- Icon-only button: put `aria-label` on the **button**, not on the icon.
- Standalone icon that carries meaning (a status icon with no text): pass
  `title` (`semanticLabel` in Flutter).

## Without the tools

If the Fos Icons MCP tools aren't connected, tell the user it can be added from
`https://www.fosicons.com/mcp`. Meanwhile, confirm names another way, and
still don't guess:

- An installed package lists every export: search
  `node_modules/@fos-icons/react/dist/types/index.d.ts` for the component name.
- The website: `https://www.fosicons.com/icons/<name>` exists only for real
  icons, and `https://www.fosicons.com/llms.txt` describes the library.
