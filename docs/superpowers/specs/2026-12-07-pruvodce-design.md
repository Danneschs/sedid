# Průvodce SEDem

Datum: 2026-12-07 · větev `debugger` · navazuje na [funkčnost debuggeru](2026-12-06-debugger-funkcnost-design.md)

## Účel

Sekce `/guide` je zatím jen karta „Připravujeme.“. Má z ní být výukový materiál. Prezentace ho uvádí jako možné rozšíření projektu. Průvodce má dvě části (zadání uživatele):

1. **Lekce:** výuka po krocích. Funkce sedu se vysvětlují postupně a každá lekce má animovaný příklad přímo ve stránce. Žádná natočená videa (rozhodnutí uživatele).
2. **Příručka:** obecný přehled funkcí sedu podle dokumentace GNU sed.

Čtenář je člověk, který sed nezná nebo zná jen `s///`. Po lekcích má rozumět cyklu, pattern a hold space a umět si příklad dál zkoumat v debuggeru.

## Cíle

- **Rozvržení A** (volba uživatele z náhledu `pruvodce-rozvrzeni.html`):
  - vlevo menu se dvěma skupinami, Lekce 1–8 a Příručka;
  - uprostřed sloupec s textem;
  - každá lekce i každé téma příručky má vlastní adresu;
  - dole odkaz na další lekci.
- **Osm lekcí** (výběr potvrdil uživatel):

  | # | Lekce | Učí | Navržené příklady |
  |---|---|---|---|
  | 1 | Jak sed čte vstup | cyklus, pattern space, automatický výpis | `sed 's/kočka/pes/' vstup.txt` |
  | 2 | Výpis a `-n` | `p`, `-n`, `=`, `l` | `sed p vstup.txt`; `sed -n '/pes/p' vstup.txt` |
  | 3 | Adresy | číslo, `$`, `/vzor/`, rozsah, `!` | `sed 2d vstup.txt`; `sed '/kočka/!d' vstup.txt` |
  | 4 | Nahrazování `s` | vzor, náhrada, `g`, `&`, `\1`, `-E` | `sed 's/a/A/g' vstup.txt`; `sed -E 's/([^ ]+) ([^ ]+)/\2 \1/' vstup.txt` |
  | 5 | Mazání a úpravy textu | `d`, `y`, `a`, `i`, `c` | `sed '1i Zvířata:' vstup.txt`; `sed 'y/ao/AO/' vstup.txt` |
  | 6 | Víc řádků najednou | `n`, `N`, `P`, `D` | `sed 'N;s/\n/ + /' vstup.txt`; `sed 'n;d' vstup.txt` |
  | 7 | Hold space | `h`, `H`, `g`, `G`, `x` | `sed '1!G;h;$!d' vstup.txt` |
  | 8 | Skoky a smyčky | `:`, `b`, `t`, `T` | `sed ':a;N;$!ba;s/\n/, /g' vstup.txt`; `sed '/pes/b;s/$/ !/' vstup.txt` |

  - **Vstup:** všechny příklady používají `vstup.txt` se třemi řádky (`kočka leží na okně`, `pes spí na gauči`, `kočka a pes`), stejný jako výchozí soubor debuggeru.
  - **Ověření příkladů:** příklady jsou návrh. Když skutečný běh ukáže něco matoucího (třeba příliš mnoho kroků), stavitel příklad vymění za jiný se stejným účelem.
- **Lekce se skládá z bloků:**
  - odstavce textu;
  - jeden až dva příklady s přehrávačem;
  - rámeček „Co si zapamatovat“;
  - u každého příkladu tlačítko „Vyzkoušet v debuggeru“.
- **Přehrávač příkladu** (jako v náhledu):
  - **nahoře:**
    - příkazová řádka (`sed '…' vstup.txt`);
    - program jako řada čipů, jak ho rozebral sed, se zvýrazněným aktuálním příkazem;
    - „cyklus N z M“;
  - **sloupce:** Vstup (řádky souboru, aktuální zvýrazněný, přečtené zešedlé) → Pattern space → Výstup. Hold space je pod pattern space jen u příkladů, kde se hold space mění;
  - **pod tím** popisek kroku;
  - **ovládání:**
    - Na začátek, Krok zpět, Přehrát/Pozastavit, Krok;
    - tečky postupu;
    - Vyzkoušet v debuggeru.
