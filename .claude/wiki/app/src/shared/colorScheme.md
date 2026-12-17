# src/shared/colorScheme.ts

Dark or light colors of the whole app. [theme.css](../theme.md) switches its color tokens on `<html data-theme="light">`; without the attribute the page is dark (the default).

- `type ColorScheme = "dark" | "light"`.
- `KEY` (private) = `"sed-id:theme"`: localStorage key of the saved choice. [index.html](../../index.md) reads the same key in an inline script before the first paint (a saved `"light"` sets `data-theme="light"`), so a light page does not flash dark.
- `currentScheme(): ColorScheme` — `"light"` when `document.documentElement.dataset.theme === "light"`, else `"dark"`.
- `setScheme(scheme)` — sets `document.documentElement.dataset.theme = scheme` and saves it under `KEY`; a refused storage is ignored (the choice lasts until reload).

Used by [Grid](../Grid.md) (the navbar switch). The puzzle's Blockly theme reads the tokens when its workspace is created ([SedBlocks](../puzzle/SedBlocks.md)).
