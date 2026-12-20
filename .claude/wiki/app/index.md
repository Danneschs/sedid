# index.html

App HTML entry (Vite build input). Source: `app/index.html`.

- `<html lang="cs">` (changed at runtime to the chosen language by [LangProvider](src/shared/LangProvider.md)), UTF-8, viewport meta, favicon `/favicon.svg` (`app/public/favicon.svg`).
- Title: `SEDid`.
- Inline `<script>` in the head, before the first paint, so the page never flashes in the other scheme: sets `document.documentElement.dataset.theme` to localStorage `sed-id:theme` when it is `"light"` or `"dark"`, else to `"light"` when the system prefers light (`matchMedia("(prefers-color-scheme: light)")`), else `"dark"`. A refused storage counts as nothing saved ([src/shared/colorScheme.md](src/shared/colorScheme.md), [src/shared/session.md](src/shared/session.md), [src/theme.md](src/theme.md)).
- Body: `<div id="root">` + `<script type="module" src="/src/main.tsx">` → [src/main.md](src/main.md).
- The only HTML entry; all sections are routes or modals inside the app ([src/App.md](src/App.md)).
