# src/components/Message.tsx

Message bar under the toolbar or inside a zone. No border, distinguished by background. Styles: [Message.module.md](Message.module.md).

## `Message({ kind, children, action?, onClose? })`
- `kind: 'info' | 'warn' | 'error'` → background class; `role="alert"` for error, `"status"` otherwise.
- Text in `<p>`, then `action` node, then a close `IconButton` (`close` icon, label `cs.notices.close`) only when `onClose` is given.

Used by [../debugger/TopBar.md](../debugger/TopBar.md) (notices) and [../debugger/ScriptZone.md](../debugger/ScriptZone.md) (script error).
