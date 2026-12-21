# src/shared/viewTransition.ts

Animated changes of the whole page through the View Transitions API. Used by [colorScheme](colorScheme.md) (`"scheme"`), [LangProvider](LangProvider.md) (`"lang"`) and the section tabs of [Grid](../Grid.md) (`"page"`); the animation of each kind is in [../theme.md](../theme.md).

- `type TransitionKind = "scheme" | "lang" | "page"`.
- `transition(kind, update: () => void): ViewTransition | null`:
  - without `document.startViewTransition`, or when the user prefers reduced motion: runs `update` at once, returns `null`;
  - otherwise sets `<html data-transition={kind}>`, runs `update` inside `document.startViewTransition` and returns the transition; when it has finished (or was skipped), removes `data-transition`, unless a newer transition has set another kind meanwhile.
- `update` must change the DOM synchronously; a React state change goes inside `flushSync`.
