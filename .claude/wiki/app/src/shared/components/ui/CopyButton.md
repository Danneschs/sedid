# src/shared/components/ui/CopyButton.tsx

Button that copies a text to the clipboard and confirms it on itself. Generic (no sed or section knowledge, no `cs` import: labels come as props). No CSS module of its own: it is a [Button](Button.md).

`CopyButton({ text, children, copiedLabel, variant?, size?, disabled?, className?, onCopy? })`

| Prop | Meaning |
|---|---|
| `text` | what goes to the clipboard |
| `children: string` | label before copying |
| `copiedLabel` | label after a successful copy, while `text` is unchanged |
| `variant`, `size`, `disabled`, `className` | passed to [Button](Button.md) |
| `onCopy?(ok: boolean)` | called after every attempt; `false` = refused (no `navigator.clipboard` outside a secure context, or permission denied) |

- Click: `navigator.clipboard.writeText(text)`. Success: state `copied = text`, `onCopy(true)`. Failure (rejection or missing clipboard): `copied = null`, `onCopy(false)`.
- Shows `copiedLabel` with the `check` [Icon](Icon.md) while `copied === text`, else `children` with the `copy` icon (both before the text). A changed `text` brings the normal label back; unmounting resets it.
- The refusal message is the caller's (it gets `onCopy(false)`).

Used by [ShareModal](../../../pages/ShareModal.md) (the link, `primary`) and [PuzzleModal](../../../pages/PuzzleModal.md) (the generated command, `soft` `sm`).
