# src/debugger/logic/describe.ts

Turns trace data into UI text. The only place where sentences are built from events. Texts from [../../cs.md](../../cs.md), command explanations via [../../shared/sed/commands.md](../../shared/sed/commands.md).

## `heroSentence(snap: Snapshot): { code?: string; text: string }`
`changed = cs.hero.changed(snap.patternChanged, snap.holdChanged)` (leading-space suffix or `''`).

| `event.kind` | Result |
|---|---|
| `read` | `{ text: cs.hero.read(line) }` → "Načten řádek N do pattern space." |
| `command`, skipped | `{ code: event.code, text: cs.hero.skipped }` |
| `command` | `{ code: event.code, text: commandExplain(command) + changed }` |
| `endCycle` | `{ text: cs.hero.endCycle + changed }` |

Hero renders `code` in a yellow chip followed by `": "` ([../components/Hero.md](../components/Hero.md)).

## `timelineStep({ n, event, tags }: TraceStep): Step`
Maps to a [Timeline](../components/Timeline.md) row:
- `read` → `label: cs.steps.read(line)` ("Načten řádek N").
- `command` → `label: event.code`, `mono: true`.
- `endCycle` → `label: cs.steps.endCycle`.
`n` and `tags` pass through.

Users: [../zones/DebuggerZone.md](../zones/DebuggerZone.md) (`heroSentence`), [../zones/StepsZone.md](../zones/StepsZone.md) (`timelineStep`).
