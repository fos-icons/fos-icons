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
- Use Node 26 for tooling.
