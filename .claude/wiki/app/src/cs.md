# src/cs.ts

All Czech UI texts in one object, plus the sed command table (names, explanations, argument labels). Its shape is the type `Texts`, which the English texts ([en.md](en.md)) follow; components read the texts of the current language with `useTexts()` ([shared/lang.md](shared/lang.md)), so `cs.x` elsewhere in the wiki means key `x` of the current texts. Texts cover the debugger, puzzle, guide, modals and notices. Most puzzle texts (except `title`, `close`, `loading`, `loadFailed`, `resizePalette`, `result`, `copy`, `copied`, `copyFailed`, `copyLink`, `copyLinkFailed`, `linkTooLarge`, `invalid`, `options`, `import`, `flags`, `jumpToEnd`, `except`, `extras`), notices (except `text.runFailed`, shown by the Terminal), `optionLabels`, `output` (except `nothingToStep`) and most of `zones` are not shown by any code yet.

## Imports
- `type Command`, `type Group` from [shared/sed/commands.md](shared/sed/commands.md) (type-only; `commands.ts` imports `cs` as a value).
- `type DebugCommand`, `type SedFile` from [shared/sed/types.md](shared/sed/types.md) (type-only).
- `type ShellError` from [shared/sed/shell.md](shared/sed/shell.md) (type-only; `terminal.refusals` must have a text for every code).
- `type FileNameError` from [debugger/types.md](debugger/types.md) (type-only; `files.errors` must have a text for every code).

