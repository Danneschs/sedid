# src/debugger/components/ControlBar.tsx

Second bar of the debugger page, under the navbar. Visual only: every action is an optional `onX` callback. Styles: [ControlBar.module.md](ControlBar.module.md). Texts: `cs.toolbar` (alias `tb` in the code), `cs.hero.progress`, `cs.hero.stepOf`, `cs.hero.cycleOf` ([../../cs.md](../../cs.md)), read with `useTexts()`.

`ControlBar({ position, playing, speed, busy?, onRun?, onRestart?, onStepBack?, onStep?, onSkipCycle?, onToBreakpoint?, onTogglePlay?, onSpeed?, onJump? })`:
- `position: { step, total, cycles: number[] } | null`: `cycles` = how many steps each cycle has, in order (sums to `total`); `null` = nothing has run yet.
- `busy` (default `false`): a run is in progress.
- `<div role="toolbar" aria-label="Krokování">`, left to right:
  1. **Spustit**: primary [Button](../../shared/components/ui/Button.md) with the `play` icon, `cs.toolbar.run` and shortcut `runKey` (Ctrl+Enter; title "Spustit (Ctrl+Enter)"); `onRun`. While `busy`: `disabled`, `aria-busy`, and the label is `cs.toolbar.running` "Sed běží…" instead of "Spustit".
  2. Separator (`aria-hidden`).
  3. [IconButton](../../shared/components/ui/IconButton.md)s (ghost), `title` with the shortcut where `cs.toolbar` has one:

     | Icon | Label | Shortcut | Callback |
     |---|---|---|---|
     | `restart` | Od začátku | — | `onRestart` |
     | `stepBack` | Krok zpět | Shift+F10 | `onStepBack` |
     | `step` | Krok | F10 | `onStep` |
     | `skipCycle` | Přeskoč cyklus | — | `onSkipCycle` |
     | `toBreakpoint` | Běž na breakpoint | F5 | `onToBreakpoint` |

  4. Separator.
  5. `play`/`pause` IconButton labelled Přehrát / Pozastavit by `playing`; `onTogglePlay`.
  6. `<input type="range" aria-label="Rychlost přehrávání">`, `min`/`max` from the module constant `SPEED = { min: 1, max: 20 }` (steps per second), value `speed`; `aria-valuetext` and `title` (hover tooltip) are `cs.toolbar.speedValue(speed)`, e.g. "3 kroky za sekundu"; inline `--fill` = `(speed - SPEED.min) / (SPEED.max - SPEED.min)` for the filled part of the track; `onSpeed(number)`. Disabled without a run.
  7. Narrow track (200px): `<input type="range" aria-label="Postup krokováním">` over the module constant `SCALE` (`min` 0, `max` 1000, `step="any"`), value = the current step's track position, `aria-valuetext` "Krok N z M, cyklus K z C"; `title` = `cs.toolbar.cyclesHint` ("Každý úsek je jeden cyklus: …") only while the track is cut into pieces (2 to `MAX_MARKS` cycles). A click or drag → `onJump` of the step nearest to the value; keys move by steps instead of scale units (default prevented): →/↑ +1, ←/↓ −1, PageUp +10, PageDown −10, Home first, End last step, clamped. Under it (`aria-hidden`) the track is drawn as one piece per cycle:
     - private `layout(position)` gives every step's track position (`at`, 0…`SCALE`) and the pieces: steps of one cycle evenly spaced, between cycles a gap of `GAP` = 12 units (about 2px; all gaps together at most 30 % of `SCALE`; with only one-step cycles the gaps share the whole track); each piece (`left`/`right` percent) runs from its cycle's first step to its last, so on those steps the thumb sits exactly on the piece's end; a one-step cycle is a dot (filled once the thumb reaches it);
     - each piece is filled (`--fill`) up to the thumb; the piece with the thumb is taller (`now`);
     - more than `MAX_MARKS` (30) cycles, or none: one piece without marks (`shortcut:` comment in the code); without a `position`, or with fewer than 2 steps, one empty piece.
  8. "Krok N z M · cyklus K z C" (`cs.hero.stepOf` + `cs.hero.cycleOf`; the cycle part only when `cycles` is not empty), only with a `position`.
- Disabled:
  - with `position === null`: everything except Spustit;
  - while `busy`: Spustit;
  - at step 1: Od začátku and Krok zpět;
  - at the last step: Krok, Přeskoč cyklus and Běž na breakpoint.
- Both ranges are controlled: without `onSpeed`/`onJump` they do not change.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).

Tour marks ([tour/stops](../../tour/stops.md)): `data-tour="controls"` on the toolbar, `data-tour="timeline"` on the step slider with its text (`.progress`).
