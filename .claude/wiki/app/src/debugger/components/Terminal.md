# src/debugger/components/Terminal.tsx

sed's command line in the debugger: earlier commands with what sed printed, then the prompt. Visual only. Styles: [Terminal.module.md](Terminal.module.md). Texts: `cs.terminal`, `cs.output.nothingToStep` ([../../cs.md](../../cs.md)).

`Terminal({ entries: TerminalEntry[], prompt: string, onPromptChange?, onSubmit? })` ([../types.md](../types.md)):
- Renders a dark [Panel](Panel.md): title "Terminál", meta "Enter spustí · Shift+Enter nový řádek".
- Inside is one scrolling screen (monospace, wraps long lines). History is in an `aria-live="polite"` region:
  - no entries: dim hint `cs.terminal.example`;
  - each entry:
    - `$ ` + `command`;
    - `output` (one trailing newline dropped) in `--term-out`;
    - `error` in `--term-error`;
    - for `stepping`, a dim line `(krok N z M)`, followed by `cs.output.nothingToStep` when there is no output yet.
- Prompt: `$ ` + `<textarea aria-label="Příkaz sed">`, inside `<div data-value={prompt}>` whose hidden copy of the text sets the height (so a long command wraps and grows the field instead of scrolling inside it), spellcheck and autocomplete off, controlled by `prompt` / `onPromptChange(text)`.
  - Enter without Shift: `preventDefault` + `onSubmit()`.
  - Shift+Enter: newline (native).
- Side effect: whenever `entries` change, the screen scrolls to the bottom so the prompt stays in view.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
