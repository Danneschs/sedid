# SEDid

English: [README.md](README.md)

Interaktivní debugger a generátor příkazů jazyka `sed`. Webová aplikace ukazuje krok po kroku, co GNU `sed` dělá s každým řádkem vstupu (pattern space, hold space, skoky, výstup), a umožňuje skládat sed skript z barevných dílků.

Autoři: Daniel Sibolerski, Jan Gabriel Feřstek.

Při vývoji aplikace, psaní testů a přípravě dokumentace byl využit [AI asistent Claude (nástroj Claude Code) společnosti Anthropic](https://claude.com/product/claude-code).

## Struktura repozitáře

| Složka | Obsah |
|---|---|
| `app/` | webová aplikace (React, TypeScript, Vite) |
| `sed-wasm/` | sestavení GNU sed 4.9 do WebAssembly s výpisem kroků pro debugger |
| `documentation/` | dokumentace projektu (LuaLaTeX, `main.tex` + přeložený `main.pdf`) |
| `presentation/` | prezentace (Beamer) |
| `.claude/` | pravidla projektu a wiki s popisem kódu |

## Aplikace (`app/`)

Příkazy se spouští ve složce `app/`:

| Příkaz | Co dělá |
|---|---|
| `npm install` | nainstaluje závislosti |
| `npm run dev` | vývojový server |
| `npm run build` | kontrola typů a produkční build do `dist/`; přidá `dist/licenses.txt` (licence knihoven a fontů + GPL) a `dist/source.tar.gz` (zdrojový kód z posledního commitu, proto nasazovat jen z čistého commitu) |
| `npm run preview` | spustí sestavený build |
| `npm test` | spustí testy (Vitest) |
| `npm run lint` | lint (oxlint) |
| `npm run format` | formátování (Prettier) |

| Soubor / složka v `app/src/` | Obsah |
|---|---|
| `main.tsx`, `App.tsx`, `routes.ts` | start aplikace s routerem, všechny cesty, seznam cest |
| `Grid.tsx` | obal celé aplikace: horní lišta se sekcemi, místo pro stránku, modální okna |
| `pages/` | jedna sekce = jeden soubor: Průvodce, Debugger, Skládačka, O programu, Sdílet odkazem, Prohlídka |
| `theme.css` | design tokeny (barvy, písmo, tvary, rozestupy, pohyb), písma, reset, fokus |
| `cs.ts`, `en.ts` | všechny texty rozhraní česky a anglicky (přepínač CZ/EN v horní liště), tabulka příkazů sedu |
| `shared/` | co používají aspoň dvě sekce: obecné komponenty (`components/ui/`), jazyk, uložené záložky a odkazy na sdílení, barevný režim |
| `shared/sed/` | přeložený GNU sed (`sed.wasm`, `sed.mjs`) a jeho běh: rozdělení příkazu, čtení záznamu, kroky, vysvětlení příkazů a regulárních výrazů |
| `debugger/` | debugger: stav a logika, terminál, soubory, panely krokování |
| `guide/` | průvodce: lekce, přehrávač ukázek, příručka |
| `puzzle/` | skládačka: bloky Blockly, bloky → skript, skript → bloky |
| `tour/` | interaktivní prohlídka aplikace |

## GNU sed ve WebAssembly (`sed-wasm/`)

`app/src/shared/sed/sed.wasm` a `sed.mjs` jsou přeložený GNU sed. Jsou v repozitáři, takže build aplikace nepotřebuje Emscripten.

- `build.sh` stáhne `sed-4.9.tar.xz` z ftp.gnu.org, aplikuje `trace.patch`, přeloží sed Emscriptenem v kontejneru (potřeba `podman` nebo `docker` a `curl`) a výsledek zkopíruje do `app/src/shared/sed/`.
- `trace.patch` upravuje `sed/execute.c` a `sed/compile.c` (jména návěští): při nastavené proměnné `SED_TRACE=<limit kroků>` sed vypisuje do stdout po každém kroku záznam ve formátu JSON (příkaz, zda byl přeskočen, pattern a hold space). Bez proměnné se chová jako původní sed.
- Patch se aplikuje jen na čerstvě stažené zdrojáky. Po úpravě patche je potřeba smazat `sed-wasm/sed-4.9/` a spustit `build.sh` znovu.

## Licence

© 2026 Daniel Sibolerski, Jan Gabriel Feřstek. SEDid je svobodný software pod licencí GNU General Public License verze 3 nebo novější (GPL-3.0-or-later) a je poskytován bez jakékoli záruky. Obsahuje upravený GNU sed 4.9 (© Free Software Foundation). Licence knihoven, fontů a plný text GPL jsou v souboru licenses.txt.

Vysvětlení příkazů a regulárních výrazů vychází z [manuálu GNU sedu](https://www.gnu.org/software/sed/manual/).

- Plný text licence: [LICENSE](LICENSE).
- Na webu aplikace, ve stejné složce jako aplikace: `licenses.txt` (licence knihoven a fontů, plný text GPL) a `source.tar.gz` (zdrojový kód nasazené verze).
- Repozitář: https://github.com/Danneschs/sedid
- Jak vznikne upravený sed (`sed.wasm`, `sed.mjs`), viz [GNU sed ve WebAssembly](#gnu-sed-ve-webassembly-sed-wasm).
