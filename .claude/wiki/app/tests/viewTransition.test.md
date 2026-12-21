# tests/viewTransition.test.ts

Vitest tests (imports from `vitest`, no globals) for [viewTransition](../src/shared/viewTransition.md). `matchMedia` and `document` are stubbed (`vi.stubGlobal`): `document.documentElement` is an object with `dataset`; `startViewTransition(update)` runs `update` at once and returns `{ finished }`, a promise the test resolves by hand (in start order). Cases:

- `transition("page", …)` sets `data-transition` to `page`; once it has finished, the attribute is gone
- two `page` transitions back to back (a double click on a tab): the first finishing leaves `page` set; the second finishing removes it
- reduced motion (`matchMedia` matches): returns `null`, runs the update once, sets no `data-transition`
