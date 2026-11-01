# src/debugger/components/Visible.tsx

Renders text with invisible characters made visible. Styles: [Visible.module.md](Visible.module.md).

## `Visible({ text })`
Iterates code points (`[...text]`):

| Char | Shown as |
|---|---|
| `\n` | `↵` (styled span) followed by a real newline |
| space | `·` |
| `\t` | `⇥` |
| `\r` | `␍` |
| `\0` | `␀` |
| other | itself |

Symbols get class `inv` (light grey). Used by [Output.md](Output.md) and [StateBox.md](StateBox.md).
