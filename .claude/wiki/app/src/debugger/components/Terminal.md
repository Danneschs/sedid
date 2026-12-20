# src/debugger/components/Terminal.tsx

sed's command line in the debugger: earlier commands with what sed printed, then the prompt. Visual only. Styles: [Terminal.module.md](Terminal.module.md). Texts: `cs.terminal` (incl. `refusals`, `notices`, `shell`), `cs.notices.text.runFailed`, `cs.output.nothingToStep` ([../../cs.md](../../cs.md)).

`Terminal({ entries: TerminalEntry[], prompt: string, onPromptChange?, onSubmit?, onHistory?, onClear?, onComplete? })` ([../types.md](../types.md)):
- Renders a dark [Panel](../../shared/components/ui/Panel.md): title "Terminál", meta "Enter spustí · Shift+Enter nový řádek · Tab doplní" followed by a small ghost [Button](../../shared/components/ui/Button.md) `cs.terminal.clear` "Vymazat" → `onClear`, disabled while there are no entries.
- Inside is one scrolling screen (monospace, wraps long lines). History is in an `aria-live="polite" aria-relevant="additions"` region: screen readers announce added entries, not text changes, so stepping (which only changes the stepped entry's text) and a stepped entry going back to its full output are not re-announced.
  - no entries: dim hint `cs.terminal.example`;
  - each entry is drawn by the private `Entry`, wrapped in React `memo`: typing in the prompt re-renders no entry, and a change re-renders only the entries whose objects changed:
    - `$ ` + `command`;
    - `output` (one trailing newline dropped) in `--term-out`, drawn whole; the stepped entry keeps this element even when its output is empty, so a step never adds an element (which the live region would announce);
    - `error` (one trailing newline dropped) in `--term-error`;
    - `refusal`: `cs.terminal.refusals[refusal]` in `--term-error`;
    - `failed`: `cs.notices.text.runFailed` + space + `failed` (the error's message) in `--term-error`;
    - `notice`: dim line, `cs.terminal.notices.noInput`, or `cs.terminal.notices[kind](steps)` for `limit` / `tooLarge`;
    - `shell`: dim line `cs.terminal.shell` ("SEDid nemá shell: místo výstupu příkazů e je zástupný text $(příkaz).");
    - for `stepping`, a dim line `(krok N z M)`, followed by `cs.output.nothingToStep` when there is no output yet.
- Prompt: `$ ` + `<textarea aria-label="Příkaz sed">`, inside `<div data-value={prompt}>` whose hidden copy of the text sets the height (so a long command wraps and grows the field instead of scrolling inside it), spellcheck and autocomplete off, controlled by `prompt` / `onPromptChange(text)`.
  - Enter without Shift (with or without Ctrl): `preventDefault` + `onSubmit()`; a repeat of a held Enter (`e.repeat`) only gets `preventDefault`.
  - Shift+Enter: newline (native).
  - Tab (no Shift) when `onComplete` is given, the prompt is not empty and the selection ends at its end: `preventDefault` + `onComplete()`. Otherwise Tab moves focus as usual (an empty prompt lets the keyboard leave the terminal).
  - Only when `onHistory` is given and no Shift, Alt, Ctrl or Meta is held: ↑ when the text before the cursor (`selectionStart`) has no `\n`: `preventDefault` + `onHistory(-1)`; ↓ when the text after `selectionEnd` has no `\n`: `preventDefault` + `onHistory(1)`. Otherwise the arrows keep their native behavior (move between lines; Shift+↑ selects).
- Side effect: whenever `entries` change, the screen scrolls to the bottom so the prompt stays in view.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
