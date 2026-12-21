# src/shared/components/ui/NewlineText.tsx

Text for a pre-wrapped element (`white-space: pre` or `pre-wrap`) with newlines made visible. Styles: [NewlineText.module.md](NewlineText.module.md).

- `NewlineText({ text: string; inline?: boolean = false })` → fragment: the text split on `\n`; before every line break a `<span class="nl" aria-hidden="true">↵</span>` followed by a real `"\n"`; with `inline` the `↵` stays and the `"\n"` is left out (text kept on one line). No wrapper element.

Used by the debugger's [StepCard](../../../debugger/components/StepCard.md) and the guide's [Player](../../../guide/components/Player.md) (pattern and hold space, also inside diff segments).
