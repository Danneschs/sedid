# src/shared/components/List.tsx

Empty states and lists. Styles: [List.module.md](List.module.md).

| Export | Props | Behavior |
|---|---|---|
| `EmptyNote` | `children`, `action?` | empty state: call-to-action text in `<p>`, optional button below |
| `ItemList` | `items: ListItem[]`, `action?(item) => ReactNode` | `<ul>`; each item: title, optional `detail` in mono `<code>` (ellipsized), action(s) on the right. Used for recipes, saved scripts, files |
| `ShortcutList` | `items: [key, label][]` | `<dl>`: `<kbd>` key left, description right |

- `type ListItem = { id: string; title: string; detail?: string }`.

Used by the debugger zones ([../../debugger/zones/ScriptZone.md](../../debugger/zones/ScriptZone.md), [../../debugger/zones/InputZone.md](../../debugger/zones/InputZone.md), [../../debugger/zones/DebuggerZone.md](../../debugger/zones/DebuggerZone.md), [../../debugger/zones/StepsZone.md](../../debugger/zones/StepsZone.md); `EmptyNote`, `ItemList`) and [../../pages/AboutModal.md](../../pages/AboutModal.md) (`ShortcutList`).
