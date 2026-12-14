# src/pages/ShareModal.tsx

Share modal, opened by the navbar link icon (open state in [Grid](../Grid.md)). Styles: [ShareModal.module.md](ShareModal.module.md).

- `export default function ShareModal({ open, onClose })`: small `Sheet` + `SheetCard` ([../shared/components/ui/Sheet.md](../shared/components/ui/Sheet.md)) titled `cs.nav.share` ("Sdílet odkazem"), close label `cs.about.close`.
- State `link`: when `open` turns true, an effect builds it with [shareLink](../shared/session.md)`({ files: loadFiles() ?? [], command: loadCommand() }, window.location.origin)` (async, compressed; `null` when over [LINK_LIMIT_MB](../shared/session.md)): the tabs and command [DebuggerPage](DebuggerPage.md) saved in localStorage. `""` until then; the copy button is disabled while it is `""`.
- Body when `link` is `null`: only `cs.share.tooLarge(LINK_LIMIT_MB)` (`.failed`). Otherwise: `cs.share.text`; a row (`.row`) with a read-only `<input>` (`.link`, `aria-label` = `cs.share.link`, the whole link selected on focus) and a primary [Button](../shared/components/ui/Button.md) `cs.share.copy` ("Kopírovat"), `cs.share.copied` ("Zkopírováno") after a successful copy.
- Copy: `navigator.clipboard.writeText(link)`; a rejection or a missing clipboard (insecure context) shows `cs.share.copyFailed` below (`.failed`).
- State `copied`: `null` (not tried), `true`, `false` (refused); reset to `null` (and `link` to `""`) when the modal closes (close button, Esc or backdrop all call the internal `close`, which then calls `onClose`).
