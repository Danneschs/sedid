# Debugger SEDid: funkčnost

Datum: 2026-12-06 · větev `debugger` · navazuje na [návrh UI](2026-12-06-debugger-ui-design.md)

## Účel

UI debuggeru je hotové a kreslí se z ukázkových dat (`app/src/debugger/sample.ts`). Tahle etapa ho napojí na skutečný GNU sed (`sed-wasm`):

- příkaz napsaný v terminálu se spustí;
- z trace vznikne seznam kroků;
- krokování, breakpointy a přehrávání budou fungovat;
- soubory v záložkách se dají přidat, přejmenovat a smazat;
- `-i` a `w` zapisují do záložek.

Projekt se obhajuje v předmětu FJP. Jádro obhajoby je lexer příkazové řádky a převod trace na kroky. Obojí proto musí být čisté funkce s testy.

## Cíle

- **Spuštění:** Enter v terminálu nebo Spustit (Ctrl+Enter) spustí příkaz z promptu. V terminálu přibude záznam s příkazem, výstupem sedu a chybou sedu.
- **Kde se běh zastaví:** po spuštění se debugger zastaví na prvním breakpointu. Bez breakpointů se zastaví na posledním kroku, takže v terminálu je hned celý výstup.
- **Ovládací lišta:**
  - Od začátku, Krok zpět, Krok, Přeskoč cyklus, Běž na breakpoint;
  - Přehrát/Pozastavit se třemi rychlostmi;
  - posuvník kroků.

  Všechno funguje i klávesovými zkratkami z `cs.toolbar`.
- **Pravý sloupec ukazuje aktuální krok:**
  - karta kroku (vysvětlivka, pattern, hold, značka „změněno“);
  - Program se zvýrazněným příkazem;
  - Kroky po cyklech, aktuální cyklus rozbalený.
- **Terminál** u krokovaného běhu ukazuje výstup jen do aktuálního kroku.
- **Editor souboru** zvýrazní řádek vstupu, který sed právě zpracovává.
- **Breakpointy** se přepínají v panelu Program nebo klávesou F9 na aktuálním příkazu.
- **Soubory:**
  - přidat, přejmenovat, smazat;
  - `-i` přepíše záložku, `w` vytvoří nebo přepíše záložku.
- **Změna vstupu po běhu:** když uživatel po běhu změní soubor, objeví se upozornění „Vstup se od spuštění změnil…“ s tlačítkem Spustit znovu.
- **Limit kroků:** nekonečná smyčka skončí na limitu. Uživatel to uvidí v terminálu a kroky do limitu si může projít.

## Necíle (teď ne)

- **Zvýraznění shody u `s` a příznak náhrady pro `t`/`T`:** potřebuje další data v trace.
- **Sdílení odkazem, Skládačka, ukládání do prohlížeče:** jsou to samostatné sekce.
- **Standardní vstup:** sed tu čte prázdný vstup. Kdo nezadá soubor, dostane nápovědu.
- **Web Worker:** viz rozhodnutí 2.
- **Uložení nebo stažení výstupu** (texty `cs.output.save`/`download` zůstávají nevyužité).

## Anti-cíle

- **Terminál nepředstírá shell.** Roury, přesměrování, `;`, `&&`, proměnné a další příkazy hlásí srozumitelnou chybou. Tichá jiná interpretace je horší než chyba.
- **Kroky musí odpovídat tomu, co sed opravdu dělá.** Tam, kde trace kreslí zavádějící stav (viz pravidlo 6), převod stav opraví podle sémantiky sedu a v kódu to zdůvodní.
- **Žádná logika v komponentách.** Komponenty zůstávají vizuální, stav drží hook stránky.

## Omezení z projektu

- Pravidla z `.claude/CLAUDE.md` jsou popsaná v návrhu UI, sekce „Omezení z projektu“.
- Logika posílá kódy (druh chyby, druh upozornění), ne věty. Text skládá UI z `cs.ts`.
- Výjimkou je chybová hláška sedu. Je to výstup programu a zobrazí se tak, jak ji sed vypsal, stejně jako ve skutečném terminálu.
- `shared/sed/commands.ts` a `cs.ts` mění Daneš na větvi `puzzle`. Typ `Command` se odvozuje z palety Skládačky, takže do něj nepřidáváme příkazy, které Skládačka nemá (`}`, `F`). Debugger si je řeší po svém (rozhodnutí 13).

