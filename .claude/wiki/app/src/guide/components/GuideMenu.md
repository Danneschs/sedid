# src/guide/components/GuideMenu.tsx

Menu of the guide. Visual only (the only state is a ref to the `<details>`). Styles: [GuideMenu.module.md](GuideMenu.module.md).

- `GuideMenu({ lessons: string[]; current: GuideLocation })` — `<details class=menu>` with `<summary>` `cs.guide.menu.toggle` ("Obsah") and a `<nav>` with two groups: **Lekce** (numbered circle + title through [Inline](Inline.md), links to `routes.lesson(n)`) and **Příručka** (`REF_TOPICS`, titles `cs.guide.topics`, links to `routes.topic(t)`). Items are router `Link`s; the current one has class `on` and `aria-current="page"`. Clicking an item removes `open` from the `<details>` (closes the narrow-window menu).
