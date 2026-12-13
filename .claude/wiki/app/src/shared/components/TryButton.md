# src/shared/components/TryButton.tsx

The "Vyzkoušet v debuggeru" button. Visual only, no CSS module of its own. Text: `cs.tryInDebugger` ([../../cs.md](../../cs.md)).

`TryButton({ onClick?, className? })`: a soft small [Button](ui/Button.md) with the `step` chevron after the text. `className` is passed on (the caller places it); `onClick` is the caller's, the button itself opens nothing.

Used by the guide's [Player](../../guide/components/Player.md) (`onTry`). Meant also for the puzzle ([PuzzleModal](../../pages/PuzzleModal.md)), which does not use it yet.
