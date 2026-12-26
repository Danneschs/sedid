# src/tour/place.ts

Position of the tour's bubble. Pure, tested by [tour.test](../../tests/tour.test.md). Used by [Tour](components/Tour.md).

- `type Box = { left; top; width; height }` — a rectangle in the window, px.
- `place(target: Box | null, bubble: { width; height }, view: { width; height }): { left; top }` — the first side of the target with room for the bubble, `GAP` (16 px) from the target and `EDGE` (12 px) from the window: right, left (both level with the target's top), below, above (both level with its left edge). When none has room (the target fills the window): inside the target's lower right corner. Clamped to the window. `null` target → the middle of the window.
