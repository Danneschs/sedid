# src/guide/components/LessonBody.tsx

Body of a lesson: its blocks in order. Visual only. Styles: [LessonBody.module.md](LessonBody.module.md). Block types: [../types.md](../types.md).

`LessonBody({ blocks: Block[]; renderExample: (example: Example, index: number) => ReactNode })`: a `.body` column with one element per block (key = block index):

| Block | Renders |
|---|---|
| `string` | `<p>` through [Inline](Inline.md) |
| `{ example }` | `renderExample(example, index)`, `index` = the block's index; the page draws the player and owns its state |
| `{ remember }` | `<aside class=remember>` with bold `cs.guide.remember` ("Co si zapamatovat") and the text through `Inline` |

Used by [../../pages/GuidePage.md](../../pages/GuidePage.md).
