# src/tour/useTour.ts

State of the app tour. Used only by [Grid](../Grid.md), which owns the modals.

`useTour({ openPuzzle, closeModals, onEnd })`:
- `openPuzzle(command)` opens the puzzle with a command as blocks, `closeModals()` closes any modal, `onEnd()` is called when a tour ends or is left.
- Returns:

| Key | Meaning |
|---|---|
| `running: { stops, index, from } \| null` | the running tour: its [stops](stops.md), the current one, the path with its anchor it was started from |
| `offered: boolean` | the first-visit card should show: no saved `sed-id:tour` ([session](../shared/session.md)), the app was not opened with a route query (share, puzzle or tour link), no tour runs |
| `ended: number` | goes up when a tour that used the debugger ends; Grid uses it as the key of the page, so the debugger remounts with the user's saved tabs. A puzzle or guide tour leaves it as it is (the user's run in the debugger stays under the puzzle's tour) |
| `finished: boolean` | the last stop was passed (not skipped): Grid shows [Fireworks](components/Fireworks.md), which call `celebrated()` at their end; a new tour turns it off too |
| `dismiss()` | stops offering and saves that ([saveTourSeen](../shared/session.md)) |
| `start(scope)` | `dismiss()`, first stop, its scene |
| `go(index)` | moves to a stop, changes the scene when it differs; past the last stop ends the tour and sets `finished` |
| `end()` | ends the tour: closes modals, `onEnd`, back to `from` |

- Scenes (`enter`), all navigation with `replace`, so the tour leaves nothing in the history: `puzzle` → `openPuzzle(t.tour.command)` over the current page; the others close the modals first: `lesson` → `/guide/lekce/1`, `reference` → `/guide/prirucka/prikazy`, `debugger` / `run` → `/debugger` with `DebuggerState` `{ command: "" or t.tour.command, files: t.startFiles, tour: true }` ([routes](../routes.md)); every such location remounts the debugger, which saves nothing of it.
- Tour link: while the route query holds one (`linkedTour`), an effect removes the query and starts the tour from a zero timeout (cleared by the effect's cleanup, so StrictMode's double effect starts it once). While a tour runs it waits until that one has left.
- Back, Forward or a typed address during a tour (`popstate`; the tour's own navigation fires none): the tour leaves like `end()`, but stays on the new page. One listener for the whole tour, because the router renders the new page before it.
