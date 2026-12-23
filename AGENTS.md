# Fos Icons: instructions for agents and contributors

Every agent (Claude Code, Codex, Copilot, Cursor and others) and every person
working in this repository follows these files.

- Drawing and reviewing icons: follow `ICON_STYLE_PRINCIPLES.md`.
- Building, packaging and releasing packages: follow `PACKAGING.md`. In short:
  - Public npm packages contain only Regular and Filled.
  - Publish only archives from `npm run pack:release -- --tier free`, never
    `npm publish` from `packages/*`.
  - Never remove `"private": true` from the framework packages.
  - Check and report what each archive contains before giving anyone a
    publish command.
- Every version bump includes updating `README.md`, the package READMEs and the
  organization profile, and a GitHub release for that version. See step 9 of
  "Releasing the free packages" in `PACKAGING.md`.
- Use Node 26 for tooling.
- Keep the public pages current: after adding or removing icons, releasing
  packages or moving site pages, run `npm run public:sync`, then
  `npm run public:check` (CI runs it too). Counts in READMEs sit between
  `<!-- fact:… -->` markers; never type them by hand. The **Check public
  pages** workflow also compares the organization profile
  (`fos-icons/.github`, `profile/README.md`), the organization and
  repository descriptions (`DESCRIPTIONS` in `scripts/public-pages.mjs`), a
  GitHub release for every npm version, the site's copies of LICENSE and
  PRO-LICENSE.md, and every fosicons.com link, and
  keeps an issue open until they match. Fix the profile with
  `node scripts/public-pages.mjs --write --profile <path to profile/README.md>`.
