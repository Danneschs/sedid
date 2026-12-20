# src/debugger/components/OpenFilesDialog.tsx

Small window shown after files were opened from the computer ("Otevřít" in [FileTabs](FileTabs.md)) when the user has to see something. Visual only: the answer goes out through `onAnswer`. Styles: [OpenFilesDialog.module.md](OpenFilesDialog.module.md). Texts: `cs.opening`, `cs.about.close` ([../../cs.md](../../cs.md)).

`OpenFilesDialog({ opening: Opening | null, limitMb: number, onAnswer?: (replace: boolean) => void })` ([../types.md](../types.md)):
- A small [Sheet](../../shared/components/ui/Sheet.md) (`label` "Otevřít soubory"), open while `opening` is not `null`, with a [SheetCard](../../shared/components/ui/Sheet.md) titled "Otevřít soubory" (× "Zavřít").
- When `refused` is not empty: "Tyto soubory se nenačetly:" and a list, per file its name in `<code>` and the reason `cs.opening.refusals[refusal](limitMb)` ("větší než 1 MB", "prohlížeč je nedokázal přečíst").
- When `taken` is not empty: "Soubory s těmito jmény už jsou otevřené. Nahradit jejich obsah?", the names in `<code>`, and at the bottom right the buttons "Ponechat původní" (soft [Button](../../shared/components/ui/Button.md)) → `onAnswer(false)` and "Nahradit" (primary) → `onAnswer(true)`.
- Esc and × answer `false`: closing never replaces a tab, so nothing is lost by accident.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
