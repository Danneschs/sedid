# src/puzzle/BlocklyWorkspace.module.css

Styles for [BlocklyWorkspace.md](BlocklyWorkspace.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.root` | `position: relative`, 100% × 100% (holds the workspace and the divider) |
| `.workspace` | 100% × 100%, `overflow: hidden`, `--r-panel` radius |
| `.workspace :global(.blocklyText.blocklyFieldText.sedCode)` | command code label on blocks (class `sedCode`, [SedBlocks.md](SedBlocks.md)): `--font-mono`, weight 700. Three classes so it outweighs Blockly's theme rule `.<renderer> .<theme> .blocklyText` (font family and weight), which Blockly injects later; with fewer the code is drawn in `--font-ui` |
| `.workspace :global(.blocklyText.blocklyFieldText.sedName)` | command name label (class `sedName`): weight 700, set apart from the param labels after it |
| `.workspace :global(.sedSeparator)` | the `│` between code and name (class `sedSeparator`): `fill-opacity: 0.45` |
| `.workspace :global(.blocklyFlyoutBackground)` | 1px `--rule-strong` stroke: a line separating the block box (flyout) from the canvas (the path is rounded on the canvas side; the other edges lie on the workspace edge) |
| `.workspace :global(.blocklyScrollbarHorizontal)`, `…(.blocklyScrollbarVertical)` | `display: none` — no scrollbars in the canvas or the block box (the box scrolls by the wheel, the canvas moves by dragging) |
| `.divider` | absolute, full height, 10px wide, `margin-left: -5px` (centered on the box edge), `cursor: col-resize`, `touch-action: none` |
| `.divider::after` | 2px `--signal` line in the middle, `opacity: 0`, transition `--t-fast`; `opacity: 1` on `:hover`, `:active`, `:focus-visible` |