## Co ukázaly skutečné běhy sed-wasm

Ověřeno spuštěním `app/src/debugger/sed/sed.mjs` v Node na šablonách níže. Formát trace popisuje wiki (`structure.md`, sekce sed-wasm).

| Situace | Co je v trace | Co s tím udělá převod |
|---|---|---|
| `1!G;h;$!d` na A, B, C | 15 záznamů: `read`, 3× `cmd`, `end` na cyklus; výstup `C\nB\nA` před posledním `end`; příkazy jako `1! G`, `h`, `$! d` | stejná struktura jako `sample.ts` (15 kroků); text příkazů je ten, který vypíše sed (`1! G`, ne `1!G`) |
| syntaktická chyba (`s/a/b`) | žádný trace, stderr `sed: -e expression #1, char 5: …`, status 1 | záznam terminálu jen s chybou, běh žádný |
| chybějící soubor | `code`, `run`, stderr `can't read …`, status 2 | chyba v terminálu, kroky z ostatních souborů zůstanou |
| `N`, `n` | bez záznamu `read`; `line` v `cmd` vzroste; výstup `n` je před jeho `cmd` | krok se dál počítá ke stejnému cyklu; číslo řádku z `cmd` |
| `D` s novým řádkem v pattern space | po `cmd` D přijde rovnou `cmd` i=0, bez `end` a `read` | nový cyklus začíná krokem po provedeném `D` |
| `q`, `Q`; `N` na posledním řádku | výstup `q` je před jeho `cmd`, pak ještě `end`; status = kód z `q` | `end` je normální krok „konec cyklu“, pak běh skončí |
| `a`, `r`, `R` | jejich text přijde až před příští `read` (nebo na konec) | výstup před `read` patří kroku `end` předchozího cyklu |
| `i`, `=`, `l`, `p`, `P` | výstup před záznamem příkazu | patří kroku toho příkazu |
| `d`, `c` | `p` po provedení ukazuje starý obsah (sed buffer nemaže) | po provedeném `d`/`c` je pattern space prázdný až do dalšího `read` (pravidlo 6) |
| `{…}` | přeskočený blok = `cmd` `{` se `skip:true` a skok na `}`; `}` je samostatný krok; vnořené příkazy mají v textu odsazení 2 mezery | `}` je krok jako ostatní, odsazení se v Programu zachová |
| `:a;ba` (smyčka) | po limitu `{"e":"limit"}`, status 4; jeden cyklus s 20 000 kroky | zpráva o limitu, kroky do limitu zůstávají; panel Kroky ukáže jen okno kolem aktuálního kroku (rozhodnutí 17) |
| `-s`, `-i` | `line` začíná v každém souboru znovu od 1 | soubor řádku řekne jméno souboru v trace (rozhodnutí 3 a 6) |
| `-i` | výstup jde do souboru, ne na stdout; soubor jde po běhu přečíst z FS | záložka dostane nový obsah |
| návěští | `code` vypíše `:(null)` a `b` bez cíle | opraví `trace.patch` (rozhodnutí 3) |
| rychlost | načtení ~10 ms; 2000 řádků = 12 000 kroků: běh ~120 ms, rozdělení ~15 ms, 1,2 MB | hlavní vlákno stačí |
| `FS.init` po startu | spadne (`ErrnoError` EEXIST, proudy už existují) | volat v `preRun` |

Lokální build strom `sed-wasm/sed-4.9/` (git ho ignoruje) obsahuje v `compile.c` úpravu jmen návěští („SEDid: the trace prints label names too“). Ta v `trace.patch` není a jeho `sed.wasm` se liší od commitnutého. Build tedy dnes nejde zopakovat z repozitáře.

## Zvažované přístupy

