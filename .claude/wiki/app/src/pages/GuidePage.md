# src/pages/GuidePage.tsx

"Průvodce SEDem" section, routes `/guide/*` ([../App.md](../App.md)). Styles: [GuidePage.module.md](GuidePage.module.md). Lessons are still empty (`blocks: []`); all reference topics are filled.

- `export default function GuidePage()`: reads `useParams()['*']`, `parseGuidePath(rest, cs.guide.lessons.length)` ([../guide/paths.md](../guide/paths.md)).
  - `null` → `<Navigate to={routes.lesson(1)} replace />`.
  - Layout: `.page` grid with [GuideMenu](../guide/components/GuideMenu.md) and `<main>` (the only scrolling part, column `max-width: 780px`).
  - Lesson: kicker `cs.guide.lessonOf(n, total)`, `h2` title (through `Inline`), link `cs.guide.next(title)` to the next lesson; after the last lesson it points to the first reference topic (`prepinace`).
  - Topic: `h2` `cs.guide.topics[topic]`, intro paragraph `reference.intro[topic]`, no next link. `prepinace`, `adresy`, `s` (flags + replacement, `h3` headings) and `regex` (BRE/ERE table + classes) render [RefTable](../guide/components/RefTable.md) from `cs.guide.reference`; `prikazy` renders [RefCommands](../guide/components/RefCommands.md): groups from `groups`/`palette` (`shared/sed/commands.ts`), group names `cs.puzzle.groups`, syntax and example from `reference.syntax`/`examples`, anchor ids `cmd-<code>` (`=` → `cmd-eq`, `:` → `cmd-colon`, `{` → `cmd-brace`, `#` → `cmd-hash`; `ANCHOR_NAMES`). It has no source note. On `prikazy`, an effect scrolls to the element named by `location.hash` (`scrollIntoView`) on load and on hash change, since react-router does not. Below the tables: `.source` note with a link to the GNU sed manual (`MANUAL_URL` constant in the page).
