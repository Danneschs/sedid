# src/guide/components/GuideMenu.tsx

Menu of the guide. Visual only (the only state is the narrow-window open flag). Styles: [GuideMenu.module.md](GuideMenu.module.md).

- `GuideMenu({ lessons: string[]; current: GuideLocation })` — `<div class=menu>` with a toggle `<button aria-expanded>` `cs.guide.menu.toggle` ("Obsah") and a `<nav>` with two groups: **Lekce** (numbered circle + title through [Inline](Inline.md), links to `routes.lesson(n)`) and **Příručka** (`REF_TOPICS`, titles `cs.guide.topics`, links to `routes.topic(t)`). Items are router `Link`s; the current one has class `on` and `aria-current="page"`. Local `open` state; clicking an item closes the list (narrow window only, the list is always shown on wide ones).

Tour mark ([tour/stops](../../tour/stops.md)): `data-tour="lessons"` on the `.menu` div.