| | Popis | Proč ano / ne |
|---|---|---|
| **A (zvoleno)** | **Nahrát a přehrát:** sed proběhne jednou s trace, z trace vznikne seznam stavů po každém kroku, krokování posouvá ukazatel | Krok zpět a skok kamkoli jsou zadarmo. Sed běží celý najednou, jak je přeložený. Celý běh je předem známý (počet kroků, cykly), takže jde posuvník i seznam kroků. |
| B | Pro každý krok spustit sed znovu s limitem N | Krok N stojí N kroků práce, přehrávání je kvadratické. Nic navíc nepřináší. |
| C | Pozastavit živý sed po každém kroku (Asyncify nebo Worker + `Atomics.wait`) | Musel by se přestavět WASM. Krok zpět by stejně neexistoval a stav na pozadí by se špatně ladil. |

Jediný rozumný je A. B a C nemají nic, co by A nedalo levněji.

## Rozhodnutí

**Uživatel:**
1. Po spuštění se běh zastaví na prvním breakpointu, bez breakpointů na posledním kroku.
2. `-i` a `w` zapisují do záložek jako ve skutečném shellu.
3. Pro logiku se přidá Vitest. Testy běží se skutečným sed-wasm v Node.
4. **Příkaz po Enter v promptu zůstane.** Hned se dá upravit nebo spustit znovu. Spustit a Ctrl+Enter spouští obsah promptu stejně jako Enter.

**Moje (dají se změnit):**

1. **Nahrát a přehrát** (přístup A).

2. **Sed běží na hlavním vlákně**, pro každý běh v nové instanci, protože `main()` GNU sedu nejde volat dvakrát (statický stav).
   - Limit `SED_TRACE` je 20 000 kroků (~200 ms).
   - Proti obřím stavům (např. `H` hromadí celý soubor) je strop 32 MB na stdout. Callback stdout při překročení vyhodí výjimku, běh skončí kódem `tooLarge` a instance se zahodí.
   - Po `tooLarge` se chová stejně jako po limitu: kroky do té doby zůstanou, useknutý poslední záznam se zahodí. Soubory z přerušeného běhu se do záložek nezapíšou (přerušený zápis by byl nekonzistentní).
   - Worker přijde, až to změření ukáže jako potřebné.

3. **`trace.patch` v2 + přestavba WASM:**
   - záznam `code` dostane písmeno příkazu: `{"e":"code","i":0,"c":"G"}`;
   - záznamy `read`, `cmd` a `end` dostanou jméno aktuálního vstupního souboru: `"f":"vstup.txt"` (`-` = stdin). Sed ho zná (`input->in_file_name`, používá ho příkaz `F`). Odpadne tím kopie zpracování přepínačů sedu a zvýraznění řádku sedí i u `-s`, `-i` a u `N` přes hranici souborů;
   - jména návěští se tisknou vždy, když je zapnutý `SED_TRACE`; úprava `compile.c` se z lokálního stromu přesune do patche;
   - `build.sh` se spustí znovu (podman + image `emscripten/emsdk`, poprvé se stahuje) a výsledek se commitne.

   Proč: písmeno příkazu potřebuje vysvětlivka i rozpoznání restartu po `D`. Vyčíst ho z textu `debug_print_command` je křehké, protože adresa může obsahovat mezery a `!`.

   Přestavba je proto první úkol plánu. Kdyby nešla, plán se zastaví a rozhodneme spolu, co dál.

