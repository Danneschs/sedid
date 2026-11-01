# SEDid

Aplikace se sekcemi v horní liště: Průvodce SEDem (`/guide`, zatím prázdný), Debugger (`/debugger`, výchozí) a Skládačka (okno nad stránkou, zatím prázdné). Debugger je zatím jen rozhraní: všechno se dá proklikat, ale sed ještě není napojený a Spustit ukazuje ukázkový běh.

- `npm run dev` → `/` přesměruje na `/debugger`; `/catalog` je katalog design systému (okno s ukázkovými daty a každý prvek zvlášť; jen pro vývoj, do buildu nejde).
- Nasazení: cesty jsou skutečné URL (React Router `BrowserRouter`), server proto musí na každou neznámou cestu vrátit `index.html` (nginx `try_files $uri /index.html`). `npm run dev` a `npm run preview` to dělají samy.
- `npm run build`, `npm run lint`, `npm run check`

## Jak napojit logiku

Rozhraní je celé řízené dvěma objekty z [src/debugger/types.ts](src/debugger/types.ts):

- `DebuggerState`: co se má ukázat. Logika posílá data, ne hotové věty: krok je `StepEvent` (`read` / `command` / `endCycle`), zpráva je `Notice` s kódem. Texty z nich skládá rozhraní ([src/debugger/describe.ts](src/debugger/describe.ts), [src/cs.ts](src/cs.ts)).
- `DebuggerActions`: co uživatel udělal (klik, psaní, výběr, tažení).

Stav drží hook [src/debugger/useDebugger.ts](src/debugger/useDebugger.ts). Akce rozhraní v něm fungují doopravdy: záložky, přepínače, sbalování, přesun a roztahování zón (pamatuje se v prohlížeči), skládačka, soubory, knihovna, recepty, breakpointy, okno O programu, klávesové zkratky.

**Běh sedu je zatím ukázkový**: Spustit načte ručně přepsanou stopu skriptu `1!G;h;$!d` na A, B, C a řekne to zprávou. Celá tahle část je `demoEngine` v [src/debugger/demo.ts](src/debugger/demo.ts); napojení sed.wasm nahradí ji a volání v `useDebugger`, komponenty se nemění.

Co zatím chybí: skutečný sed, převod textu skriptu zpět na dílky (skládačka umí jen dílky → text), automatické ukládání skriptu a vstupu, sdílení odkazem (tlačítko řekne „není napojené“), přesun zón z klávesnice (jde jen myší; roztahování jde i šipkami).

`npm run check` ověří čistou logiku rozhraní (přesun zón, strom dílků, převod na text) v [src/debugger/model.check.ts](src/debugger/model.check.ts).

## Kde co je

| Soubor | Obsah |
|---|---|
| `src/main.tsx`, `src/App.tsx`, `src/routes.ts` | start s routerem; horní lišta a všechny cesty; seznam cest |
| `src/pages/` | jedna stránka = jeden soubor: `GuidePage`, `DebuggerPage`, `PuzzleModal`, `CatalogPage` |
| `src/theme.css` | tokeny (barvy, písmo, tvary, rozestupy, pohyb), písma, reset, fokus, `prefers-reduced-motion` |
| `src/cs.ts` | všechny texty, tabulka příkazů sedu (název, co dělá, parametry) |
| `src/components/` | design systém: prvky bez logiky, jen props pro vzhled a volitelné `onX` |
| `src/components/puzzle/` | dílky skládačky, krabička, plocha, nastavení, okno |
| `src/debugger/` | okno debuggeru složené z prvků: `DebuggerView` a zóny `TopBar`, `ScriptZone`, `InputZone`, `DebuggerZone`, `StepsZone`, `PuzzleSheet`, `AboutSheet`; stav `useDebugger`, tažení `useZoneDrag` a `usePieceDrag`, čistá logika `model.ts` |
| `src/debugger/commands.ts` | příkazy sedu po skupinách (typ `Command`) |
| `src/debugger/sample.ts` | ukázková data pro katalog (vzor, jak má vypadat `DebuggerState` z logiky) |

Pravidla vzhledu jsou v komentářích tokenů a komponent.
