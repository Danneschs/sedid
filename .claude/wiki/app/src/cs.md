# src/cs.ts

All Czech UI texts in one object, plus the sed command table shared by the hero sentence, the puzzle and hints. Many types in [debugger/types.md](debugger/types.md) are derived from the **keys** of this object, so adding a key here adds a union member there.

## Imports
- `type Group` from [components/puzzle/Puzzle.md](components/puzzle/Puzzle.md), `type Command` from [debugger/commands.md](debugger/commands.md) (type-only; `commands.ts` imports `cs` as a value).

## Private helpers
- `plural(n, one, few, many)`: Czech plural — `1` → one, `2..4` → few, else (0, 5+) → many.
- `commands: Record<Command, [name, explain]>`: short Czech name and lowercase explanation (written after `code: `). Full table:

| Cmd | Name | Explain |
|---|---|---|
| s | Nahradit | nahradí text odpovídající vzoru. |
| y | Přepsat znaky | nahradí každý znak z první sady odpovídajícím znakem z druhé. |
| a | Přidat za | na konci cyklu vypíše text za aktuálním řádkem. |
| i | Vložit před | hned vypíše text před aktuálním řádkem. |
| c | Změnit | smaže pattern space a místo něj vypíše text. |
| p | Vypsat | vypíše pattern space. |
| P | Vypsat první řádek | vypíše pattern space do prvního konce řádku. |
| l | Vypsat viditelně | vypíše pattern space s viditelnými netisknutelnými znaky. |
| = | Číslo řádku | vypíše číslo aktuálního řádku vstupu. |
| h | Uložit do hold | zkopíruje pattern space do hold space. |
| H | Přidat do hold | připojí za hold space nový řádek a obsah pattern space. |
| g | Načíst z hold | nahradí pattern space obsahem hold space. |
| G | Připojit z hold | připojí za pattern space nový řádek a obsah hold space. |
| x | Prohodit | prohodí pattern space a hold space. |
| n | Další řádek | vypíše pattern space (bez -n) a načte do něj další řádek. |
| N | Přidat další řádek | připojí za pattern space nový řádek a další řádek vstupu. |
| d | Smazat a další cyklus | smaže pattern space a začne další cyklus. |
| D | Smazat první řádek | smaže pattern space do prvního konce řádku a začne cyklus znovu se zbytkem. |
| q | Konec | vypíše pattern space (bez -n) a skončí. |
| Q | Konec bez výpisu | skončí bez vypsání pattern space. |
| z | Vyprázdnit | vyprázdní pattern space. |
| b | Skočit | skočí na návěští, bez návěští na konec skriptu. |
| t | Skočit po náhradě | skočí, pokud od načtení řádku proběhla náhrada. |
| T | Skočit bez náhrady | skočí, pokud od načtení řádku neproběhla žádná náhrada. |
| : | Návěští | označí místo, kam mohou mířit skoky. |
| r | Vložit soubor | na konci cyklu vypíše obsah souboru. |
| R | Vložit řádek souboru | na konci cyklu vypíše další řádek souboru. |
| w | Zapsat do souboru | zapíše pattern space do souboru. |
| W | Zapsat první řádek | zapíše do souboru pattern space do prvního konce řádku. |
| e | Spustit příkaz | spustí příkaz v simulovaném shellu a vloží jeho výstup. |
| { | Blok příkazů | provede příkazy uvnitř jen na vybraných řádcích. |
| # | Komentář | poznámka pro lidi, sed ji přeskočí. |

- `argLabels: Partial<Record<Command, string[]>>`: parameter field labels in command-syntax order; commands without params are absent.
  - `s`: Hledaný vzor, Náhrada, Příznaky · `y`: Znaky, Nahradit znaky · `a`/`i`/`c`/`#`: Text · `l`: Délka řádku · `q`/`Q`: Návratový kód · `b`/`t`/`T`: Návěští · `:`: Název · `r`/`R`/`w`/`W`: Soubor · `e`: Příkaz.

## Export `cs`

| Key | Content |
|---|---|
| `brand` | `{ mark: 'SED', rest: 'id' }` — brand "SEDid", `mark` in the accent box ([components/Nav.md](components/Nav.md)) |
| `nav` | `label` Sekce aplikace (nav landmark), `guide` Průvodce SEDem, `debugger` Debugger, `puzzle` Skládačka, `share` Sdílet odkazem, `about` O programu |
| `placeholder` | `'Připravujeme.'` — text of sections that do not exist yet |
| `toolbar` | `run` Spustit / `runKey` Ctrl+Enter, `stepping` Krokování, `restart` Od začátku, `stepBack` Krok zpět / `stepBackKey` Shift+F10, `step` Krok / `stepKey` F10, `skipCycle` Přeskoč cyklus, `toBreakpoint` Běž na breakpoint / `toBreakpointKey` F5, `playback` Přehrávání, `play` Přehrát, `pause` Pozastavit, `speed` Rychlost přehrávání |
| `speeds` | `slow` Pomalu, `medium` Středně, `fast` Rychle → type `Speed` |
| `options` | `title` Přepínače, `none` Žádné zapnuté, `encoding` Jak číst znaky |
| `optionLabels` | `[pill label, explanation]` per flag → type `OptionKey`: `n` (-n), `E` (-E), `s` (-s), `z` (-z), `posix` (--posix), `i` (-i), `sandbox` (Bezpečný režim — "Zakázat příkazy e, r a w") |
| `encodings` | `utf8` Znaky UTF-8, `bytes` Bajty → `Encoding` |
| `zones` | `script` Skript, `input` Vstup, `debugger` Debugger, `steps` Kroky → `ZoneId` (key order = zone set) |
| `layout` | `dragZone`, `resizeColumns`, `resizeZones` (drag/resize hints) |
| `scriptModeLabel` / `scriptModes` | `text` Text, `blocks` Bloky, `recipes` Recepty, `library` Knihovna → `ScriptMode` |
| `inputModeLabel` / `inputModes` | `text` Text, `files` Soubory → `InputMode` |
| `outputModeLabel` / `outputModes` | `toStep` Do kroku, `all` Celý → `OutputMode` |
| `script` | `placeholder`, `openPuzzle`, `errorAt(line, message)`, `gotoLine`, `insertRecipe`, `noRecipes`, `loadScript`, `saveScript`, `removeScript`, `emptyLibrary` |
| `input` | `placeholder`, `addFile`, `removeFile`, `noFiles`, `size(bytes)` → `"1 204 B"` (`toLocaleString('cs')`) |
| `hero` | `idle`, `stepOf(step,total)` "Krok X z Y", `line(n)` "Řádek n", `progress`, `read(line)` "Načten řádek N do pattern space.", `skipped` "adresa nesedí, příkaz se přeskočí.", `endCycle` "Konec cyklu.", `changed(pattern, hold)` → leading-space suffix ("Pattern space i hold space se změnily." / "Pattern space se změnil." / "Hold space se změnil." / "") |
| `program` | `title` Program, `empty`, `breakpoint(line)`, `breakpointKey` F9 |
| `state` | `pattern` Pattern space, `hold` Hold space, `changed` změněno, `empty` prázdný |
| `output` | `title` Výstup, `save`, `download`, `nothingYet`, `nothingToStep`, `nothingAtAll` |
| `steps` | `empty`, `cycle(n)`, `count(n)` (pluralized krok/kroky/kroků), `hiddenBefore(n)`, `hiddenAfter(n)` (pluralized), `read(line)`, `endCycle`, `tags` {`pattern`, `hold`, `output` výstup, `skipped` přeskočen} → `StepTag` |
| `notices` | `close`, `rerun` Spustit znovu, `text` → `NoticeCode`: `stale`, `noStorage`, `recipeInserted`, `scriptSaved`, `linkCopied`, `runFailed`, `demo`, `notConnected`, `outputSaved` |
| `about` | `title`, `close`, `text` (3 paragraphs: purpose; "real GNU sed 4.9 compiled to WebAssembly, nothing leaves the browser"; course name), `shortcuts`, `toggleBreakpoint`, `closeWindow`, `deletePiece`, `deleteKey` Delete |
| `puzzle` | `title` Skládačka, `close`, `closeKey` Esc, `palette`, `settings`, `emptyCanvas`, `noSelection`, `dropHere`, `result`, `address`, `addressField`, `addressKinds` {`all` Všechny, `line` Řádek, `range` Rozsah, `pattern` Vzor, `last` Poslední} → `AddressKind`, `up`, `down`, `duplicate`, `remove`, `groups` (`satisfies Record<Group,string>`: edit Úpravy, print Výpis, hold Hold space, flow Tok, jump Skoky, file Soubory, struct Struktura) |
| `commands` | the command table above |
| `argLabels` | the arg-label table above |

Notice texts (exact): `stale` "Vstup se od spuštění změnil. Kroky ukazují starý běh." · `noStorage` "Prohlížeč nedovolil úložiště. Aplikace funguje, ale nic se neuloží." · `demo` "Sed ještě není napojený. Spustit ukazuje ukázkový běh skriptu 1!G;h;$!d na vstupu A, B, C." · `notConnected` "Tohle ještě není napojené." · `outputSaved` "Výstup uložen jako soubor vystup.txt." · `runFailed` "Sed skončil s chybou:" (detail appended).

## Used by
Nearly every component and debugger view; access helpers in [debugger/commands.md](debugger/commands.md); `choices()` turns label maps into options ([debugger/choices.md](debugger/choices.md)).
