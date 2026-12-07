# src/guide/inline.ts

Tiny formatter for guide texts (`cs.guide`): `` `code` `` and `**bold**`. Pure logic, tested in [../../tests/inline.test.md](../../tests/inline.test.md). Rendered by [components/Inline.md](components/Inline.md).

- `type InlinePart = { kind: "text" | "code" | "bold"; text: string }`.
- `parseInline(text: string): InlinePart[]`: one pass with the regex `` `([^`]+)` `` or `**(.+?)**`. Text between matches becomes one `text` part (so neighbouring text is never split). An unclosed marker stays plain text. Bold is not parsed inside code. Empty string → `[]`.
