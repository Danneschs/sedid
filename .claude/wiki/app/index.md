# index.html

App HTML entry (Vite build input). Source: `app/index.html`.

- `<html lang="cs">`, UTF-8, viewport meta, favicon `/favicon.svg` (`app/public/favicon.svg`).
- Title: `sed debugger`.
- Body: `<div id="root">` + `<script type="module" src="/src/main.tsx">` → [src/main.md](src/main.md).
- The only HTML entry; all sections, including the dev-only catalog, are routes inside the app ([src/App.md](src/App.md)).
