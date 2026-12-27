# src/debugger/components/FileTabs.tsx

Virtual files of the debugger in tabs, with an editor. Visual only: changes go out through `onX`; the only local state is the open rename field. Styles: [FileTabs.module.md](FileTabs.module.md). Texts: `cs.files` (incl. `rename`, `errors`), `cs.files.open`, `cs.input.addFile`, `cs.input.openFile`, `cs.input.removeFile`, `cs.input.placeholder`, `cs.input.noFiles` ([../../cs.md](../../cs.md)).

`FileTabs({ files: SedFile[], active: string, highlight: SourceLine | null, onSelect?, onChange?, onAdd?, onRemove?, onRename?, onOpen?, collapsed?, onToggle? })` ([../../shared/sed/types.md](../../shared/sed/types.md)):
- Shown file: the one named `active`, else the first; none when `files` is `[]`.
- [Panel](../../shared/components/ui/Panel.md) titled `cs.files.title` "Vstupní soubory", `--pad: 0`; `collapsed`, `onToggle` go to the Panel (collapse toggle; collapsed = only the header, no tabs or editor).
- Tab row (`role="tablist"`, label "Soubory"):
  - per file a `.tab` wrapper holding:
    - a `role="tab"` button with the name (`aria-selected`): click → `onSelect(name)`; double click, or a plain Enter (no Ctrl, Meta or Alt; its default click is prevented), opens the rename field in its place; Ctrl+Enter is left alone, so the window shortcut runs sed;
    - a × button: small ghost [IconButton](../../shared/components/ui/IconButton.md) (`close`, `aria-label` "Odebrat soubor <name>", `title` "Odebrat soubor") → `onRemove(name)`.
  - "+ Soubor": small ghost [Button](../../shared/components/ui/Button.md) (`plus` icon, `title` "Přidat soubor"), `onAdd()`;
  - "Otevřít": small ghost Button (`open` icon, `title` "Otevřít soubory z počítače") that clicks a hidden `<input type="file" multiple>`; its `change` → `onOpen([...picked files])`, then the input's value is cleared, so picking the same file again fires again;
  - on the right "N řádek/řádky/řádků" (`cs.files.lines`), or "prázdný" for an empty file; nothing without files.
- Rename field: `<input aria-label="Nové jméno souboru">` with the current name, focused on open (`autoFocus`), `size` = max(typed length, 6).
  - Enter → `onRename(name, typed)` (the text as typed, not trimmed). `null` (or no `onRename`) closes the field; an error code keeps it open and shows `cs.files.errors[code]` in a `role="alert"` bubble under the tab, linked by `aria-describedby`, with `aria-invalid`. Typing clears the error.
  - Esc closes it without renaming. After Enter or Esc closes it, focus returns to the tab (under its new name), through a callback ref.
  - Leaving the field (blur) closes it without renaming.
  - Enter and Esc get `preventDefault`, so Ctrl+Enter in the field does not also run sed (the window shortcut skips handled keys).
- Without files: instead of the editor, `cs.input.noFiles` ("Zatím tu není žádný soubor.") in the middle of the panel.
- Editor (`role="tabpanel"`, keyed by the file name, so switching files remounts it):
  - gutter with line numbers 1..N (`aria-hidden`);
  - an underlay (`aria-hidden`) with a band on the highlighted line, only when `highlight.file` is the shown file; the number of that line is blue;
  - over them a `<textarea aria-label={file name} wrap="off">` with the placeholder "Napiš text, který má sed zpracovat."; `onChange(name, text)`.
- Line count (private `lineCount`): 0 for empty text, else the number of `\n`-separated lines, not counting the empty one after a final newline (as sed counts lines).
- Scrolling the textarea moves the gutter and the underlay by `translateY(-scrollTop)`. This is done through refs, without a re-render. Horizontal scroll moves only the text.
- Many tabs wrap to more rows (see the styles).

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).

Tour mark ([tour/stops](../../tour/stops.md)): `data-tour="files"` on the Panel.
