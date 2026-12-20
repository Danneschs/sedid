# src/shared/components/PuzzleButton.tsx

The "Do skládačky" button: opens a command in the puzzle as blocks. Visual only, no CSS module of its own. Text: `cs.toPuzzle` ([../../cs.md](../../cs.md)).

`PuzzleButton({ onClick?, className? })`: a soft small [Button](ui/Button.md) with the `step` chevron after the text, like [TryButton](TryButton.md). `onClick` is the caller's (it calls [useOpenPuzzle](../openPuzzle.md)'s function); the button itself opens nothing.

Used by the guide's [Player](../../guide/components/Player.md) (`onPuzzle`, class `.try`) and the debugger's [Program](../../debugger/components/Program.md) (`onPuzzle`, in the panel header).
