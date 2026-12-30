# Design brief: Home and Settings

You are redesigning two areas of **Home**, a desktop app architects use to model a house.
Home is the project library. Settings holds 15 pages of preferences and tools plus 2 developer pages.
The workspace is being redesigned separately with the same tokens; stay inside `tokens.css`.

Read first: `AUDIT.md` (findings H01–H04 and S01–S14), the screenshots in `reference/`, and
`source/` (the real page, group and field definitions). Every field and action there must survive.

## Outcome

Home: find and resume a project in one glance. Settings: find a preference in seconds, understand
what it affects, and never confuse a safe action with a destructive one.

| Measure                                                 | Now      | Target |
| ------------------------------------------------------- | -------- | ------ |
| Settings pages visible in the navigation, 1440×900      | 15 of 17 | all 17 |
| Project cards fully visible, 1440×900 with six projects | 2        | 6      |
| Raw stored values shown to users                        | 6 fields | 0      |

## Keep

- The app navigation row (58px): logo, Home / Design / Settings, office name, avatar.
- Tokens, fonts and the 4–8px radius language in `tokens.css`. Light and Dark both ship.
- Home: real plan previews, New project, Open project, search, current-project marker, project
  actions, Trash with restore.
- Settings groups: Office, Project, Workspace, System, and Developer when enabled. Page ids stay.
- Preferences save as you change them. There is no Save button; confirm quietly next to the field.

## Design these

1. **Home** with one, two and six projects. Compact cards: preview, name, floors, element count,
   last edited, one clear open action, overflow menu. Say each fact once.
2. **Home states**: no projects yet, search with no match, project menu, Trash expanded with one item.
3. **Dialogs**: New project (name, starting model), Open project (choose file, restore checkpoint),
   Move to Trash confirmation. One shared layout with an icon close button and even padding.
4. **Settings frame**: denser navigation, page header, setting rows. Settle one row pattern: label and
   help text on the left, control on the right, status beside it. Drop the footer that repeats the
   navigation.
5. **All 15 pages** using that pattern. Pay most attention to:
   - General: identity and project name first. Developer mode moves to the end of About & updates.
   - Appearance: Light / Dark / System with a real preview of the plan.
   - Assets: an inventory table for 132 entries with search, category, favourites and category icons.
   - Connections: a stepped setup (context, start server, connect a client) plus tool permissions,
     including the "open the desktop app" state shown in the browser.
   - Files & recovery: one primary action per task: save, back up, import, restore.
   - Drawing standards: a sheet preview that reads as a sheet: border, scale, title block.
   - Privacy: destructive actions separated and named by consequence, each with a confirmation.
   - Keyboard shortcuts: a readable table with key caps, and the fixed gestures listed too.
6. **Labels for stored values**: give the exact display text for every option in `source/`.

## Do not

- Invent settings, accounts, cloud sync, teams, billing, avatars or statistics.
- Use gradients, glows, glass blur, emoji, pill-shaped everything, or a card around every row.
- Shrink text below 11px, or place small light-grey text on white.
- Write marketing copy. Explain consequences in one short sentence, or say nothing.

## Accessibility

Text 4.5:1, control edges and icons 3:1, visible focus ring, targets at least 28px, headings in
order, visible button text included in the accessible name, colour never the only cue, reduced
motion respected. Disabled controls must still be readable.

## Deliver

`index.html`, `styles.css`, `app.js` and `DESIGN.md` in the project root. Plain HTML, CSS and
JavaScript with no build step and no network requests.

The URL must select every state so each can be captured:
`?screen=home&projects=0|1|2|6&state=none|search-empty|menu|trash|new|open|delete&theme=light|dark`
`?screen=settings&tab=<page id from source>&dev=0|1&theme=light|dark`

Working interactions: navigation, search, menus, dialogs, theme, settings controls. `DESIGN.md`
records the layout grid, sizes, component states, the exact spacing and type values, wording
changes (old → new), the option label table, and what changes at 1024px.

Before finishing, open the pages at 1440×900 and 1024×700 in both themes, measure the table above,
and record the measured numbers in `DESIGN.md`. Fix anything that misses.
