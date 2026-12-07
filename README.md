# SEDid

Interaktivní debugger a generátor příkazů jazyka `sed`. Webová aplikace ukazuje krok po kroku, co GNU `sed` dělá s každým řádkem vstupu (pattern space, hold space, skoky, výstup), a umožňuje skládat sed skript z barevných dílků.

Autoři: Daniel Sibolerski, Jan Gabriel Feřstek.

## Struktura repozitáře

| Složka | Obsah |
|---|---|
| `app/` | webová aplikace (React, TypeScript, Vite) |
| `sed-wasm/` | sestavení GNU sed 4.9 do WebAssembly s výpisem kroků pro debugger |
| `pres1/` | prezentace (Beamer) |
| `.claude/` | pravidla projektu a wiki s popisem kódu |

## Aplikace (`app/`)

Příkazy se spouští ve složce `app/`:

| Příkaz | Co dělá |
|---|---|
| `npm install` | nainstaluje závislosti |
| `npm run dev` | vývojový server |
| `npm run build` | kontrola typů a produkční build do `dist/` |
| `npm run preview` | spustí sestavený build |
| `npm test` | spustí testy (Vitest) |
| `npm run lint` | lint (oxlint) |
| `npm run format` | formátování (Prettier) |

| Soubor / složka v `app/src/` | Obsah |
|---|---|
| `main.tsx`, `App.tsx`, `routes.ts` | start aplikace s routerem, všechny cesty, seznam cest |
| `Grid.tsx` | obal celé aplikace: horní lišta se sekcemi, místo pro stránku, modální okna |
| `pages/` | jedna sekce = jeden soubor: Průvodce, Debugger, Skládačka, O programu, Sdílet odkazem |
| `theme.css` | design tokeny (barvy, písmo, tvary, rozestupy, pohyb), písma, reset, fokus |
| `cs.ts` | všechny české texty rozhraní, tabulka příkazů sedu |
| `shared/` | co používají aspoň dvě sekce: komponenty (tlačítko s ikonou, ikony, seznam zkratek, modální okno), příkazy sedu po skupinách |
| `shared/sed/` | přeložený GNU sed (`sed.wasm`, `sed.mjs`) a jeho typy |

## GNU sed ve WebAssembly (`sed-wasm/`)

`app/src/shared/sed/sed.wasm` a `sed.mjs` jsou přeložený GNU sed. Jsou v repozitáři, takže build aplikace nepotřebuje Emscripten.

- `build.sh` stáhne `sed-4.9.tar.xz` z ftp.gnu.org, aplikuje `trace.patch`, přeloží sed Emscriptenem v kontejneru (potřeba `podman` nebo `docker` a `curl`) a výsledek zkopíruje do `app/src/shared/sed/`.
- `trace.patch` upravuje `sed/execute.c` a `sed/compile.c` (jména návěští): při nastavené proměnné `SED_TRACE=<limit kroků>` sed vypisuje do stdout po každém kroku záznam ve formátu JSON (příkaz, zda byl přeskočen, pattern a hold space). Bez proměnné se chová jako původní sed.
- Patch se aplikuje jen na čerstvě stažené zdrojáky. Po úpravě patche je potřeba smazat `sed-wasm/sed-4.9/` a spustit `build.sh` znovu.

## Licence

SEDid je svobodný software pod licencí GNU General Public License verze 3 nebo novější (GPL-3.0-or-later), viz [LICENSE](LICENSE).

Soubory `app/src/shared/sed/sed.wasm` a `sed.mjs` obsahují **upravený** GNU sed 4.9, © Free Software Foundation, Inc., licence GPL-3.0-or-later. Úprava (výpis kroků pro debugger, 2026) je v `sed-wasm/trace.patch`. Odpovídající zdrojový kód: původní zdrojáky https://ftp.gnu.org/gnu/sed/sed-4.9.tar.xz, na které se aplikuje `sed-wasm/trace.patch` a které sestaví `sed-wasm/build.sh`.
