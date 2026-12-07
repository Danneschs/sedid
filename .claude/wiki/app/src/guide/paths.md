# src/guide/paths.ts

Parsing of the guide path. Tested by [tests/paths.test.ts](../../../tests/paths.test.md).

- `REF_TOPICS: RefTopic[]` — display order: `prepinace`, `adresy`, `prikazy`, `s`, `regex`.
- `parseGuidePath(rest, lessons): GuideLocation | null` — `rest` is the part after `/guide/`. `lekce/N` (N integer 1..`lessons`, no leading zero) → `{ lesson: N }`; `prirucka/<topic>` with a known topic → `{ topic }`; anything else (empty, extra segments, out of range, unknown) → `null`.

Used by [../pages/GuidePage.md](../pages/GuidePage.md) and [components/GuideMenu.md](components/GuideMenu.md).
