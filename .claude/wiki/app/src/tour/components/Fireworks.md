# src/tour/components/Fireworks.tsx

The end of a tour whose last stop was passed: fireworks over the app. Rendered by [Grid](../../Grid.md) while `tour.finished` ([useTour](../useTour.md)). Styles: [Fireworks.module.md](Fireworks.module.md).

`Fireworks({ onDone? })` — `onDone` is called `SHOW` (6500 ms) after the mount, or on Esc.

- Canvas over the window (its size × `devicePixelRatio`, followed when the window is resized), drawn every animation frame; the whole show fades in its last 400 ms. `ROCKETS` (5) rockets, one every `PAUSE` (0.7 s): a black or white triangle or square (filled with `--ink` and outlined with `--surface`, or the other way round, read at the mount) from the bottom edge, slowed down to a stop in the upper part of the window, where it bursts into `PIECES` (18) small pieces of confetti, triangles and squares of random `BLUES` (five shades around `--signal`, the same in both schemes). They fly in all directions, the air slows them down (`DRAG`), and they fall, spin and fade for 1.2–2 s. A frame moves by at most 0.05 s, and the rockets start by the same clock, so a window coming back from the background does not jump.
- Caption in the middle: `t.tour.finale` — `before`, then the `command`, then `before` is replaced by `after`. A screen reader gets only `after` (`role="status"`).
- Clicks go through to the app. `prefers-reduced-motion`: no canvas drawing, the caption shows its final state.
