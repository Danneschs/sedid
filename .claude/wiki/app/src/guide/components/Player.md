# src/guide/components/Player.tsx

Player of one lesson example: shows a frame of a real sed run and flies copies of the moved text between columns. Visual only: the frame index, playback and data come from props ([../useExample.md](../useExample.md) via `ExamplePlayer` in [../../pages/GuidePage.md](../../pages/GuidePage.md)); its only own state is refs for the flights. Styles: [Player.module.md](Player.module.md). Data: [../frames.md](../frames.md). Texts: `cs.guide.player`, `cs.state`, `cs.hero.cycleOf` ([../../cs.md](../../cs.md)).

## Constants
- `FLY_MS = 500`: duration of one flight, in ms.

## `Player(props)`

| Prop | Meaning |
|---|---|
| `command: string` | the command line, e.g. `sed 's/kočka/pes/' vstup.txt` |
| `input: string[]` | lines of `vstup.txt` |
| `data: PlayerData \| null` | `null` while sed runs or when it failed: frame 0 is drawn from `command` and `input`, buttons are disabled |
| `failed: boolean` | show `cs.guide.player.failed` instead of the buttons and dots |
| `frame: number` | index into `data.frames` |
| `playing: boolean` | play button shows pause |
| `ref?: Ref<HTMLDivElement>` | the root element (the page passes `observe` for autoplay) |
| `onFirst`, `onPrev`, `onToggle`, `onNext`, `onTry` | optional callbacks of the buttons |

Layout (top to bottom), `f = data.frames[frame]`, `step = f.step`:

- **Head:** label `t.command` (Příkaz) + the command line in a dark chip; `cs.hero.cycleOf(step.cycle, data.cycles)` on the right (not on frame 0). With data: label `t.program` (Skript) + one chip per `data.program` entry (`<ol>`); the chip at `step.command` is `on`, or `skipped` (dimmed) when the step's address did not match.
- **Columns** Vstup → Pattern space (+ Hold space when `data.showHold`) → Výstup, arrows `→` between (`aria-hidden`):
  - input: one `<li>` per line; line `step.line` is `now`, earlier lines `done`;
  - pattern space: `f.pattern` segments — `removed` in `<del>`, `added` in `<ins>`, `same` plain; on a `read` step the new line is shown plain instead (a diff against the previous cycle's text would suggest an edit that never happened); a newline shows as `↵` (`aria-hidden`) before the real break; no segments → `cs.state.empty`; box `changed` when `step.patternChanged`;
  - hold space: `step.hold` plain, same rendering, `changed` when `step.holdChanged`;
  - output: `f.output` split into lines (final newline dropped), one `<li>` each.
- **Caption** (`aria-live="polite"`): frame 0 → `t.start`; `endCycle` → `t.endPrinted` when `f.added` is non-empty, else `t.endSilent`; otherwise [StepExplain](../../shared/components/StepExplain.md) with the step's event and changed flags.
- **Controls:** [IconButton](../../shared/components/ui/IconButton.md)s `restart` (`t.first`), `stepBack` (`t.prev`), `play`/`pause` (`t.play`/`t.pause`), `step` (`t.next`); all disabled without data, first/prev also on frame 0, next on the last frame. Dots (`aria-hidden`), one per frame, `on` up to the current one. When `failed`: the text `t.failed` replaces buttons and dots. Always on the right: button `t.try` with a chevron icon → `onTry`.

## Flights (`useLayoutEffect` on `[data, frame]`)
Only when `frame` is exactly one more than the frame shown before (a step back, a jump to the start or new data do not fly) and `prefers-reduced-motion: reduce` does not match:

| Step | From → to | Text |
|---|---|---|
| `read` | input line `step.line` → pattern space text | `step.pattern` |
| `f.from === "pattern"` | pattern space → last output line | `f.added` without the final newline |
| `f.from === "command"` | program chip `step.command` → last output line | same |
| `h`, `H` (run) | pattern → hold | `step.pattern` |
| `g`, `G` (run) | hold → pattern | `step.hold` |
| `x` (run) | both of the above | new hold / new pattern |

- Private `fly(from, to, text, reveal)`: appends a `div.flight` with `text` to `document.body` at `from`'s viewport position (`position: fixed`), moves it with `element.animate` (translate to `to`'s position, `FLY_MS`, ease) and removes it on `onfinish`. With `reveal` (read and output flights) the target fades in as the copy lands. Returns a stop function: cancels both animations and removes the copy.
- The effect cleanup calls every stop, so a newer frame or unmount removes copies still in the air. Flights with an empty text or a missing element are skipped.

Private helpers: `plain(text)` (one `same` segment, none when empty), `Space` (label + box), `breaks(text)` (`↵` + line break per newline).
