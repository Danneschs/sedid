# src/debugger/components/Terminal.tsx

sed's command line in the debugger: earlier commands with what sed printed, then the prompt. Visual only. Styles: [Terminal.module.md](Terminal.module.md). Texts: `cs.terminal` (incl. `copy`, `copied`, `refusals`, `notices`, `shell`), `cs.notices.text.runFailed`, `cs.output.nothingToStep` ([../../cs.md](../../cs.md)).

`Terminal({ entries: TerminalEntry[], prompt: string, onPromptChange?, onSubmit?, onHistory?, onClear?, onComplete? })` ([../types.md](../types.md)):
- Props `collapsed?`, `onToggle?`: passed to the Panel (collapse toggle, `side` default `start`).
- Renders a dark [Panel](../../shared/components/ui/Panel.md): title "Terminál", meta "Enter spustí · Shift+Enter nový řádek · Tab doplní" (`.keys`: shortened, then hidden in a narrow panel) followed by a small [CopyButton](../../shared/components/ui/CopyButton.md) `cs.terminal.copy` "Kopírovat" (`copiedLabel` `cs.terminal.copied`; `text` = [terminalText](../view.md)`(entries, texts)`, disabled while there are no entries) and a small ghost [Button](../../shared/components/ui/Button.md) `cs.terminal.clear` "Vymazat" → `onClear`, disabled while there are no entries.
- Inside is one scrolling screen (monospace, wraps long lines). History is in an `aria-live="polite" aria-relevant="additions"` region: screen readers announce added entries, not text changes, so stepping (which only changes the stepped entry's text) and a stepped entry going back to its full output are not re-announced.
  - no entries: dim hint `cs.terminal.example`;
  - each entry is drawn by the private `Entry`, wrapped in React `memo`: typing in the prompt re-renders no entry, and a change re-renders only the entries whose objects changed:
    - `$ ` + `command`;
    - one `<div>` per line of [entryLines](../view.md)`(entry, texts)`, styled by its kind (`out` in `--term-out`, `error` in `--term-error`, `dim`); what the lines hold (output, error, refusal, `failed`, notice, `shell`, the `(krok N z M)` step line) is described there. The stepped entry keeps its output line even when empty, so a step never adds an element (which the live region would announce).
- Prompt: `$ ` + `<textarea aria-label="Příkaz sed">`, inside `<div data-value={prompt}>` whose hidden copy of the text sets the height (so a long command wraps and grows the field instead of scrolling inside it), spellcheck and autocomplete off, controlled by `prompt` / `onPromptChange(text)`.
  - Enter without Shift (with or without Ctrl): `preventDefault` + `onSubmit()`; a repeat of a held Enter (`e.repeat`) only gets `preventDefault`.
  - Shift+Enter: newline (native).
  - Tab (no Shift) when `onComplete` is given, the prompt is not empty and the selection ends at its end: `preventDefault` + `onComplete()`. Otherwise Tab moves focus as usual (an empty prompt lets the keyboard leave the terminal).
  - Only when `onHistory` is given and no Shift, Alt, Ctrl or Meta is held: ↑ when the text before the cursor (`selectionStart`) has no `\n`: `preventDefault` + `onHistory(-1)`; ↓ when the text after `selectionEnd` has no `\n`: `preventDefault` + `onHistory(1)`. Otherwise the arrows keep their native behavior (move between lines; Shift+↑ selects).
- Side effect: whenever `entries` or `collapsed` change (expanding remounts the screen), the screen scrolls to the bottom so the prompt stays in view.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).

Tour mark ([tour/stops](../../tour/stops.md)): `data-tour="terminal"` on the Panel.
