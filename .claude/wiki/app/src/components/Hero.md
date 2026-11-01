# src/components/Hero.tsx

Main "what just happened" sentence: context pills, sentence with optional code chip, progress bar. Styles: [Hero.module.md](Hero.module.md).

## `Hero({ progress?, context = [], code?, children })`
| Prop | Meaning |
|---|---|
| `progress?: { step; total }` | absent = idle state (nothing ran yet): no pills, empty bar without progressbar role |
| `context?: string[]` | extra light `ContextPill`s after the dark "Krok X z Y" pill |
| `code?` | rendered as `CodeChip` followed by `": "` |
| `children` | sentence text |

- Sentence `<p aria-live="polite">` (announced on change).
- Progress bar width = `step / total`; with `progress` it gets `role="progressbar"`, `aria-label = cs.hero.progress`, `aria-valuemin 1`, `aria-valuemax total`, `aria-valuenow step`.

Used by [../debugger/DebuggerZone.md](../debugger/DebuggerZone.md); sentence built in [../debugger/describe.md](../debugger/describe.md).