4. **Lexer příkazové řádky** (`shell.ts`) je podmnožina POSIX shellu.
   - Slova odděluje mezera a tabulátor. Apostrofy berou vše doslova. Uvozovky berou vše doslova kromě `\"`, `\\`, `\$`, `` \` `` a `\`+nový řádek. Zpětné lomítko mimo uvozovky ruší význam dalšího znaku a `\`+nový řádek pokračuje.
   - Chyby (kódy) a co je vyvolá:

     | Kód | Kdy |
     |---|---|
     | `empty` | prázdný prompt |
     | `unclosedQuote` | neuzavřený apostrof nebo uvozovky |
     | `notSed` | první slovo není `sed` |
     | `operator` | mimo uvozovky je `\|`, `&`, `;`, `<`, `>`, `(`, `)`, `` ` `` nebo nový řádek |
     | `variable` | `$` mimo apostrofy, za kterým je jméno, `{`, `(` nebo speciální znak (`!?#$@*-` a číslice), tedy to, co by shell rozvinul |
     | `expansion` | `$'…'`, `$"…"`, `~` na začátku slova, `{a,b}` mimo uvozovky |
     | `trailingBackslash` | `\` na konci |

   - Chybu `expansion` vyvolá i to, co by shell rozvinul jinak než doslova: `$'…'` a `$"…"`, `~` na začátku slova a `{a,b}` (složené závorky s čárkou mimo uvozovky).
   - `#` na začátku slova mimo uvozovky je komentář: zbytek řádku se zahodí, stejně jako v shellu.
   - `*`, `?` a `[` zůstávají doslova. Bash je bez shody se souborem nechá taky a ve virtuálním adresáři žádné takové jméno není.
   - Chyby `variable` a `expansion` mají v `cs.ts` nápovědu „dej skript do apostrofů“.

5. **Spuštění** (`sed/runSed.ts`):
   - nová instance `createSed`;
   - v `preRun`: `ENV.SED_TRACE`, `FS.init` (stdin hned EOF, stdout a stderr do bufferu), `FS.mkdir('/work')` a `FS.chdir('/work')`;
   - zápis všech záložek do `/work`, pak `callMain(args)`; status vezme z návratové hodnoty, nebo z `ExitStatus.status`, když sed volá `exit()`;
   - nakonec přečte zpět všechny běžné soubory z `/work`.

   Typy `sed.d.mts` doplní `mkdir`, `chdir`, `readdir`, `readFile`, `isFile`/`stat`.

6. **Odkud řádek pochází** (v převodu, ze jména souboru v trace):
   - Když se v záznamu změní `f`, převod si zapamatuje základ `line − 1`. Řádek v souboru je pak `line − základ`. Funguje to bez `-s` (globální čísla), s `-s`/`-i` (čísla od 1) i u `N` přes hranici souborů.
   - **Kdy se nezvýrazňuje:** když něco nesedí (řádek mimo obsah souboru, `-` = stdin, stejný soubor dvakrát za sebou v příkazu) nebo když běh daný soubor změnil (`-i`), je `source = null` a editor nic nezvýrazní. Raději nic než špatný řádek. Případ „stejný soubor dvakrát“ je v kódu označený jako `shortcut:`.

7. **Převod trace** (`trace.ts`, čistá funkce `parseTrace(stream)`):
   - Výstup sedu se rozdělí na úseky textu a záznamy `\x1e{json}\n`.
   - Text za `code` až po další `\x1e` je zápis příkazu; ořízne se o koncové nové řádky.
   - Text mezi dvěma záznamy patří pozdějšímu, kromě textu před `read`, ten patří předchozímu `end`. Text za posledním záznamem patří poslednímu kroku.
   - Výsledek: program, seznam událostí s výstupem každé z nich, příznak limitu.
   - `\x1e` v samotných datech uživatele by rozdělení zmátlo. V kódu je to označené jako `shortcut:` (vstup s takovým bajtem je v praxi vzácný).

8. **Nahrávka** (`recording.ts`, čistá funkce `buildRecording`) vyrobí ze záznamů stav po každém kroku. To je dnešní `Snapshot` bez `total` plus délka výstupu do daného kroku. K tomu cykly pro panel Kroky a celý výstup.
   - Nový cyklus začíná u `read` a u kroku po provedeném `D`.
   - Značky `pattern`/`hold` se dají, když se obsah změnil proti předchozímu kroku. Značka `output` se dá, když krok něco vypsal. Značka `skipped` u `skip`.
   - Pravidlo 6: po provedeném `d` a `c` je pattern space `""` až do dalšího `read`.

