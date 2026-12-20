# src/shared/colorScheme.ts

Dark or light colors of the whole app. [theme.css](../theme.md) switches its color tokens on `<html data-theme="light">`; without it (or with `"dark"`) the page is dark.

- `type ColorScheme = "dark" | "light"`.
- `currentScheme(): ColorScheme` — `"light"` when `document.documentElement.dataset.theme === "light"`, else `"dark"`. The attribute is set before the first paint by the inline script in [index.html](../../index.md): the saved choice, else the system's (`prefers-color-scheme`).
- `setScheme(scheme, from?: { x, y }, update?: () => void)` — saves the scheme with `saveScheme` ([session](session.md), key `sed-id:theme`; a refused storage is ignored, the choice then lasts until reload), then sets `document.documentElement.dataset.theme = scheme` and calls `update`.
  - With `from` (a point in the window), when the browser has `document.startViewTransition` and the user does not prefer reduced motion: the change runs inside a view transition, and on `ready` the root's `::view-transition-new(root)` is animated with `clip-path` from `circle(0 at from)` to a circle reaching the farthest window corner, `SPREAD_MS` = 600 ms, ease-in-out: the new colors spread from the point. A rejected `ready` (transition skipped) is ignored; the colors are switched anyway.
  - Otherwise the switch is instant.

Used by [Grid](../Grid.md) (the navbar switch). The puzzle's Blockly theme reads the tokens when its workspace is created ([SedBlocks](../puzzle/SedBlocks.md)).
