# src/debugger/components/ControlBar.tsx

Second bar of the debugger page, under the navbar. Visual only: every action is an optional `onX` callback. Styles: [ControlBar.module.md](ControlBar.module.md). Texts: `cs.toolbar`, `cs.speeds`, `cs.hero.progress`, `cs.hero.stepOf` ([../../cs.md](../../cs.md)).

`ControlBar({ position, playing, speed, onRun?, onRestart?, onStepBack?, onStep?, onSkipCycle?, onToBreakpoint?, onTogglePlay?, onSpeed?, onJump? })`:
- `position: { step, total } | null`: `null` = nothing has run yet.
- `<div role="toolbar" aria-label="Krokování">`, left to right:
  1. **Spustit** (private markup, not `IconButton`): `play` icon, `cs.toolbar.run`, smaller `runKey` (Ctrl+Enter); `title` "Spustit (Ctrl+Enter)"; `onRun`.
  2. Separator (`aria-hidden`).
  3. [IconButton](../../shared/components/Controls.md)s (ghost), `title` with the shortcut where `cs.toolbar` has one:

     | Icon | Label | Shortcut | Callback |
     |---|---|---|---|
     | `restart` | Od začátku | — | `onRestart` |
     | `stepBack` | Krok zpět | Shift+F10 | `onStepBack` |
     | `step` | Krok | F10 | `onStep` |
     | `skipCycle` | Přeskoč cyklus | — | `onSkipCycle` |
     | `toBreakpoint` | Běž na breakpoint | F5 | `onToBreakpoint` |

  4. Separator.
  5. `play`/`pause` IconButton labelled Přehrát / Pozastavit by `playing`; `onTogglePlay`.
  6. `<select aria-label="Rychlost přehrávání">` with `cs.speeds` (Pomalu, Středně, Rychle), value `speed`; `onSpeed(speed)`.
  7. `<input type="range" aria-label="Postup krokováním">`, min 1, max `total`, value `step`; `onJump(step)`.
  8. "Krok N z M" (`cs.hero.stepOf`), only with a `position`.
- Disabled:
  - with `position === null`: everything except Spustit;
  - at step 1: Od začátku and Krok zpět;
  - at the last step: Krok, Přeskoč cyklus and Běž na breakpoint.
- Select and range are controlled: without `onSpeed`/`onJump` they do not change.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