9. **Krokování** (`stepping.ts`, čisté funkce nad nahrávkou):

   | Akce | Kam skočí |
   |---|---|
   | Krok / Krok zpět | o jeden krok, na koncích se nic nestane |
   | Od začátku | krok 1 |
   | Přeskoč cyklus | první krok dalšího cyklu, jinak poslední krok |
   | Běž na breakpoint | nejbližší další krok, kde se **provedl** příkaz s breakpointem (přeskočený se nepočítá), jinak poslední krok |
   | po spuštění | první takový krok od kroku 1, jinak poslední |

   - **Přehrávání:** Pomalu 1, Středně 3, Rychle 10 kroků za sekundu. Zastaví na breakpointu a na konci. Ruční krok přehrávání pozastaví.

10. **Stav stránky** drží hook `useDebugger`:
    - prompt a jeho historie;
    - záznamy terminálu, soubory, aktivní záložka;
    - nahrávka, pozice, breakpointy;
    - přehrávání a rychlost, rozbalené cykly, upozornění.

    Hook vrací data pro komponenty a akce (`onX`). Zkratky registruje na `window`:

    | Klávesa | Akce |
    |---|---|
    | Ctrl+Enter | Spustit |
    | F10 / Shift+F10 | krok / krok zpět |
    | F5 | Běž na breakpoint, s `preventDefault`, jinak by prohlížeč stránku obnovil |
    | F9 | breakpoint na aktuálním příkazu |

    Zkratky nefungují, když je otevřené modální okno.

11. **Terminál:**
    - Každý Enter přidá záznam a příkaz zůstane v promptu (rozhodnutí uživatele 4). Krokovat se dá jen poslední běh, starší záznamy ukazují celý výstup.
    - Chyba lexeru je záznam s textem z `cs.ts`.
    - Limit kroků a `tooLarge` mají vlastní tlumený řádek s textem z `cs.ts`.
    - Běh bez trace (syntaktická chyba) nastaví běh na `null`, takže vpravo bude karta „Zatím nic neběželo“ a v terminálu chyba sedu.
    - Šipky ↑/↓ v promptu na prvním/posledním řádku listují historií spuštěných příkazů (bez opakování stejného příkazu za sebou). Terminál k tomu dostane `onHistory(direction)`.

12. **Soubory:**
    - Výchozí stav je `vstup.txt` s pár řádky, ve kterých je „kočka“, aby fungoval příklad z nápovědy terminálu. Prompt je prázdný.
    - **Přidat:** `soubor1.txt`, `soubor2.txt`… (první volné jméno).
    - **Přejmenovat:** dvojklik nebo Enter na záložce otevře pole. Prázdné nebo kolidující jméno se odmítne (kód chyby).
    - **Smazat:** křížek na záložce. Prázdný seznam ukáže `cs.input.noFiles` a opraví se tím pád `FileTabs` při `[]`.
    - **Po běhu:** soubory, které sed změnil nebo vytvořil, přepíšou nebo přidají záložky.
    - **Upozornění na změnu:** nahrávka si pamatuje obsah souborů po zápisu z běhu. Když se aktuální soubory liší, ukáže se upozornění `stale` (komponenta `Notice` nad kartou kroku) s tlačítkem Spustit znovu. To zopakuje příkaz krokovaného běhu (ten se může lišit od rozepsaného promptu).

13. **Příkazy mimo typ `Command`:**
    - `}` a `F` dostanou vlastní typ v debuggeru (`DebugCommand = Command | "}" | "F"`).
    - Jejich jméno a vysvětlivka budou v `cs.ts` mimo tabulku Skládačky.
    - Neznámé písmeno se zobrazí bez vysvětlivky.

14. **Breakpointy** jsou indexy do programu. Při novém běhu zůstanou, když je program stejný (stejné texty příkazů), jinak se vymažou.

