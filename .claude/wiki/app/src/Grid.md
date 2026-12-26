# src/Grid.tsx

Wrapper of the whole app, the same on every page: navbar on top, the page of the current route below, modal sections over it. Used as the layout route in [App.md](App.md). Styles: [Grid.module.md](Grid.module.md).

## `export default function Grid()`
- State `modal: ModalId | null` ([routes.md](routes.md)) — at most one modal open; `close()` → `null`.
- Texts from `useTexts()`, language from `useLang()` ([shared/lang.md](shared/lang.md)); `cs.x` below = key `x` of the current texts.
- State `scheme: ColorScheme`, initially [currentScheme](shared/colorScheme.md)`()`; `toggleScheme(e)` switches dark ↔ light with `setScheme(next, from, update)`: `from` = the middle of the clicked switch (the new colors spread from it), `update` sets the state inside `flushSync`, so the switch's icon is drawn already in the new colors.
- State `puzzleUsed` (initially `false`): set when "Skládačka" is clicked or by `openPuzzle`; from then on the puzzle stays mounted, so its window can animate closing.
- State `incoming: PuzzleIncoming | null` ([pages/PuzzleModal.md](pages/PuzzleModal.md)): the last command sent to the puzzle from a page; a new object makes the puzzle turn it into blocks.
- `openPuzzle(command)`: sets `incoming = { command }` (a new object each call), `puzzleUsed = true` and `modal = 'puzzle'`. Provided to the pages through [OpenPuzzleContext](shared/openPuzzle.md).
- `showPuzzle(incoming: PuzzleIncoming)` sets `incoming`, marks the puzzle used and opens it; `openPuzzle(command)` (the `OpenPuzzleContext` value) = `showPuzzle({ command })`.
- An effect on `search`/`pathname` (`useLocation`) reads a puzzle link when `isPuzzleLink(search)` ([shared/session.md](shared/session.md)): `readPuzzleLink(search)`, then it removes the query (`navigate(pathname, { replace: true })`, so a reload does not import it again) and calls `showPuzzle({ command })`, or `showPuzzle({ brokenLink: true })` when the data could not be read (broken or past the limit). `showPuzzle` is left out of the effect's dependencies (new function every render).
- [useTour](tour/useTour.md) with `openPuzzle`, `closeModals: close` and `onEnd` = unmount the puzzle (`puzzleUsed = false`, `incoming = null`), so the tour's blocks do not stay in it. When a tour ends, the help button takes the focus (`helpButton`, the cleanup of an effect on `tour.running !== null`).
- Renders `.frame`:
  - `<header class=bar>`:
    - Brand `<h1>`: `cs.brand.mark` ("SED") in mono on the accent, rotated −3°, then `cs.brand.rest` ("id").
    - `<nav aria-label={cs.nav.label} data-tour="sections">` (centered in the bar): `RouteTab` `/guide` "Průvodce SEDem", `RouteTab` `/debugger` "Debugger", `NavTab` button "Skládačka" (active when `modal === 'puzzle'`, click → `'puzzle'`; `pointerenter` and `focus` start `loadPuzzle()`, errors ignored, so the click usually finds the code loaded).
    - In `.end` (`data-tour="tools"`), first the language switch: [Segmented](shared/components/ui/Segmented.md) with `label` `cs.lang.label` ("Jazyk"), options `LANGS` labelled `cs.lang.cs` / `cs.lang.en` ("CZ" / "EN"), `value` = current language, `onChange` = `setLang` (saved to localStorage, all texts switch at once).
    - Round `IconButton`s ([shared/components/ui/IconButton.md](shared/components/ui/IconButton.md)): color scheme switch (dark: `sun` "Světlý režim" = `cs.nav.toLight`; light: `moon` "Tmavý režim" = `cs.nav.toDark`; click → `toggleScheme`), `link` "Sdílet odkazem" → `'share'`, `help` "Prohlídka aplikace" → `'tour'`, `info` "O programu" → `'about'`.
  - `.page` > `<OpenPuzzleContext value={openPuzzle}>` > `<Fragment key={tour.ended}>` > `<Outlet />` — the page of the current route; it remounts after a tour that used the debugger, which then opens the user's own tabs.
  - Modal sections, `onClose = close`: [AboutModal](pages/AboutModal.md), [ShareModal](pages/ShareModal.md), [TourModal](pages/TourModal.md) (`onStart = tour.start`) with `open={modal === id}`; [PuzzleModal](pages/PuzzleModal.md) mounted once `puzzleUsed` (with `open={modal === 'puzzle'}` and `incoming`), inside `<Suspense fallback={<PuzzleNotice open={modal === 'puzzle'} />}>` (loading text).
  - [TourOffer](tour/components/TourOffer.md) while `tour.offered` (start → the whole app), [Tour](tour/components/Tour.md) while `tour.running`, [Fireworks](tour/components/Fireworks.md) while `tour.finished`.

## Lazy puzzle
The puzzle's code (Blockly with its Czech and English messages, ~810 kB minified) is a separate chunk, so the rest of the app loads without it ([../vite.config.md](../vite.config.md)).
- `loadPuzzle()` (module constant) = `import("./pages/PuzzleModal")`; the module cache makes repeated calls free.
- `PuzzleModal = lazy(() => loadPuzzle().catch(...))`: when the download fails (offline), the lazy component becomes a `PuzzleNotice failed`, showing `cs.puzzle.loadFailed` ("Skládačku se nepodařilo načíst. Zkontroluj připojení k internetu a obnov stránku."). `lazy` keeps that result, so only a reload tries again.
- While loading, `PuzzleNotice` with `cs.puzzle.loading` ("Načítám skládačku…"); when the code arrives, its dialog is replaced by the real one (the open animation plays again).

## Private
- `PuzzleNotice({ failed?, open, onClose })` — reads `useTexts()` itself; large [Sheet](shared/components/ui/Sheet.md) + `SheetCard` titled `cs.puzzle.title`, close label `cs.puzzle.close`, one `<p>`: `cs.puzzle.loadFailed` when `failed`, else `cs.puzzle.loading`.
- `RouteTab({ to, children })` — `NavTab` as a router link: `href = useHref(to)`, `active = useMatch({ path: to, end: false }) !== null` (active on nested paths too, e.g. `/guide/lekce/1`). Click: when the tab is active, or the button is not the main one, or Meta/Alt/Ctrl/Shift is held, the router's `useLinkClickHandler(to)` (client-side navigation, no reload; a modifier click opens a new tab as a link does); otherwise `preventDefault` and `transition("page", () => flushSync(() => navigate(to)))` ([shared/viewTransition.md](shared/viewTransition.md)): the page of the other section slides in.
- `NavTab({ active?, children, ... })` — with `href`: `<a>`, `aria-current="page"` when active; without: `<button type="button">`. Active tab is underlined.