## Private helpers
- `plural(n, one, few, many)`: Czech plural — `1` → one, `2..4` → few, else (0, 5+) → many.
- `debugCommands: Record<"}", [name, explain]>`: the command only the debugger shows: `}` Konec bloku / "uzavře blok příkazů." Exported in `cs`.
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
| F | Jméno souboru | vypíše jméno aktuálního vstupního souboru. |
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
| e | Spustit příkaz | spustil by příkaz v shellu a vložil jeho výstup; SEDid shell nemá, vloží místo něj $(příkaz). |
| { | Blok příkazů | provede příkazy uvnitř jen na vybraných řádcích. |
| # | Komentář | poznámka pro lidi, sed ji přeskočí. |
| v | Kontrola verze | nic nedělá; skončí chybou, pokud sed nepodporuje rozšíření GNU. |

- `argLabels` (`satisfies Partial<Record<Command, Record<string, string>>>`, so keys stay typed): parameter labels by param key = the keys of the puzzle block specs ([puzzle/blockSpecs.md](puzzle/blockSpecs.md)); commands without params are absent.
  - `s`: `pattern` Hledaný vzor, `replacement` Náhrada, `flags` Příznaky · `y`: `source` Znaky, `target` Nahradit znaky · `a`/`i`/`c`/`#`: `text` Text · `l`: `width` Délka řádku · `q`/`Q`: `exitCode` Návratový kód · `b`/`t`/`T`: `label` Návěští · `:`: `name` Název · `r`/`R`/`w`/`W`: `file` Soubor · `e`: `command` Příkaz · `v`: `version` Verze. Not every key is the block spec's param key: `l`/`q`/`Q` blocks use param key `n` with these labels.
- `refExamples: Partial<Record<Command, RefExample>>`: the command reference examples, exported as `cs.guide.reference.examples` (see below).

## Export `type Texts`
`typeof cs`: the shape every language's texts must have. `cs` is not `as const`, so string values are plain `string` (functions keep their signatures; `hero.changed` is annotated `: string` for that reason).

## Export `cs`

| Key | Content |
|---|---|
| `brand` | `{ mark: 'SED', rest: 'id' }` — brand "SEDid", `mark` in the accent box ([Grid.md](Grid.md)) |
| `lang` | the navbar language switch ([Grid.md](Grid.md)): `label` "Jazyk" (group label), `cs` "CZ", `en` "EN" (option labels) |
| `nav` | `label` Sekce aplikace (nav landmark), `guide` Průvodce SEDem, `debugger` Debugger, `puzzle` Skládačka, `share` Sdílet odkazem, `about` O programu, `toLight` Světlý režim / `toDark` Tmavý režim (color scheme switch, names the scheme a click switches to) |
| `tour` | the app tour ([tour/](tour/stops.md)): `title` Prohlídka aplikace, `close`, `text` of the choice modal, `scopes` (`TourScope` → name, what is in it), `offer` (`title`, `text`, `start`, `dismiss` of the first-visit card), `position(n, total)` "3 z 19", `skip` Ukončit, `back`, `next`, `done`, `command` = the example `sed '/kočka/{h;s/kočka/pes/;G}' vstup.txt` (runs on `startFiles`), `finale` (`before`, `command`, `after`: the caption of the [fireworks](tour/components/Fireworks.md), sed je těžký → `s/těžký/hračka/` → sed je hračka), `stops` (`StopId` → title, text of the bubble) |
| `placeholder` | `'Připravujeme.'` — text of sections that do not exist yet |
| `share` | share modal: `text` 'Odkaz otevře debugger s tvými soubory a výpisem terminálu a spustí v něm poslední příkaz. Data jsou přímo v odkazu, na žádný server se neposílají.', `link` 'Odkaz ke sdílení' (field label), `copy` 'Kopírovat', `copied` 'Zkopírováno', `copyFailed` 'Prohlížeč kopírování nedovolil. Označ odkaz a zkopíruj ho ručně (Ctrl+C).', `withoutLog` 'Výpis terminálu se do odkazu nevešel, odkaz nese jen soubory a poslední příkaz.' (under the link), `tooLarge(mb)` → 'Soubory jsou na odkaz příliš velké: odkaz unese nejvýš {mb} MB textu. Zmenši je, nebo je pošli jinak.' (instead of the link), `opened.tooLargeTitle` 'Odkaz je příliš velký' and `opened.tooLarge(mb)` → 'Data v odkazu mají po rozbalení víc než {mb} MB, proto se neotevřela. Máš tu své uložené soubory.' (debugger idle panel) |
| `tryInDebugger` | `'Vyzkoušet v debuggeru'` — label of the shared [TryButton](shared/components/TryButton.md) |
| `toPuzzle` | `'Do skládačky'` — label of the shared [PuzzleButton](shared/components/PuzzleButton.md) (guide examples, debugger run) |
| `terminal` | `title` Terminál, `keys` "Enter spustí · Shift+Enter nový řádek · Tab doplní", `clear` "Vymazat" (the clear button), `copy` "Kopírovat" / `copied` "Zkopírováno" (the button that copies the terminal as text and its label after a copy), `example` "Napiš příkaz sed, třeba: sed 's/kočka/pes/' vstup.txt", `prompt` "Příkaz sed" (aria-label of the prompt), `stepping(step, total)` → "krok N z M", `refusals` (`satisfies Record<ShellError, string>`, table below), `notices`: `limit(n)` / `tooLarge(n)` (n = steps recorded, `toLocaleString("cs")`, "po 1 kroku" / "po N krocích") and `noInput` (texts below), `shell` "SEDid nemá shell: místo výstupu příkazů e je zástupný text $(příkaz)." (under a run with `e` or `s///e`) |
| `files` | `title` "Vstupní soubory" (title of the files panel), `label` Soubory, `add` Soubor, `open` Otevřít, `lines(n)` → "1 řádek" / "3 řádky" / "5 řádků", `empty` prázdný, `rename` "Nové jméno souboru" (label of the rename field), `errors` (`satisfies Record<FileNameError, string>`: `empty` "Jméno nesmí být prázdné.", `slash` "Jméno nesmí obsahovat / ani být . nebo ..", `taken` "Soubor s tímto jménem už existuje.") |
| `startFiles` | `satisfies SedFile[]`: tabs of the first visit (no saved tabs): one file `vstup.txt` with `kočka leží na okně` / `pes spí na gauči` / `kočka a pes` (final newline), so `terminal.example` works on it. Used by [DebuggerPage](pages/DebuggerPage.md) and [PuzzleModal](pages/PuzzleModal.md) |
| `idle` | debugger before the first run: `title` "Zatím nic neběželo", `text` "Napiš příkaz do terminálu a stiskni Enter. Tady pak uvidíš kroky, pattern a hold space." |
| `opening` | [OpenFilesDialog](debugger/components/OpenFilesDialog.md): `title` "Otevřít soubory", `refused` "Tyto soubory se nenačetly:", `refusals` (`satisfies Record<OpenRefusal, (mb: number) => string>`: `tooLarge(mb)` "větší než {mb} MB", `unreadable()` "prohlížeč je nedokázal přečíst"), `taken` "Soubory s těmito jmény už jsou otevřené. Nahradit jejich obsah?", `replace` Nahradit, `keep` "Ponechat původní" |
| `toolbar` | `run` Spustit / `runKey` Ctrl+Enter, `running` "Sed běží…" (the run button while a run is in progress), `stepping` Krokování, `restart` Od začátku, `stepBack` Krok zpět / `stepBackKey` Shift+F10, `step` Krok / `stepKey` F10, `skipCycle` Přeskoč cyklus, `toBreakpoint` Běž na breakpoint / `toBreakpointKey` F5, `playback` Přehrávání, `play` Přehrát, `pause` Pozastavit, `speed` Rychlost přehrávání, `speedValue(n)` "{n} krok/kroky/kroků za sekundu" (slider value text), `cyclesHint` "Každý úsek je jeden cyklus: sed v něm zpracuje jeden řádek vstupu." |
| `optionLabels` | `[pill label, explanation]` per flag: `n` (-n), `E` (-E), `s` (-s), `z` (-z), `posix` (--posix), `i` (-i), `sandbox` (Bezpečný režim — "Zakázat příkazy e, r a w") |
| `zones` | `script` Skript, `input` Vstup, `debugger` Debugger, `steps` Kroky |
| `describe` | words of a described command for [describeText](shared/describeText.md): `quote` „…“, `text(q)` "text „…“", `char(q)` "znak „…“", `empty`, `any` "libovolný znak", `newline`, `start`, `end`, `atStart`, `atEnd`, `wholeLine`, `firstChar` "první znak řádku", `lastChar`, `then` ", za ním ", `or` " nebo ", `set(items, negated)` "jeden ze znaků …" / "jeden znak kromě …", `classes` (POSIX class names: digit číslice, alpha písmeno, alnum, upper, lower, space, blank, punct, xdigit, cntrl, graph, print), `escapes` (GNU regex escapes keyed as written: `\b` hranice slova, `\B`, `\<` začátek slova, `\>`, `\w` znak slova, `\W`, `\s`, `\S`, `` \` `` začátek textu, `\'`), `repeat(what, min, max)` ("(libovolněkrát, i vůbec)", "(jednou nebo víckrát)", "(aspoň m×)", "(nepovinně)", "(m×)", "(m až n×)"), `group(n, inner)`, `backref(n)` "totéž co skupina n", `lastRegex`, `subst(what, change, broken)` "… se …", with `broken` "…\nse …" (line break before what happens, for a long regex), `remove` "smaže", `replaceText(q)`, `replaceParts(list)`, `plus`, `match` "celá shoda", `groupRef(n)`, `icase`, `first` " (jen první výskyt na řádku)", `every`, `nth(n)`, `nthOnward(n)` " (od n. výskytu dál)", `print`, `address(what, negated)` "Na řádcích, kde (ne)je …", `translate(from, to, pairs)` |
| `panel` | collapse toggle of [Panel](shared/components/ui/Panel.md): `collapse(name)` "Sbalit panel {name}", `expand(name)` "Rozbalit panel {name}" |
| `input` | `placeholder`, `addFile`, `openFile` "Otevřít soubory z počítače" (title of Otevřít), `removeFile`, `noFiles`, `size(bytes)` → `"1 204 B"` (`toLocaleString('cs')`) |
| `hero` | `readLine(where)` "Načtený řádek ({where}):" or "Načtený řádek:" for `null` (the step card while the files panel is collapsed), `stepOf(step,total)` "Krok X z Y", `cycleOf(cycle,total)` "cyklus X z Y", `line(n)` "Řádek n", `progress`, `read(line)` "Načten řádek N do pattern space.", `skipped` "adresa nesedí, příkaz se přeskočí.", `noNextLine` {`printed` "další řádek už není, sed proto vypíše pattern space a ukončí cyklus. Zbytek skriptu se neprovede.", `silent` "další řádek už není, sed proto ukončí cyklus bez výpisu. Zbytek skriptu se neprovede."} (replaces the explanation of an `n`/`N` step with `noNextLine`), `endCycle` "Konec cyklu.", `changed(pattern, hold)` → leading-space suffix ("Pattern space i hold space se změnily." / "Pattern space se změnil." / "Hold space se změnil." / ""), `printed` "Vypsáno na výstup:" (before what the step printed, debugger step card) |
| `program` | `title` Program, `subtitle` "jak ho rozebral sed", `empty`, `breakpoint(code)` "Breakpoint u {code}", `breakpointKey` F9, `toEnd` "konec", `jump(target)` "Skočí na {target}", `outcome` (under an s row of [Program](debugger/components/Program.md)): `tags` (`satisfies Record<Outcome["kind"], string>`: `replaced` "nahrazeno", `unchanged` "beze změny", `skipped` "přeskočen"), `skippedWhy` "adresa nesedí" |
| `state` | `pattern` Pattern space, `hold` Hold space, `changed` změněno, `empty` prázdný |
| `output` | `title` Výstup, `save`, `download`, `nothingYet`, `nothingToStep`, `nothingAtAll` |
| `steps` | `empty`, `cycle(n)`, `count(n)` (pluralized krok/kroky/kroků), `hiddenBefore(n)`, `hiddenAfter(n)` (pluralized), `read(line)`, `endCycle`, `tags` {`pattern`, `hold`, `output` výstup, `skipped` přeskočen} |
| `notices` | `close`, `rerun` Spustit znovu, `text`, notice codes: `stale`, `noStorage`, `linkCopied`, `runFailed`, `outputSaved` |
| `about` | `title`, `close`, `text` (3 paragraphs: purpose; "real GNU sed 4.9 compiled to WebAssembly, nothing leaves the browser"; course name), `version` {`official(tag)` "Verze {tag}", `dev` "Vývojová verze (neoficiální)"}, `shortcuts`, `toggleBreakpoint`, `closeWindow`, `deletePiece`, `deleteKey` Delete, `license` {`title` Licence, `text` "© 2026 Daniel Sibolerski, Jan Gabriel Feřstek. SEDid je svobodný software pod licencí GNU General Public License verze 3 nebo novější (GPL-3.0-or-later) a je poskytován bez jakékoli záruky. Obsahuje upravený GNU sed 4.9 (© Free Software Foundation). Licence knihoven, fontů a plný text GPL jsou v souboru licenses.txt.", `licenses` "Licence knihoven a fontů", `source` "Zdrojový kód (source.tar.gz)", `repo` "Repozitář na GitHubu", `manual` ["Vysvětlení příkazů a regulárních výrazů vychází z ", "manuálu GNU sedu", "."] (text before the link, the link, the end; [AboutModal](pages/AboutModal.md))} ([AboutModal](pages/AboutModal.md)) |
| `puzzle` | `title` Skládačka, `close`, `closeKey` Esc, `loading` ("Načítám skládačku…"), `loadFailed` ("Skládačku se nepodařilo načíst. Zkontroluj připojení k internetu a obnov stránku."), `palette`, `resizePalette` ("Změnit šířku krabičky dílků"), `settings`, `noSelection`, `dropHere`, `result` ("Výsledný skript"), `copy` ("Kopírovat příkaz"), `copied` ("Zkopírováno"), `copyFailed` ("Prohlížeč kopírování nedovolil. Označ příkaz a zkopíruj ho ručně (Ctrl+C)."), `copyLink` ('Kopírovat odkaz', copies a link that opens the puzzle with the same blocks), `copyLinkFailed` ('Prohlížeč kopírování nedovolil. Zkopíruj odkaz ručně:', before the link shown for copying by hand), `linkTooLarge(mb)` → 'Příkaz je na odkaz příliš dlouhý (víc než {mb} MB).', `invalid` ("Tento skript sed nepřijme:", before sed's own message), `options` (after the option code on the puzzle's checkboxes: `quiet` 'nevypisovat řádky automaticky' (-n), `extended` 'rozšířené regulární výrazy' (-E)), `import` (the import row of [PuzzleModal](pages/PuzzleModal.md): `open` 'Z příkazu sed…', `label` 'Příkaz sed nebo skript', `submit` 'Převést na bloky', `cancel` 'Zrušit', `option(option)` "Volbu {option} skládačka neumí.", `noScript` 'V příkazu chybí skript.', `brokenLink` 'Odkaz na skládačku je poškozený nebo příliš velký.', `dropped(options)` → 'Vynecháno: {options} (na bloky nemají vliv, k příkazu je přidej ručně).'), `flags` (flags popup of `s`; for a pattern address its `i` and `m` texts, shown as `I` and `M`: `g` 'všechny výskyty na řádku', `i` 'nerozlišovat velká a malá písmena', `p` 'vypsat řádek, když se nahradilo', `m` '^ a $ i u řádků uvnitř', `e` 'spustit výsledek jako příkaz', `nth` 'jen N-tý výskyt'), `jumpToEnd` ('na konec skriptu', jump menu item without a label), `except` ('kromě', the checkbox of an address block: inner blocks run on every line except the addressed ones, `!`), `extras` (blocks that are not one sed command: addresses and custom code, [puzzle/blockSpecs](puzzle/blockSpecs.md)): `line` {`name` 'Na řádku', `explain` 'bloky uvnitř se spustí jen na řádku s tímto číslem', `number` 'Číslo'}, `range` {`name` 'Na řádcích', `explain` 'bloky uvnitř se spustí na řádcích od–do ($ je poslední řádek)', `from` 'Od', `to` 'Do'}, `pattern` {`name` 'Na řádcích se vzorem', `explain` 'bloky uvnitř se spustí jen na řádcích, kde se najde vzor', `pattern` 'Vzor'}, `last` {`name` 'Na posledním řádku', `explain` 'bloky uvnitř se spustí jen na posledním řádku'}, `raw` {`name` 'Vlastní kód', `explain` 'kus skriptu, který bloky neumí; zapíše se tak, jak je', `code` 'Kód'}, `up`, `down`, `duplicate`, `remove`, `groups` (`satisfies Record<Group,string>`: edit Úpravy, print Výpis, hold Hold space, flow Tok, jump Skoky, file Soubory, struct Struktura) |
| `commands` | the command table above |
| `debugCommands` | the debugger-only command above |
| `argLabels` | the arg-label table above |
| `guide` (last key) | `exampleFile` "vstup.txt" (the file every lesson and reference example reads; [useExample](guide/useExample.md), [GuidePage](pages/GuidePage.md)), `menu` {`lessons` Lekce, `reference` Příručka, `toggle` Obsah}, `lessonOf(n,total)` "Lekce n z total", `next(title)` "Další: title", `player` (texts of the [Player](guide/components/Player.md): `command` Příkaz, `program` Skript, `input` Vstup, `output` Výstup, `start` "sed zatím nic nenačetl.", `endPrinted` "Konec cyklu: sed vypíše pattern space na výstup.", `endSilent` "Konec cyklu: nic se nevypíše.", button labels `first` Na začátek, `prev` Krok zpět, `play` Přehrát, `pause` Pozastavit, `next` Krok, `failed` "Ukázku se nepodařilo spustit."), `remember` Co si zapamatovat, `topics` (`satisfies Record<RefTopic,string>`: Spuštění a přepínače, Adresy, Příkazy, Příkaz s a příznaky, Regulární výrazy), `lessons` (`satisfies Lesson[]`, 8 lessons, see the table below; titles may contain `code` marks; each lesson has 2–5 paragraphs, 1–2 examples and one remember box; every example's `input` is `kočka leží na okně` / `pes spí na gauči` / `kočka a pes` (with final newline); checked by [guide.test](../tests/guide.test.md)), `reference` {`intro` per topic, `options`, `addresses`, `sFlags`, `sReplacement`: `RefRow[]`, `regex`: [bre, ere, explain][], `classes`, `headings`, `syntax`: Record<Command,string> (command lines, e.g. `s/vzor/náhrada/příznaky`, `F`, `v [verze]`), `examples`: Partial<Record<Command,RefExample>> (the module constant `refExamples`, declared with that type so a key that is not a command fails the build; all but r, R, w, W, e; output generated by GNU sed 4.9; the `l` one is ASCII only), `source`, `sourceLink`}; texts use `code` marks |

`guide.lessons` (paragraph and box texts not copied here; Czech, `code`/`**bold**` marks):

| # | Title | Teaches (paragraphs) | Examples (steps) |
|---|---|---|---|
| 1 | Jak sed čte vstup | cycle, pattern space, autoprint, `sed 'skript' soubor`, diff colours of the player | `sed 's/kočka/pes/' vstup.txt` (9) |
| 2 | Výpis a `-n` | `p`, `-n`, address preview, `=`, `l` (octal codes for non-ASCII) | `sed p vstup.txt` (9); `sed -n '/pes/p' vstup.txt` (9) |
| 3 | Adresy | number, `$`, `/vzor/`, ranges `2,3` and `/kočka/,/pes/`, `!`, `d` preview | `sed 2d vstup.txt` (9); `sed '/kočka/!d' vstup.txt` (9) |
| 4 | Nahrazování `s` | regex, replacement, `g`, `&`, `\1`–`\9`, `-E`, the player highlights changed characters only | `sed 's/a/A/g' vstup.txt` (9); `sed -E 's/([^ ]+) ([^ ]+)/\2 \1/' vstup.txt` (9) |
| 5 | Mazání a úpravy textu | `d`, `i`, `a`, `c` (text flies from the chip), one-line GNU form vs. POSIX `i\`, `y` | `sed '1i Zvířata:' vstup.txt` (9); `sed 'y/ao/AO/' vstup.txt` (9) |
| 6 | Víc řádků najednou | `N` (↵ in the player, `\n` in regex; at the last line GNU sed prints and quits), `n`, `P`, `D` | `sed 'N;s/\n/ + /' vstup.txt` (7); `sed 'n;d' vstup.txt` (7) |
| 7 | Hold space | `h`, `H`, `g`, `G`, `x`, leading empty line after the first `H`, reversing a file | `sed '1!G;h;$!d' vstup.txt` (15) |
| 8 | Skoky a smyčky | `:`, `b` with and without label, loops, `t`, `T` (in text: `:a;s/([^()]*)//;ta`) | `sed ':a;N;$!ba;s/\n/, /g' vstup.txt` (9); `sed '/pes/b;s/$/ !/' vstup.txt` (10) |

`terminal.refusals` (exact):

| Code | Text |
|---|---|
| `empty` | Prázdný příkaz. Napiš příkaz sed. |
| `unclosedQuote` | Chybí uzavírací apostrof nebo uvozovky. |
| `notSed` | Tady se spouští jen sed: příkaz musí začínat slovem sed. |
| `operator` | Terminál není shell: roury, přesměrování, ;, &, závorky ani víc příkazů za sebou nepodporuje. Spusť jeden příkaz sed. |
| `variable` | Proměnné shellu ($…) terminál nerozvíjí. Dej skript do apostrofů, třeba sed 's/$/!/'. |
| `expansion` | Rozvinutí shellu ($'…', ~, {a,b}) terminál neprovádí. Dej skript do apostrofů. |
| `trailingBackslash` | Příkaz končí zpětným lomítkem, chybí pokračování. |

`terminal.notices` (exact): `limit(n)` "Sed zastaven po N krocích (limit kroků, asi nekonečná smyčka). Kroky do té doby si můžeš projít." · `tooLarge(n)` "Sed zastaven po N krocích: vypsal příliš mnoho dat. Kroky do té doby si můžeš projít." · `noInput` "Sed nenačetl žádný řádek vstupu, není co krokovat. Bez jména souboru dostane prázdný vstup."

Notice texts (exact): `stale` "Vstup se od spuštění změnil. Kroky ukazují starý běh." · `noStorage` "Prohlížeč nedovolil úložiště. Aplikace funguje, ale nic se neuloží." · `outputSaved` "Výstup uložen jako soubor vystup.txt." · `runFailed` "Sed skončil s chybou:" (detail appended).

## Used by
Through `texts`/`useTexts()` of [shared/lang.md](shared/lang.md) (the only value import): [Grid.md](Grid.md) and the pages in `pages/` (navbar texts, modal titles, `placeholder`, `idle`, About text and shortcuts); the debugger components in `debugger/components/` (`toolbar`, `terminal`, `files`, `input`, `hero`, `program`, `state`, `output.nothingToStep`, `notices.text.runFailed`, `steps`, `zones.steps`); [Panel](shared/components/ui/Panel.md) (`panel`); [shared/sed/types.md](shared/sed/types.md) derives `StepTag` from `steps.tags` (type-only); `type Texts` is imported by [en.md](en.md), [shared/lang.md](shared/lang.md), [shared/sed/commands.md](shared/sed/commands.md) (access helpers) and [puzzle/blockSpec.md](puzzle/blockSpec.md).
