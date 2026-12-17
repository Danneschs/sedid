# app/src/guide/frames.ts

Pure logic of the guide's lesson player: turns a [Recording](../shared/sed/recording.md) into frames. No UI, no side effects.

## Constants
- `DIFF_LIMIT = 100_000`: product of the two text lengths above which `diffText` stops comparing.
- `MAX_STEPS = 40`: the most steps a lesson example may have (the player shows one dot per frame).

## Types
- `Segment = { kind: "same" | "removed" | "added"; text }`.
- `OutputFrom = "pattern" | "command"`: where printed text comes from (pattern space vs. command chip).
- `Frame = { step: StepState | null; output; added; from: OutputFrom | null; pattern: Segment[] }`: `step` null is frame 0; `output` is everything printed up to this frame; `added` what this frame printed; `from` null when `added` is `""`; `pattern` the pattern space diffed against the previous frame, except on a replacing step (see `frames`).
- `PlayerData = { program: string[]; cycles: number; showHold: boolean; frames: Frame[] }`.

## Functions
- `diffText(a, b): Segment[]`: LCS table over `Array.from(a)` / `Array.from(b)` (code points, emoji stay whole), backward-preferring walk; neighbouring pieces of the same kind merged; removed before added in each change. `("", "")` gives `[]`. Over `DIFF_LIMIT` returns one removed + one added segment (`// shortcut:` comment).
- `frames(recording): PlayerData`: frame 0 (`step null`, empty output and pattern) plus one frame per step. `output` = `recording.output.slice(0, step.output)`, `added` = the part new since the previous frame, `pattern` = `diffText(previous pattern, step.pattern)` (frame 0 counts as empty pattern), except for a `read` step and an executed (not skipped) `n`, `g` or `x` (`REPLACING_COMMANDS`): those replace the pattern space rather than edit it, so a character diff would show edits sed never made; their `pattern` is the new text as one `same` segment, `[]` when it is empty. `from` is `"pattern"` for the `endCycle` event and commands `p P n N q` (`PATTERN_COMMANDS`; both lists are typed `Command[]`), `"command"` for anything else, `null` when nothing was printed. `cycles` = number of cycles, `showHold` = some step has `holdChanged`.

Tested by [frames.test](../../tests/frames.test.md).
