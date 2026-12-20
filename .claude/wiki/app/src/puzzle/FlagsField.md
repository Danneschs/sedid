# src/puzzle/FlagsField.ts

Custom Blockly field for the s flags. The block shows the flags text (`gp2`), or `—` when empty. A click opens Blockly's `DropDownDiv` with one checkbox per flag and the occurrence number. The value is the flags text written after `s///`, so [blockSpecs.md](blockSpecs.md) code is unchanged. Values: [fieldMenus.md](fieldMenus.md); styles: [FlagsField.module.md](FlagsField.module.md).

## Side effects on import
- `Blockly.registry.register(Type.FIELD, FLAGS_FIELD, FlagsField, true)`, so block JSON can use `{ type: "field_sed_flags" }`; overriding allowed because Vite's hot reload runs the module again. Imported by [SedBlocks.md](SedBlocks.md).

## Exports
- `type FlagTexts = Texts["puzzle"]["flags"]` — popup texts (`g i p m e nth`, [../cs.md](../cs.md)).
- `FLAGS_FIELD = "field_sed_flags"` — field type in block JSON.
- `class FlagsField extends Blockly.Field<string>`:
  - `constructor(value: string, texts: FlagTexts)`; `SERIALIZABLE = true` (copy/duplicate keeps the flags).
  - `static fromJson({ value?, texts })` — built from block JSON; `texts` are those of the block's language.
  - `doClassValidation_(value)` — non-string → `null` (rejected); a string → `formatFlags(parseFlags(value))` (normalized, e.g. `Ige` → `gie`).
  - `getText_()` — the value, or `NO_FLAGS = "—"` when empty.
  - `showEditor_()` — fills `DropDownDiv.getContentDiv()` with the popup, `setColour("var(--surface)", "var(--rule-strong)")` (inline styles, so it follows the color scheme), `showPositionedByField(this)`.
  - private `popup()` — a `div.popup` with a `label.row` per `FLAGS` flag (checkbox, letter in `<code>`, `texts[flag]`), an `<hr>`, then a row with an `input[type=number][min=1]` (class `number`), letter `N` and `texts.nth`. Any `input` event sets the value to `formatFlags(checked flags, number value)` at once, then writes the kept number back to the box (`0` and leading zeros dropped).

## Private
- `row(control, code, text)` — a `<label class="row">` holding the control, `<code>` with the letter, and the text.
