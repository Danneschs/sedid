# src/guide/components/Inline.tsx

Renders guide text with inline marks. Visual only. Styles: [Inline.module.md](Inline.module.md). Parsing: [../inline.md](../inline.md).

- `Inline({ text: string })` → fragment of `parseInline(text)` parts: `code` → `<code class=code>`, `bold` → `<b>`, `text` → plain string.
