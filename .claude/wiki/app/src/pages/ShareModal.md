# src/pages/ShareModal.tsx

Share modal, opened by the navbar link icon (open state in [Grid](../Grid.md)). Styles: [ShareModal.module.md](ShareModal.module.md).

- `export default function ShareModal({ open, onClose })`: small `Sheet` + `SheetCard` ([../shared/components/ui/Sheet.md](../shared/components/ui/Sheet.md)) titled `cs.nav.share` ("Sdílet odkazem"), close label `cs.about.close`. Texts: `useTexts()` ([../shared/lang.md](../shared/lang.md)).
- State `link`: when `open` turns true, an effect builds it with [shareLink](../shared/session.md)`({ files: loadFiles() ?? [], command: loadCommand() }, window.location.origin)` (async, compressed; `null` when over [LINK_LIMIT_MB](../shared/session.md)): the tabs and command [DebuggerPage](DebuggerPage.md) saved in localStorage. `""` until then; the copy button is disabled while it is `""`.
- Body when `link` is `null`: only `cs.share.tooLarge(LINK_LIMIT_MB)` (`.failed`). Otherwise: `cs.share.text`; a row (`.row`) with a read-only `<input>` (`.link`, `aria-label` = `cs.share.link`, the whole link selected on focus) and a primary [CopyButton](../shared/components/ui/CopyButton.md) of `link`: `cs.share.copy` ("Kopírovat"), `cs.share.copied` ("Zkopírováno") after a successful copy.
- State `copyFailed: boolean`, set by the CopyButton's `onCopy(ok)`: when true, `cs.share.copyFailed` shows below (`.failed`). Reset to `false` (and `link` to `""`) when the modal closes (close button, Esc or backdrop all call the internal `close`, which then calls `onClose`).