15. **Testy (Vitest, prostředí Node):**
    - `shell.test.ts`: tabulka vstupů a chyb;
    - `trace.test.ts`: syntetické streamy;
    - `recording.test.ts` se skutečným sedem přes `runSed`: případy z tabulky výše (vzorový běh = 15 kroků jako `sample.ts`, `N`/`P`/`D`, `q`, `a`/`r`, `d`/`c`, blok, `-s`, `N` přes hranici souborů, limit, chyba, chybějící soubor, `-i`, `w`);
    - `stepping.test.ts`.

    Komponenty a hook se ověří v prohlížeči jako dosud. Skript `npm test` = `vitest run`. Testy budou ve složce `app/tests/` a ve wiki budou mít po jedné stránce se seznamem případů (pravidlo 1:1 zrcadla).

16. **`sample.ts` se na konci smaže.** Stránka startuje bez běhu (karta „Zatím nic neběželo“).

17. **Panel Kroky u obřího cyklu:** rozbalený cyklus ukáže nejvýš okno 200 kroků kolem aktuálního kroku. Nad oknem a pod ním je řádek `cs.steps.hiddenBefore`/`hiddenAfter` („N dřívějších kroků není zobrazeno“). Jinak by smyčka `:a;ba` vykreslila 20 000 tlačítek. Výpočet okna je čistá funkce v `stepping.ts`, komponenta dostane hotové řádky.

## Jak bude kód fungovat (tok dat)

```
Enter / Ctrl+Enter
  → useDebugger.run(prompt)
      shell.splitCommand(prompt)         → slova | kód chyby → záznam terminálu s chybou
      runSed(args, files, 20000)         → { status, stream, stderr, files }
      parseTrace(stream)                 → { program, events, limit }
      buildRecording(trace, soubory před během)
                                         → { program, steps[], cycles[], output }
      záložky ← soubory z běhu (-i, w)
      pozice ← stepping.firstStop(nahrávka, breakpointy)
  → DebuggerPage předá komponentám:
      ControlBar  position{step,total,cycles}, playing, speed, onX
      Terminal    entries (poslední = výstup do kroku), prompt, onSubmit, onHistory
      FileTabs    files, active, highlight = steps[pozice].source, onX
      StepCard    snapshot = steps[pozice] + total
      Program     program, current, breakpoints, onToggleBreakpoint
      Steps       cycles, current, expanded, onJump, onToggleCycle
      Notice      stale → Spustit znovu
```

## Struktura (nové a změněné soubory)

```
sed-wasm/trace.patch                 + písmeno příkazu v `code`, jméno souboru `f`, jména návěští (compile.c)
app/src/debugger/sed/sed.mjs, .wasm  přestavěné
app/package.json                     + vitest, skript test
app/tests/                           *.test.ts (shell, trace, recording, stepping)
app/src/debugger/
  shell.ts                           lexer příkazové řádky
  sed/runSed.ts                      spuštění sed-wasm, soubory dovnitř a ven
  sed/sed.d.mts                      + mkdir, chdir, readdir, readFile, stat
  trace.ts                           stream → program, události s výstupem
  recording.ts                       události → stavy po krocích, cykly
  stepping.ts                        kam skočit (krok, cyklus, breakpoint, první zastávka)
  useDebugger.ts                     stav stránky, akce, zkratky, přehrávání
  types.ts                           + Recording, kódy chyb a upozornění, DebugCommand
  sample.ts                          smazat
  components/Notice.tsx / .css       upozornění s tlačítkem
  components/FileTabs.tsx            + smazat, přejmenovat, prázdný stav
  components/Terminal.tsx            + onHistory, řádek upozornění (limit)
  components/Steps.tsx               + řádky „N kroků není zobrazeno“ (okno)
app/src/pages/DebuggerPage.tsx       napojení na useDebugger
app/src/cs.ts                        + chyby lexeru, upozornění, }, F, přejmenování
.claude/wiki/…                       stránky ke všem novým souborům, structure.md (Tests, sed-wasm)
```

## Ponecháno na implementaci

- Přesné znění nových textů v `cs.ts` (věcně podle tohoto dokumentu).
- Vzhled `Notice` a ovládání přejmenování v záložce, v Danešově stylu.
- Vnitřní tvar typů v `trace.ts` a `recording.ts`, pokud zůstanou čisté funkce s tímto vstupem a výstupem.
- Jestli `stepping.ts` a `recording.ts` budou jeden soubor nebo dva.
