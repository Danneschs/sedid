# index.html

App HTML entry (Vite build input). Source: `app/index.html`.

- `<html lang="cs">` (changed at runtime to the chosen language by [LangProvider](src/shared/LangProvider.md)), UTF-8, viewport meta, favicon `/favicon.svg` (`app/public/favicon.svg`).
- Title: `SEDid`.
- Body: `<div id="root">` + `<script type="module" src="/src/main.tsx">` → [src/main.md](src/main.md).
- The only HTML entry; all sections are routes or modals inside the app ([src/App.md](src/App.md)).
