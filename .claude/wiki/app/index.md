# index.html

App HTML entry (Vite build input). Source: `app/index.html`.

- `<html lang="cs">`, UTF-8, viewport meta, favicon `/favicon.svg` (`app/public/favicon.svg`).
- Title: `SEDid`.
- Inline `<script>` in the head, before the first paint: when localStorage `sed-id:theme` is `"light"`, sets `document.documentElement.dataset.theme = "light"` (errors ignored); otherwise the page stays dark ([src/shared/colorScheme.md](src/shared/colorScheme.md), [src/theme.md](src/theme.md)).
- Body: `<div id="root">` + `<script type="module" src="/src/main.tsx">` → [src/main.md](src/main.md).
- The only HTML entry; all sections are routes or modals inside the app ([src/App.md](src/App.md)).
