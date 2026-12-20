# src/shared/colorScheme.ts

Dark or light colors of the whole app. [theme.css](../theme.md) switches its color tokens on `<html data-theme="light">`; without it (or with `"dark"`) the page is dark.

- `type ColorScheme = "dark" | "light"`.
- `currentScheme(): ColorScheme` — `"light"` when `document.documentElement.dataset.theme === "light"`, else `"dark"`. The attribute is set before the first paint by the inline script in [index.html](../../index.md): the saved choice, else the system's (`prefers-color-scheme`).
- `setScheme(scheme)` — sets `document.documentElement.dataset.theme = scheme` and saves it with `saveScheme` ([session](session.md), key `sed-id:theme`; a refused storage is ignored, the choice then lasts until reload).

Used by [Grid](../Grid.md) (the navbar switch). The puzzle's Blockly theme reads the tokens when its workspace is created ([SedBlocks](../puzzle/SedBlocks.md)).
