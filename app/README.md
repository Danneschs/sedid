# SEDid

Aplikace se sekcemi v horní liště: Průvodce SEDem (`/guide`, zatím prázdný), Debugger (`/debugger`, výchozí) a Skládačka (okno nad stránkou, zatím prázdné). Debugger je zatím jen rozhraní: všechno se dá proklikat, ale sed ještě není napojený a Spustit ukazuje ukázkový běh.

- `npm run dev` → `/` přesměruje na `/debugger`; `/catalog` je katalog design systému (okno s ukázkovými daty a každý prvek zvlášť; jen pro vývoj, do buildu nejde).
- Nasazení: cesty jsou skutečné URL (React Router `BrowserRouter`), server proto musí na každou neznámou cestu vrátit `index.html` (nginx `try_files $uri /index.html`). `npm run dev` a `npm run preview` to dělají samy.
- `npm run build`, `npm run lint`, `npm run check`, `npm run format` (Prettier)

## Jak napojit logiku

Rozhraní je celé řízené dvěma objekty z [src/debugger/state/types.ts](src/debugger/state/types.ts):

- `DebuggerState`: co se má ukázat. Logika posílá data, ne hotové věty: krok je `StepEvent` (`read` / `command` / `endCycle`), zpráva je `Notice` s kódem. Texty z nich skládá rozhraní ([src/debugger/logic/describe.ts](src/debugger/logic/describe.ts), [src/cs.ts](src/cs.ts)).
- `DebuggerActions`: co uživatel udělal (klik, psaní, výběr, tažení).

Stav drží hook [src/debugger/state/useDebugger.ts](src/debugger/state/useDebugger.ts). Akce rozhraní v něm fungují doopravdy: záložky, přepínače, sbalování, přesun a roztahování zón (pamatuje se v prohlížeči), soubory, knihovna, recepty, breakpointy, klávesové zkratky. Skládačka má vlastní stav ([src/puzzle/usePuzzle.ts](src/puzzle/usePuzzle.ts)) a s debuggerem zatím propojená není.

**Běh sedu je zatím ukázkový**: Spustit načte ručně přepsanou stopu skriptu `1!G;h;$!d` na A, B, C a řekne to zprávou. Celá tahle část je `demoEngine` v [src/debugger/state/demo.ts](src/debugger/state/demo.ts); napojení sed.wasm nahradí ji a volání v `useDebugger`, komponenty se nemění.

Co zatím chybí: skutečný sed, převod textu skriptu zpět na dílky (skládačka umí jen dílky → text), automatické ukládání skriptu a vstupu, sdílení odkazem (okno je zatím prázdné), přenos skriptu ze skládačky do debuggeru, přesun zón z klávesnice (jde jen myší; roztahování jde i šipkami).

`npm run check` ověří čistou logiku rozhraní: přesun zón v [src/debugger/logic/model.check.ts](src/debugger/logic/model.check.ts), strom dílků a převod na text v [src/puzzle/model.check.ts](src/puzzle/model.check.ts).

## Kde co je

| Soubor | Obsah |
|---|---|
| `src/main.tsx`, `src/App.tsx`, `src/routes.ts` | start s routerem; všechny cesty; seznam cest |
| `src/Grid.tsx` | obal celé aplikace: horní lišta, místo pro stránku, modální okna |
| `src/pages/` | jedna sekce = jeden soubor: `GuidePage`, `DebuggerPage`, `PuzzleModal`, `AboutModal`, `ShareModal`, `CatalogPage` |
| `src/theme.css` | tokeny (barvy, písmo, tvary, rozestupy, pohyb), písma, reset, fokus, `prefers-reduced-motion` |
| `src/cs.ts` | všechny texty, tabulka příkazů sedu (název, co dělá, parametry) |
| `src/shared/` | co používají aspoň dvě sekce: `components/` (tlačítka, ikony, seznamy, modální okno), `sed/commands.ts` (příkazy sedu po skupinách) |
| `src/puzzle/` | skládačka: dílky, plocha, nastavení, stav `usePuzzle`, čistá logika `model.ts` |
| `src/debugger/` | okno debuggeru: `zones/` (zóny), `components/` (prvky jen pro debugger), `state/` (stav, ukázkový běh, ukázková data pro katalog), `logic/` (přesun zón, texty kroků, zkratky) |

Pravidla vzhledu jsou v komentářích tokenů a komponent.