- **Animace:**
  - **Přečtení řádku:** řádek přeletí ze vstupu do pattern space.
  - **Výpis:** nový text na výstupu přiletí z pattern space u konce cyklu a u `p`, `P`, `n` a `q`. U ostatních příkazů (`i`, `a`, `c`, `=`, `l`, `r`, `R`) přiletí z čipu příkazu, protože jejich text v pattern space není.
  - **Změna pattern space:** změněný úsek se nejdřív zvýrazní ve starém textu (jantarově) a pak v novém (zeleně).
  - **`h`/`H`:** text přeletí do hold space. **`g`/`G`:** přeletí z hold space. **`x`:** obojí.
  - **Přeskočený příkaz:** čip je ztlumený a popisek říká, že adresa nesedí.
- **Příručka** podle struktury manuálu GNU sed, vlastními slovy:

  | Téma | Obsah |
  |---|---|
  | Spuštění a přepínače | `sed [přepínače] skript [soubory]`; `-n`, `-e`, `-f`, `-E`/`-r`, `-s`, `-i[přípona]`, `-z` |
  | Adresy | `N`, `$`, `/re/`, `\%re%`, `první~krok`, `a1,a2`, `a1,+N`, `a1,~N`, `0,/re/`, `!`, příznaky `I` a `M` |
  | Příkazy | všech 32 příkazů z `cs.commands` po skupinách jako ve Skládačce; u každého syntaxe, jméno a vysvětlivka z `cs.commands` a ukázka vstup → výstup |
  | Příkaz `s` a příznaky | oddělovače; příznaky `g`, `N`, `p`, `w`, `i`/`I`, `m`/`M`, `e`; v náhradě `&`, `\1`–`\9`, `\n`, `\L`, `\U`, `\l`, `\u`, `\E` |
  | Regulární výrazy | tabulka BRE vedle ERE (`.`, `*`, `^`, `$`, `[…]`, `[^…]`, `\+`/`+`, `\?`/`?`, `\{n,m\}`/`{n,m}`, `\(…\)`/`(…)`, alternativa: svislítko se zpětným lomítkem v BRE, bez něj v ERE), třídy `[[:alpha:]]` apod., `\w`, `\s`, `\b`, `\<`, `\>`, `\n`, `\t` |

  - **Ukázky:** mají je příkazy, které pracují jen se vstupem. `r`, `R`, `w`, `W`, `e` mají jen syntaxi a popis.
  - **Ukázka `l`:** používá jen ASCII. Sed 4.9 vypíše česká písmena jako osmičkové kódy (`ko\304\215ka`), což by čtenáře zmátlo.
  - **Zdroj:** dole na každé stránce příručky je odkaz na manuál GNU sed (https://www.gnu.org/software/sed/manual/) s poznámkou, že text je zkrácený a psaný vlastními slovy.

## Necíle

- **Natočená videa.**
- **Hledání v příručce:** každé téma je jedna stránka, takže stačí Ctrl+F v prohlížeči. V náhledu pole bylo, ale nikdo ho nechtěl.
- **Cvičení s kontrolou odpovědi a ukládání postupu (přečtené lekce):** to je jiný druh výuky; Skládačka má vlastní sekci.
- **Volba rychlosti přehrávače:** jedna pevná rychlost.
- **Vzácné příkazy mimo `cs.commands`** (`F`, `v`, `L`) a volby jako `--posix`, `--debug` nebo `-u`.
- **Anglická verze.**

## Anti-cíle

- **Animace nesmí lhát.** Každý krok přehrávače pochází z běhu skutečného sedu (přístup A níže). Ručně psané stavy jsou zakázané, i kdyby byly hezčí.
- **Nepřebírat text manuálu.** Manuál je pod GFDL. Doslovný překlad by průvodce zavázal k té licenci. Fakta ano, formulace vlastní.
- **Žádná logika v komponentách** (pravidlo projektu). Přehrávač je vizuální, stav drží hook.

## Omezení z projektu

- Pravidla z `.claude/CLAUDE.md`:
  - texty jen v `cs.ts`;
  - logika vrací kódy;
  - CSS modul u každé komponenty;
  - dokumentační komentáře anglicky;
  - wiki 1:1;
  - `npm run lint`, `format`, `build`.
- **Sdílená složka:** jádro sedu budou používat dvě sekce (debugger a průvodce). Podle pravidla projektu proto patří do `app/src/shared/`.
- **Změny ve `cs.ts`:** `cs.ts` a `shared/sed/commands.ts` mění Daneš na větvi `puzzle`. Texty průvodce přibudou jako nový klíč `guide` na konci objektu `cs`, aby slučování bylo snadné. `commands.ts` se nemění.
- **Pohyb:** přístupnost se nesmí šidit. Při `prefers-reduced-motion` přehrávač nelétá a sám se nespouští. Popisek kroku je `aria-live="polite"` a tlačítka mají popisky z `cs.ts`.

## Zvažované přístupy

| Přístup | Jak | Proč ano / ne |
|---|---|---|
| **A – kroky počítá skutečný sed** (zvolil uživatel) | Příklad je jen příkazová řádka a vstup. Přehrávač spustí sed-wasm a jeho kroky vezme z jádra, které staví plán funkčnosti (úkoly 1–5). | Příklady jsou vždy pravdivé, nový příklad stojí pár řádků a debugger dostane stejný příkaz. Lekce ale musí počkat na jádro. |
| B – kroky napsané ručně | Každý příklad má vypsané všechny stavy. | Mohlo by začít hned, ale znamená to asi 200 ručně psaných stavů, které je třeba ověřit, a po dokončení jádra by šly do koše. |
| C – kroky předpočítané při buildu | Skript v Node spustí sed a uloží JSON. | Potřebuje stejné jádro jako A a přidává krok navíc. |

Rozvržení stránky: uživatel vybral **A – článek s přehrávačem**. Zamítnuté byly B (lekce jako prezentace se snímky) a C (scrollování pohání animaci).

## Rozhodnutí

### Pořadí práce (rozhodnutí uživatele)

1. **Kostra a příručka:** routy, menu, stránky příručky. Nepotřebují sed, takže se dělají hned.
2. **Jádro:** úkoly 1–5 z [plánu funkčnosti](../plans/2026-12-06-debugger-funkcnost.md), tedy `runSed` s Vitestem, trace v2, `shell.ts`, `trace.ts` a `recording.ts`. Před spuštěním se plán upraví podle oddílu „Dopad na plán funkčnosti“.
3. **Lekce:** texty, přehrávač, tlačítko do debuggeru a testy příkladů.
4. **Zbytek debuggeru:** úkoly 6–9 z plánu funkčnosti.

### Adresy

- `/guide` přesměruje na `/guide/lekce/1`.
- Lekce mají adresy `/guide/lekce/1` až `/guide/lekce/8`.
- Témata příručky mají adresy `/guide/prirucka/<téma>`: `prepinace`, `adresy`, `prikazy`, `s`, `regex`. Příkaz v příručce má kotvu, např. `/guide/prirucka/prikazy#s`.
- Neznámá adresa pod `/guide` přesměruje na lekci 1.
- Všechno kreslí jedna stránka `GuidePage` (pravidlo „jedna sekce = jeden soubor stránky“). Záložka v navigaci zůstane aktivní i na vnořených adresách.

### Obsah v `cs.ts`

- Všechny texty průvodce jsou v `cs.guide` včetně příkazových řádek a vstupů příkladů, protože jsou česky. Kód průvodce tak neobsahuje žádný český text.
- Typy (`Lesson`, `Block`, `Example`, …) jsou v kódu průvodce a `cs.ts` je importuje jen jako typy, stejně jako dnes `Command`.
- **Blok lekce** je odstavec (řetězec), příklad (`{ example: { command, input } }`) nebo rámeček (`{ remember: string }`).
- **Formátování v textu:** `` `kód` `` a `**tučně**`. Převod dělá malá funkce s testem. Nic víc, žádný Markdown.
- **Příručka:**
  - řádky tabulek mají tvar `[syntaxe, vysvětlení]`;
  - příkazy mají syntaxi a ukázku `{ command, input, output }`;
  - jméno a vysvětlivku příkazu bere příručka z `cs.commands`, aby se texty neopakovaly.

### Jádro ve `shared/sed/`

- **Co se přesune:** `runSed`, `sed.mjs`, `sed.wasm`, `sed.d.mts`, `shell.ts`, `trace.ts`, `recording.ts` a jejich typy (`Recording`, stav kroku, `DebugCommand`, kódy chyb) budou v `app/src/shared/sed/`.
- **Navazující úpravy:**
  - výstupní složka v `sed-wasm/build.sh`;
  - cesta v `app/.prettierignore`;
  - stránky wiki.
- **Nová funkce `shared/sed/record.ts`:** `record(command: string, files: SedFile[])` spojí `splitCommand` → `runSed` → `parseTrace` → `buildRecording` a vrátí nahrávku nebo kód chyby. Používá ji přehrávač a později `useDebugger`.

### Snímky přehrávače (`guide/frames.ts`, čistá funkce s testy)

- **Vstup a snímek 0:** funkce dostane nahrávku a vrátí snímky. Snímek 0 je stav před během: nic nepřečteno, pattern space prázdný, popisek „sed zatím nic nenačetl“. Snímky 1…N odpovídají krokům nahrávky.
- **Co snímek obsahuje navíc ke kroku:**
  - výstup, který krok přidal (rozdíl délek výstupu);
  - **úseky pattern space** proti předchozímu snímku: seznam úseků `stejný` / `odebraný` / `přidaný` z rozdílu po znacích (nejdelší společná podposloupnost). U `s/a/A/g` nebo `y` se tak zvýrazní jen změněná písmena, ne text mezi nimi.
  - **Úsek není shoda `s`:** trace shodu nehlásí (necíl plánu funkčnosti). Úsek je to, co se změnilo.
  - **Dlouhý text:** když je součin délek starého a nového textu přes 100 000 znaků, rozdíl je jeden úsek přes celý text. V kódu to bude označené jako `shortcut:`. Příklady lekcí jsou krátké.
- **Popisek** používá stejné texty jako karta kroku v debuggeru (`cs.hero.read`, `skipped`, `endCycle`, vysvětlivka příkazu a `changed`). Průvodce a debugger tak mluví stejně. Skládání popisku se přesune z `StepCard` do sdílené komponenty.
  - **Konec cyklu:** popisek rozliší, jestli se něco vypsalo. U `-n` a po `d` se nic nevypíše a čtenář musí vidět proč. Nové texty k tomu budou v `cs.guide`.

### Přehrávač

- **Rozdělení:** komponenta `Player` je vizuální (snímky, aktuální index, `playing`, `onX`). Stav drží hook `useExample(example)`.
- **Načítání:** při zobrazení se příkaz jednou spustí přes `record` a výsledek se drží v paměti stránky. Do doběhnutí se ukáže snímek 0 z dat příkladu a ovládání je neaktivní.
- **Selhání:** když se wasm nenačte nebo běh selže, místo ovládání se ukáže text „Ukázku se nepodařilo spustit.“
- **Přehrávání:**
  - jeden krok za zhruba 1,2 s, let trvá zhruba 0,5 s;
  - na posledním kroku se zastaví;
  - Krok a Krok zpět přehrávání pozastaví.
- **Samospuštění:** přehrávač se sám spustí jednou, když se poprvé objeví v okně (IntersectionObserver), kromě `prefers-reduced-motion`. **Moje volba**, v náhledu se to uživateli líbilo.
- **Tečky postupu:** jedna na snímek. Test zaručí, že žádný příklad lekce nemá víc než 40 kroků.

### Tlačítko „Vyzkoušet v debuggeru“

- Tlačítko volá `navigate("/debugger", { state: { command, files } })`.
- Debugger stav převezme v úkolu 7 plánu funkčnosti: prompt = `command`, záložky = `files`, a příkaz se rovnou spustí. Předchozí příkaz zůstane v historii terminálu.
- **Rozdělaná práce** (rozhodnutí uživatele): když se soubory v debuggeru liší od souborů posledního načtení (výchozí `vstup.txt` nebo předchozí příklad), debugger se nejdřív zeptá dialogem: „Nahradit rozdělanou práci příkladem z průvodce?“ s tlačítky Nahradit a Ponechat. Ponechat nechá debugger, jak byl. Porovnání použije `sameFiles` z úkolu 9.
- Než bude úkol 7 hotový, tlačítko jen otevře debugger. Je to dočasné, větev se mezitím neslučuje.

### Debugger si pamatuje práci (rozhodnutí uživatele)

- **Co přežije přechod mezi sekcemi:** prompt, historie, terminál, soubory, aktivní záložka, nahrávka, pozice, breakpointy a rozbalené cykly. Platí to pro přechod z debuggeru do průvodce a zpět, protože opuštění stránky ji odmontuje a stav v hooku by zmizel.
- **Kde se drží:** v paměti modulu `useDebugger` (proměnná mimo komponentu). Hook z ní při připojení začne a při každé změně ji přepíše. Přehrávání se při odchodu zastaví.
- **Obnovení stránky stav nedrží:** ukládání do prohlížeče je necíl plánu funkčnosti. **Moje volba:** sessionStorage by kvůli výstupu až 32 MB narážel na limit úložiště a musel by se ořezávat.

### Úzké okno

- Pod 900 px se menu sbalí do tlačítka „Obsah“ nad textem.
- Sloupce přehrávače se skládají pod sebe: Vstup, Pattern space (a Hold space), Výstup.

### Testy (Vitest z jádra)

- `frames.test.ts`:
  - snímek 0;
  - výstup přidaný krokem (i `p` uprostřed cyklu);
  - úseky změny: `s` na začátku řádku, `s///g` a `y` s více oddělenými změnami, text beze změny, prázdný → text, text → prázdný, přes limit délky (jeden úsek).
- `inline.test.ts`: `` `kód` ``, `**tučně**`, text bez značek, neuzavřená značka (zůstane doslova).
- `guide.test.ts`:
  - každý příklad lekce projde `record`: stav 0, bez limitu, nejvýš 40 kroků;
  - každá ukázka příručky dá přes `runSed` přesně zapsaný výstup.
  - Výstupy ukázek příručky se ve fázi 1 vyplní podle systémového GNU sed 4.9 (`sed` na Fedoře je stejná verze). Test je pak hlídá proti sed-wasm.
- Stránka se ověří v prohlížeči (Playwright) jako dosud: široké i úzké okno a let animace.

## Dopad na plán funkčnosti

Před spuštěním fáze 2 se plán `docs/superpowers/plans/2026-12-06-debugger-funkcnost.md` upraví:

1. **Úkoly 1–5:** cesty se změní z `app/src/debugger/…` na `app/src/shared/sed/…` (soubory, testy, wiki, `build.sh`, `.prettierignore`).
2. **Úkol 7:**
   - `useDebugger` použije `record` místo vlastního spojení kroků;
   - stav hooku se drží v paměti modulu, aby přežil přechod do průvodce a zpět;
   - po otevření převezme `location.state` z průvodce (příkaz a soubory, rovnou spustí). U rozdělané práce se nejdřív zeptá dialogem Nahradit/Ponechat. Ten se dokončí až v úkolu 9, kde vznikne `sameFiles`.
3. **Úkol 5:** komponenta s popiskem kroku vznikne ve `shared/components/` (rozhodnutí o snímcích výše). Stačí to udělat ve fázi 3, pokud je to jednodušší.

## Struktura (nové a změněné soubory)

```
app/src/pages/GuidePage.tsx / .module.css   kostra: menu, lekce, příručka, další lekce
app/src/App.tsx, routes.ts                  vnořené adresy průvodce
app/src/guide/
  types.ts                                  Lesson, Block, Example, RefRow…
  inline.tsx                                `kód` a **tučně** → React
  frames.ts                                 nahrávka → snímky přehrávače
  useExample.ts                             běh příkladu, pozice, přehrávání
  components/GuideMenu.tsx / .css           menu Lekce + Příručka (sbalitelné)
  components/Lesson.tsx / .css              bloky lekce
  components/Player.tsx / .css              přehrávač s animací
  components/Reference*.tsx / .css          stránky příručky (tabulky, příkazy)
app/src/shared/sed/record.ts                příkaz → nahrávka (sdíleno s debuggerem)
app/src/shared/components/StepExplain.tsx   popisek kroku (z StepCard)
app/src/cs.ts                               + guide (lekce, příručka, přehrávač)
app/tests/frames, inline, guide .test.ts
.claude/wiki/…                              stránky k novým souborům, structure.md
```

## Ponecháno na implementaci

- Přesné znění lekcí a příručky (věcně podle tabulek výše, česky, vlastními slovy).
- Výměna příkladu za jiný se stejným účelem, když skutečný běh ukáže něco nevhodného.
- Vzhled v Danešově stylu podle náhledu A: barvy a tokeny z `theme.css`, jantar a zelená pro změnu.
- Rozdělení komponent příručky na soubory.
- Jak přesně se menu sbalí na úzkém okně.
