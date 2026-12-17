# src/guide/components/RefCommands.tsx

Command reference of the guide (Příručka, topic `prikazy`). Visual only. Styles: [RefCommands.module.md](RefCommands.module.md). Texts: [../../cs.md](../../cs.md) (`cs.guide.reference.syntax`, `examples`).

- `RefCommands({ groups })`: `groups: { name, commands: { id, syntax, name, explain, example?: RefExample }[] }[]` (`RefExample` in [../types.md](../types.md)). One `<section>` per group (heading `name`), one row per command with `id` as DOM id (link anchor).
- Row: syntax (`<code>`), `<b>name:</b>` + explanation through [Inline](Inline.md), and, when `example` is set, `command`, the input, `→`, the output (`<span class="out">`). In the input and output the last newline is dropped and the others are shown as `⏎` (`visible`).
- Called by [GuidePage](../../pages/GuidePage.md), which builds the groups from `groups`/`palette` and sets the ids.
