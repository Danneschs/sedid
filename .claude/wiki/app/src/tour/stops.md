# src/tour/stops.ts

Data of the app tour: the stops in order, the scene each needs and the element it points at. No React. Used by [useTour](useTour.md), [Tour](components/Tour.md), [TourModal](../pages/TourModal.md), [DebuggerPage](../pages/DebuggerPage.md) (`TOUR_STEP`) and the type of `tour` in [cs](../cs.md).

- `type TourPart = "debugger" | "puzzle" | "guide"` — a part of the app with its own tour; `TOUR_PARTS` = the three in this order; `type TourScope = "all" | TourPart`.
- `TOUR_SCOPES: TourScope[]` = `all, debugger, puzzle, guide` (order of the choice modal).
- `linkedTour(search: string): TourScope | null` — the tour a route query starts: `?tour` and an unknown value → `"all"`, `?tour=puzzle` → `"puzzle"`…; `null` without the `tour` parameter (share and puzzle links, no query).
- `type Scene = "debugger" | "run" | "puzzle" | "lesson" | "reference"` — what must be on the screen: the debugger before / after the example ran, the puzzle, lesson 1, the command reference.
- `type Stop = { id: StopId; scene: Scene; target: string | null; part?: TourPart }` — `target` is a CSS selector (its first match): `[data-tour="<id>"]` unless listed otherwise below; `null` = the intro of a part, a card in the middle of the window. `part` is set only in the tour of the whole app. Texts: `tour.stops[id]` in cs/en.
- `stopsOf(scope: TourScope): Stop[]`:

| Part | Stops (scene) |
|---|---|
| `all` | `sections` (debugger), then the three parts below in this order, each opened by its intro (`debuggerIntro`, `puzzleIntro`, `guideIntro`, in the scene of its first stop) and with `part` on all its stops, then `tools` (reference) — 19 stops |
| `debugger` | `terminal`, `files` (debugger), `controls`, `timeline`, `step`, `program`, `steps` (run) |
| `puzzle` | `blocks` → `.blocklyFlyout`, `canvas` → `.blocklySvg .blocklyBlockCanvas` (the blocks on the canvas), `import`, `result` (puzzle) |
| `guide` | `lessons`, `example` (lesson), `reference` → `#cmd-s` (reference; the anchor of the command `s`) |

- `TOUR_STEP = 4` — the step the debugger shows in the tour, from 1: the substitution of `tour.command`, where the pattern space has just changed and the hold space has a text (checked by [tour.test](../../tests/tour.test.md) in both languages).

`data-tour` marks: [Grid](../Grid.md) (`sections`, `tools`), [Terminal](../debugger/components/Terminal.md), [FileTabs](../debugger/components/FileTabs.md), [ControlBar](../debugger/components/ControlBar.md) (`controls`, `timeline` = the step slider with its text), [StepCard](../debugger/components/StepCard.md), [Program](../debugger/components/Program.md), [Steps](../debugger/components/Steps.md) (through [Panel](../shared/components/ui/Panel.md)), [PuzzleModal](../pages/PuzzleModal.md) (`import` button, `result`), [GuideMenu](../guide/components/GuideMenu.md) (`lessons`), [Player](../guide/components/Player.md) (`example`).
