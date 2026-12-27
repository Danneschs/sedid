# src/tour/components/Tour.tsx

The tour over the running app: everything dimmed but the element of the current stop, a bubble explains it. Styles: [Tour.module.md](Tour.module.md).

`Tour({ stops, index, onGo?, onEnd? })` — `onGo(index)` from Next and Back (the index after the last stop ends the tour, see [useTour](../useTour.md)), `onEnd` from "Ukončit" and Esc.

- A `<dialog>` over the whole window, opened by `showModal()` on mount and closed on unmount: the app under it is inert.
- Every animation frame (an effect on `stops`, `index`):
  - when another dialog has opened since the last frame (the puzzle, its loading notice), the tour's dialog is closed and opened again, so it lies on top, and the focused button (or Next) gets the focus back;
  - the target (`document.querySelector(stop.target)`) is measured; once per stop it is scrolled into view when it reaches out of the window vertically;
  - without a target (missing, no size, outside the window) the previous stop stays on the screen for `PATIENCE` (1000 ms), then the new one shows in the middle without a highlight (e.g. the puzzle could not be downloaded); an intro (`target: null`) shows there at once, as a larger card (`.intro`);
  - state `shown: { index, hole, left, top } | null` changes only when something moved: `hole` = the target's box with `PAD` (6 px) around it, cut to the window, `left`/`top` from [place](../place.md).
- Keys, by a capturing `keydown` listener on `window` that stops every key there (the debugger's shortcuts do not run): → next, ← back (not on the first stop), a held arrow only once and a held Enter does not repeat; F5, F9 and F10 do nothing (the bubbles name them, F5 would reload the page); keys with Ctrl, Alt or Meta are left to the browser. Esc: the dialog's `cancel`.
- Bubble: in the tour of the whole app a row with the names of the three parts (`t.tour.scopes[part][0]`), the current one filled (`aria-current`; the list is named `t.nav.label`); title and text `t.tour.stops[id]` in an `aria-live="polite"` block, `t.tour.position(n, total)` ("3 z 19"), [Button](../../shared/components/ui/Button.md)s `t.tour.skip`, `t.tour.back` (disabled on the first stop), `t.tour.next` / on the last stop `t.tour.done` (primary). Hidden until the first position is known, then Next takes the focus; it takes it on every return to the first stop too, where Back is disabled.
