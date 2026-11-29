# src/puzzle/generator.ts

Turns the Blockly workspace into a sed script and a shell command. Uses a private `Blockly.CodeGenerator('sed')`.

## Private
- `escapePart(text)`: `/` → `\/`, newline → `\n` (GNU sed reads `\n` as newline in both regex and replacement). Backslashes are not escaped: the user writes regex syntax directly.
- `forBlock.sed_s` → `s/<escapePart(PATTERN)>/<escapePart(REPLACEMENT)>/<FLAGS>`. Empty pattern gives `s//…/` (sed then reuses the last regex, or fails if there is none).
- `scrub_` override: appends the next block in the stack as `;<code>` (unless `thisOnly`). So a stack = one script line, e.g. `s/a/b/;s/c/d/g`.

## Exports
- `generateScript(workspace: Blockly.Workspace): string` — `workspaceToCode(...).trim()`: one line per top-level stack (Blockly joins stacks with `\n`), `""` for an empty workspace. Disabled blocks are skipped by Blockly.
- `shellCommand(script: string): string` — `sed '<script>'` with every `'` replaced by `'\''`.

Used by [BlocklyWorkspace.md](BlocklyWorkspace.md) (`generateScript`) and [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (`shellCommand`). Block types: [blocks.md](blocks.md).
