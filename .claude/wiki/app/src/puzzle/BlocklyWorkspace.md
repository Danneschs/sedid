# src/puzzle/BlocklyWorkspace.tsx

React host for a Blockly workspace. Fills its parent. Styles: [BlocklyWorkspace.module.md](BlocklyWorkspace.module.md).

## `BlocklyWorkspace({ onChange? })`
- `onChange?: (script: string) => void` — called with `generateScript(workspace)` ([generator.md](generator.md)) after every non-UI Blockly event (create, delete, move, field change); not called on mount (initial script is `""` in the parent).
- Mount effect (runs once): `Blockly.inject(div, options)`, adds the change listener; cleanup `workspace.dispose()` (also handles React StrictMode double mount).
- Inject options: `toolbox` and `theme: sedidTheme()` from [blocks.md](blocks.md), `renderer: 'thrasos'`, `trashcan: true`, `sounds: false`, `move` {scrollbars, drag, wheel}, `zoom` {controls, `startScale: 1.1`}.
- The latest `onChange` is kept in a ref, so a new callback does not re-inject.
- Blockly's widget/dropdown/tooltip divs are placed in the workspace's injection div (Blockly default), so text editing works inside the modal `<dialog>`.

Used by [../pages/PuzzleModal.md](../pages/PuzzleModal.md).
