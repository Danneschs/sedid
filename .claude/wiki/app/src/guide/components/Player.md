# src/guide/components/Player.tsx

Player of one lesson example: shows a frame of a real sed run and flies copies of the moved text between columns. Visual only: the frame index, playback and data come from props ([../useExample.md](../useExample.md) via `ExamplePlayer` in [../../pages/GuidePage.md](../../pages/GuidePage.md)); its only own state is refs for the flights. Styles: [Player.module.md](Player.module.md). Data: [../frames.md](../frames.md). Texts: `cs.guide.player` (alias `tp` in the code; `t.` below), `cs.state`, `cs.hero.cycleOf` ([../../cs.md](../../cs.md)), read with `useTexts()` in `Player` and `Space`.

## Constants
- `FLY_MS = 500`: duration of one flight, in ms.

## `Player(props)`

| Prop | Meaning |
|---|---|
| `command: string` | the command line, e.g. `sed 's/kočka/pes/' vstup.txt` |
| `input: string[]` | lines of the example file |
| `data: PlayerData \| null` | `null` while sed runs or when it failed: frame 0 is drawn from `command` and `input`, buttons are disabled |
| `failed: boolean` | show `cs.guide.player.failed` instead of the buttons and dots |
| `frame: number` | index into `data.frames` |
| `playing: boolean` | play button shows pause |
| `onFirst`, `onPrev`, `onToggle`, `onNext`, `onTry`, `onPuzzle` | optional callbacks of the buttons (`onPuzzle`: open the example in the puzzle as blocks) |

Layout (top to bottom), `f = data.frames[frame]`, `step = f.step`. Head, columns and caption sit in `.stage`, the controls below it.

- **Idle** (`!failed && frame === 0 && !playing`, so before the first play and again after a return to frame 0): a `<button aria-label={t.play}>` (Přehrát) covers the whole stage with a frosted glass veil and a play icon (34px, filled, accent color) in a glass disc in the middle; a click anywhere on it calls `onToggle`. Disabled while there is no data. The button is rendered whenever `!failed`: when not idle it gets `.gone` and is disabled, so the veil fades out and the icon grows away on start (and fades back in on a return to frame 0). The controls below stay usable (e.g. `step` moves to frame 1 without playing).

- **Head:** label `t.command` (Příkaz) + the command line in a dark chip; `cs.hero.cycleOf(step.cycle, data.cycles)` on the right (not on frame 0). With data: label `t.program` (Skript) + one chip per `data.program` entry (`<ol>`); the chip at `step.command` is `on`, or `skipped` (dimmed) when the step's address did not match.
- **Columns** Vstup → Pattern space (+ Hold space when `data.showHold`) → Výstup, arrows `→` between (`aria-hidden`):
  - input: one `<li>` per line; line `step.line` is `now`, earlier lines `done`;
  - pattern space: `f.pattern` segments — `removed` in `<del>`, `added` in `<ins>`, `same` plain (replacing steps such as `read`, `n`, `g`, `x` come from `frames` as one `same` segment); a newline shows as `↵` before the real break ([NewlineText](../../shared/components/ui/NewlineText.md)); no segments → `cs.state.empty`; box `changed` when `step.patternChanged`;
  - hold space: `step.hold` plain, same rendering, `changed` when `step.holdChanged`;
  - output: `f.output` split into lines (final newline dropped), one `<li>` each.
- **Caption** (`aria-live="polite"`): frame 0 → `t.start`; `endCycle` → `t.endPrinted` when `f.added` is non-empty, else `t.endSilent`; otherwise [StepExplain](../../shared/components/StepExplain.md) with the step's event and changed flags.
- **Controls:** [IconButton](../../shared/components/ui/IconButton.md)s `restart` (`t.first`), `stepBack` (`t.prev`), `play`/`pause` (`t.play`/`t.pause`, variant `primary`), `step` (`t.next`), the others variant `filled`; all disabled only while there is no data (on the first and last frame they stay enabled and do nothing, so keyboard focus is not lost; the hook clamps the frame). Dots (`aria-hidden`), one per frame, `on` up to the current one. When `failed`: the text `t.failed` replaces buttons and dots. Always on the right: [PuzzleButton](../../shared/components/PuzzleButton.md) (class `.try`, pushed right) → `onPuzzle`, then [TryButton](../../shared/components/TryButton.md) → `onTry`.

## Flights (`useLayoutEffect` on `[data, frame]`)
Only when `frame` is exactly one more than the frame shown before (a step back, a jump to the start or new data do not fly) and `prefers-reduced-motion: reduce` does not match:

| Step | From → to | Text |
|---|---|---|
| `read` | input line `step.line` → pattern space text | `step.pattern` |
| `f.from === "pattern"` | pattern space → the new output lines | `f.added` without the final newline |
| `f.from === "command"` | program chip `step.command` → the new output lines | same |
| `h`, `H` (run) | pattern → hold | `step.pattern` |
| `g`, `G` (run) | hold → pattern | `step.hold` |
| `x` (run) | both of the above | new hold / new pattern |

- The new output lines are the last *n* `<li>`s, *n* = number of lines in the printed text; several lines printed by one step land and appear together.
- Private `fly(from, to: Element[], text, reveal)`: appends a `div.flight` with `text` to `document.body` at `from`'s viewport position (`position: fixed`), moves it with `element.animate` (translate to the first target's position, `FLY_MS`, ease) and removes it on `onfinish`. With `reveal` (read and output flights) every target fades in as the copy lands. Returns a stop function: cancels the animations and removes the copy.
- **Two-phase change:** in the same effect (so only on a +1 step without reduced motion) every `<ins>` of the pattern space fades in over 200 ms after a `FLY_MS` delay (`fill: "backwards"`), while `<del>` shows at once: removed text first, then added. On a jump, a step back or with reduced motion both show at once.
- The effect cleanup calls every stop and cancels the `<ins>` fades, so a newer frame or unmount removes copies still in the air. Flights with an empty text or a missing element are skipped.

Private helpers: `plain(text)` (one `same` segment, none when empty; for the hold space), `one(el)` (one-item target list), `Space` (label + box).

Tour mark ([tour/stops](../../tour/stops.md)): `data-tour="example"` on the `.player` div.
