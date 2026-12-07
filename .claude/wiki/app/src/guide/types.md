# src/guide/types.ts

Types of the guide data (texts live in `cs.guide`, see [../cs.md](../cs.md)).

- `RefTopic` = `'prepinace' | 'adresy' | 'prikazy' | 's' | 'regex'` — reference topics.
- `Example` = `{ command, input }` — a sed command line over one file `vstup.txt` with the given text.
- `Block` = `string` (paragraph, inline-formatted) `| { example: Example } | { remember: string }` ("Co si zapamatovat" box).
- `Lesson` = `{ title, blocks: Block[] }`.
- `RefRow` = `[syntax, explain]` — a reference row (syntax shown as code, explanation inline-formatted).
- `GuideLocation` = `{ lesson: number }` (1-based) `| { topic: RefTopic }`.

Used by [paths.md](paths.md), [components/GuideMenu.md](components/GuideMenu.md), [../routes.md](../routes.md), [../pages/GuidePage.md](../pages/GuidePage.md), [../cs.md](../cs.md).
