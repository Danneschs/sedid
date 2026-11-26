# src/shared/components/List.tsx

Keyboard shortcut list. Styles: [List.module.md](List.module.md).

| Export | Props | Behavior |
|---|---|---|
| `ShortcutList` | `items: [key: string, label: string][]` | `<dl>`: each item a `<div>` with `<dt><kbd>key</kbd></dt>` left and `<dd>label</dd>` right |

Used by [../../pages/AboutModal.md](../../pages/AboutModal.md).
