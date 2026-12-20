# src/puzzle/BlocklyWorkspace.tsx

React host for a Blockly workspace with a divider that resizes the block box (flyout). Fills its parent. Styles: [BlocklyWorkspace.module.md](BlocklyWorkspace.module.md).

## Constants (private)
- `MIN_PALETTE = 120`, `MIN_CANVAS = 200` — narrowest block box and narrowest canvas beside it (px); the divider is clamped to `[MIN_PALETTE, host width − MIN_CANVAS]` (at least `MIN_PALETTE`).
- `KEY_STEP = 16` — px moved per arrow key on the divider.

## `BlocklyWorkspace({ lang, onChange?, resizeLabel, load? })`
- `lang: Lang` ([../shared/lang.md](../shared/lang.md)) — language of the block texts and Blockly's menus.
- `onChange?: (script: string) => void` — called with `sedBlocks.script(workspace)` ([SedBlocks.md](SedBlocks.md)) after every non-UI Blockly event (create, delete, move, field change); not called on mount (initial script is `""` in the parent).
- `resizeLabel: string` — `aria-label` of the divider.
- `load?: WorkspaceState | null` ([fromScript.md](fromScript.md)) — blocks that replace the canvas whenever a new state object comes; `null` keeps the canvas. An effect on `load` (declared after the injecting effect, so on the first render the workspace already exists) calls `Blockly.serialization.workspaces.load(load, workspace)`, which clears the canvas first; the change events then report the new script through `onChange`.
- Mount effect (runs on mount and when `lang` changes): `sedBlocks.setLanguage(lang)`, then `Blockly.inject(div, options)`, adds the change listener, stores the workspace in a ref and the block box width (`sedBlocks.paletteWidth`) in state `paletteWidth`, and starts a `ResizeObserver` on the host div that calls `Blockly.svgResize(workspace)` on every size change. Blockly itself resizes only on window resize, and inject runs before the parent [Sheet](../shared/components/ui/Sheet.md) opens its `<dialog>` (child effects run first), so without the observer the SVG stays at the default 300×150 until the window is resized (in dev, StrictMode's second mount hid this). Cleanup disconnects the observer, clears the ref and calls `workspace.dispose()` (also handles React StrictMode double mount). A new `lang` therefore builds a new, empty workspace; in practice the language cannot change while the puzzle is open (the navbar switch is under the modal).
- Inject options: `toolbox: sedBlocks.toolbox`, `plugins: sedBlocks.plugins` (block box with a fixed zoom and settable width), `grid: sedBlocks.grid()`, `theme: sedBlocks.theme()`, `renderer: 'thrasos'`, `trashcan: true`, `sounds: false`, `move` {`scrollbars: true`, `drag: true`, `wheel: false`}, `zoom` {`controls: true`, `wheel: true`, `startScale: BLOCK_SCALE` (1.1)}.
- Result: the canvas moves by dragging with the left mouse button; the mouse wheel and the +/− buttons zoom only the canvas; the block box keeps its zoom. Scrollbars must be on, because Blockly allows dragging the canvas only with scrollbars (`parseMoveOptions`: `drag` is `false` without them); they are hidden by CSS. Wheel move is off, because with it on Blockly zooms only with Ctrl.
- Divider: rendered once `paletteWidth > 0`, at `left: paletteWidth` over the host. `role="separator"`, `aria-orientation="vertical"`, `aria-valuenow` = width, `tabIndex 0`. Pointer down captures the pointer; pointer move (while captured) resizes to the pointer x relative to the host; ←/→ change the width by `KEY_STEP`. Resizing clamps, rounds, calls `sedBlocks.setPaletteWidth` and updates `paletteWidth`. The width is not stored anywhere (a new modal starts with Blockly's width).
- The latest `onChange` is kept in a ref, so a new callback does not re-inject.
- Blockly's widget/dropdown/tooltip divs are placed in the workspace's injection div (Blockly default), so text editing works inside the modal `<dialog>`.

Used by [../pages/PuzzleModal.md](../pages/PuzzleModal.md).
