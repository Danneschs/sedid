# src/debugger/components/FileTabs.tsx

Virtual files of the debugger in tabs, with an editor. Visual only: changes go out through `onX`. Styles: [FileTabs.module.md](FileTabs.module.md). Texts: `cs.files`, `cs.input.addFile`, `cs.input.placeholder` ([../../cs.md](../../cs.md)).

`FileTabs({ files: SedFile[], active: string, highlight: SourceLine | null, onSelect?, onChange?, onAdd? })` ([../types.md](../../shared/sed/types.md)):
- Shown file: the one named `active`, else the first.
- [Panel](Panel.md) without title, `--pad: 0`.
- Tab row (`role="tablist"`, label "Soubory"):
  - one `role="tab"` button per file (`aria-selected`), `onSelect(name)`;
  - "+ Soubor" button (`plus` icon, `title` "Přidat soubor"), `onAdd()`;
  - on the right "N řádek/řádky/řádků" (`cs.files.lines`), or "prázdný" for an empty file.
- Editor (`role="tabpanel"`, keyed by the file name, so switching files remounts it):
  - gutter with line numbers 1..N (`aria-hidden`);
  - an underlay (`aria-hidden`) with a band on the highlighted line, only when `highlight.file` is the shown file; the number of that line is blue;
  - over them a `<textarea aria-label={file name} wrap="off">` with the placeholder "Napiš text, který má sed zpracovat."; `onChange(name, text)`.
- Line count (private `lineCount`): 0 for empty text, else the number of `\n`-separated lines, not counting the empty one after a final newline (as sed counts lines).
- Scrolling the textarea moves the gutter and the underlay by `translateY(-scrollTop)`. This is done through refs, without a re-render. Horizontal scroll moves only the text.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
