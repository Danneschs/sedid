# src/components/CodeEditor.tsx

Plain-textarea code editor with a line-number gutter (no divider line), error line in red, sunken field. Styles: [CodeEditor.module.md](CodeEditor.module.md).

## `CodeEditor(props)`
| Prop | Type | Meaning |
|---|---|---|
| `label` | string | `aria-label` of the textarea |
| `value` | string | text |
| `onChange?` | `(value) => void` | absent → textarea `readOnly` |
| `errorLine?` | number | 1-based line number rendered red in gutter; sets `aria-invalid` |
| `placeholder?` | string | |
| `grow?` | boolean | fill remaining parent (zone) height |
| `ref?` | `Ref<HTMLTextAreaElement>` | forwarded to textarea (React 19 ref-as-prop) |

- Gutter (`aria-hidden`) shows numbers `1..count` where `count = value.split('\n').length`.
- Textarea: `rows = max(count, 4)`, `spellCheck={false}`. No syntax highlighting.

Used by [../debugger/ScriptZone.md](../debugger/ScriptZone.md), [../debugger/InputZone.md](../debugger/InputZone.md), catalog.
