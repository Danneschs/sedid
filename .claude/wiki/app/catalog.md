# catalog.html

HTML entry of the design-system catalog. Source: `app/catalog.html`.

- Same skeleton as [index.md](index.md): `lang="cs"`, favicon, `<div id="root">`.
- Title: `sed debugger: design systém`.
- Script: `/src/catalog/main.tsx` → [src/catalog/main.md](src/catalog/main.md).
- Served by the Vite dev server at `/catalog.html`. Not listed as a build input in [vite.config.md](vite.config.md), so `vite build` emits only `index.html` (README: "jen pro vývoj, do buildu nejde").
