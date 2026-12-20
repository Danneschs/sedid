# src/shared/openPuzzle.ts

Lets a page open the puzzle with a sed command turned into blocks. The puzzle is a modal of [Grid](../Grid.md), which provides the function.

- `OpenPuzzleContext = createContext<(command: string) => void>(() => {})` — the default does nothing (outside `Grid`). Provided by [Grid](../Grid.md) around the `<Outlet />` (its `openPuzzle`).
- `useOpenPuzzle()` — `useContext(OpenPuzzleContext)`: the function that opens the puzzle with a command.

Used by [GuidePage](../pages/GuidePage.md) (an example's command) and [DebuggerPage](../pages/DebuggerPage.md) (the command of the run).
