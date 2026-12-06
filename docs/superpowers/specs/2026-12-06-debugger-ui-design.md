# Debugger SEDid: návrh UI

Datum: 2026-12-06 · větev `debugger` (z `main`, commit 56b2f2d)

## Účel

Stránka **Debugger** (`/debugger`) má ukazovat krok po kroku, co GNU sed dělá se vstupem. Prezentace projektu slibuje:
- krokování,
- pattern space a hold space v daném stavu,
- vysvětlivku aktuálního kroku.

Projekt se obhajuje v předmětu FJP, takže řešení musí jít technicky vysvětlit a obhájit.

Tahle etapa staví **jen vzhled**: celou stránku z komponent, s ukázkovými daty natvrdo v kódu. Sed se nespouští a krokování nefunguje.

Náhled: `.superpowers/brainstorm/…/content/navrh-ui.html` (varianta B, stav při krokování a před prvním spuštěním).

## Cíle

- Pod hlavní lištou (`Grid`) je druhá lišta s ovládáním: Spustit, Od začátku, Krok zpět, Krok, Přeskoč cyklus, Běž na breakpoint, Přehrát/Pozastavit, rychlost, posuvník kroků s počítadlem „Krok N z M“.
- Vlevo nahoře je **terminál**. Píše se do něj příkaz `sed …` jako v Linuxu. Pod příkazem je výstup nebo chybová hláška sedu a nad ním starší příkazy.
- Vlevo dole jsou **soubory** v záložkách (`vstup.txt`, `skript.sed`, „+ soubor“), upravitelné. Na řádku vstupu, který sed právě čte, je zvýraznění.
- Vpravo nahoře je **aktuální krok**: kde jsme (krok, cyklus, řádek), který příkaz se provedl a jeho vysvětlivka, **pattern space** a **hold space** se značkou „změněno“.
- Vpravo dole jsou dva panely:
  - **Program**: příkazy tak, jak je rozebral sed, aktuální příkaz zvýrazněný, u příkazu přepínač breakpointu;
  - **Kroky**: seznam kroků po cyklech, ostatní cykly sbalené.
- Prázdné stavy před prvním spuštěním (texty jsou v `cs.ts`).
- Vše postavené z Danešových tokenů a komponent (`theme.css`, `IconButton`, `Icon`, `Grid`).

## Necíle (teď ne)

- Spouštění sedu, rozdělení příkazu na slova, převod trace na kroky, krokování, přehrávání, logika breakpointů, klávesové zkratky.
- Úprava `trace.patch` (zvýraznění shody u `s`, příznak náhrady pro `t`/`T`, fronta pro `a`/`r`).
- Sdílení odkazem, propojení se Skládačkou, ukládání do prohlížeče.
- Přetahování a změna velikosti panelů (staré UI na `ui-debugger` to mělo, tady ne).

## Anti-cíle

- UI nesmí předstírat shell. Terminál přijímá jen příkaz `sed`, roury ani přesměrování nepodporuje.
- Komponenty nesmí obsahovat stav aplikace ani logiku sedu. Podle `CLAUDE.md` jsou jen vizuální: props a volitelné `onX`.
- Žádné texty v komponentách, všechny jsou v `cs.ts`.

## Omezení z projektu

- `.claude/CLAUDE.md`:
  - každá komponenta má vlastní CSS modul, globální je jen `theme.css`;
  - kód jedné sekce patří do její složky (`app/src/debugger/`), sdílený do `shared/`;
  - jedna sekce = jeden soubor v `pages/`;
  - doc komentáře anglicky;
  - ke každému souboru kódu stránka ve wiki a řádek ve `structure.md`;
  - před dokončením spustit `npm run lint`, `npm run format` a `npm run build`.
- V `cs.ts` jsou texty pro debugger, které zůstaly ze starého UI: `toolbar`, `speeds`, `hero`, `program`, `state`, `output`, `steps`, `notices`. Použijeme je. Co novému návrhu neodpovídá, upravíme.
- Daneš na větvi `origin/puzzle` mění `cs.ts`, `theme.css`, `Sheet.module.css` a `commands.ts`. Naše změny v těchto souborech držíme malé a pohromadě, aby se pozdější merge snadno řešil.

## Zvažované přístupy (levý panel)

| | Popis | Proč ano / ne |
|---|---|---|
| A | Vše v terminálu, vstup přes here-doc `<<EOF` | Slibuje shell, který nemáme (roury, `cat`). Potřebuje parser here-docu. Upravit vstup znamená přepsat celý příkaz. |
| **B (zvoleno)** | Terminál jen pro příkaz `sed …`, vstup a skript jsou soubory | Příkaz funguje i ve skutečném shellu. Stačí ho rozdělit na slova podle uvozovek a pole slov předat beze změny do `main()` GNU sedu. Přepínače zpracuje sed sám. Dlouhé skripty jdou přes `sed -f skript.sed`. |
| C | Editor skriptu, přepínače jako tlačítka | Není to terminál. Které přepínače existují, rozhodujeme my místo sedu. Breakpoint na řádek je hrubý. |

Zvolil uživatel: **B**.

## Rozhodnutí

**Uživatel:**
- varianta B;
- ovládací lišta pod hlavní lištou;
- terminál vlevo, kroky a paměť vpravo;
- teď jen UI.

**Moje rozhodnutí (dají se změnit):**
1. **Pevné rozložení:** dva sloupce 1 : 1. Vlevo terminál (asi 55 % výšky) nad soubory, vpravo karta kroku nad dvojicí Program | Kroky. Pod 1000 px šířky se sloupce složí pod sebe a stránka se posouvá.
2. **Výstup sedu je v terminálu pod příkazem**, ne v samostatném panelu. Při krokování je v terminálu výstup do aktuálního kroku. Stejně se to chová i v opravdovém shellu.
3. **Terminál je tmavý.** Do `theme.css` přibudou tokeny `--term-*`: pozadí `--ink`, text, tlumený text, prompt, výstup, chyba. Tmavý blok pro sed má i prezentace.
4. **Breakpointy jsou v panelu Program, ne v souboru se skriptem.** Program je seznam příkazů, jak ho vypíše sed (záznamy `code` z trace). Jeden řádek `1!G;h;$!d` jsou tři příkazy.
5. **Editor souboru je `<textarea>` nad podkladovou vrstvou** se stejným písmem a výškou řádku. Podklad kreslí čísla řádků a zvýraznění aktuálního řádku, scroll se synchronizuje. Bez knihovny editoru.
6. **Tlačítko Spustit** spustí příkaz z promptu (stejně jako Enter v terminálu). V této etapě je bez akce.
7. **Ukázková data** jsou v `app/src/debugger/sample.ts`: skript `1!G;h;$!d`, vstup A, B, C, krok 7 z 15. Stránka z nich vykreslí stav „během krokování“. Stav před spuštěním se ověří dočasnou záměnou dat; přepínač v UI se nedělá.
8. **Typy pro UI** jsou v `app/src/debugger/types.ts`. Popisují, co UI zobrazuje: záznam terminálu, soubor, krok, cyklus, stav po kroku. Později je naplní převod z trace. UI z nich jen čte.
9. **Ikony** pro ovládání (restart, krok zpět, krok, přeskoč cyklus, na breakpoint, přehrát, pauza, plus) se přidají do sdíleného `Icon.tsx` ve stejném stylu (24×24, tah 2 px).
10. **Stavíme jen z `main`.** Ze starého `ui-debugger` nic nepřebíráme, to rozhodl uživatel.
    - Chybějící prvky, které používá jen debugger, vzniknou v `app/src/debugger/components/`: textové tlačítko Spustit, výběr rychlosti (nativní `<select>`), štítek. Do `shared/` se přesunou, až je začne používat druhá sekce.
    - Do `theme.css` přibudou kromě `--term-*` ještě dva tokeny:
      - `--signal-soft`: světlý odstín `--signal` pro aktuální řádek a krok;
      - `--stop`: červená tečka breakpointu.
    - Komentář „the only accent“ se upraví: `--stop` je jediná výjimka, vyhrazená pro breakpoint.
11. **Před prvním spuštěním** je celý pravý sloupec nahrazený jednou kartou „Zatím nic neběželo“, jako v náhledu.
    - StepCard, Program ani Steps proto nemají prázdné varianty. V typech to vyjadřuje `run: … | null`.
    - Nové texty přibudou do `cs.idle` („napiš příkaz do terminálu a stiskni Enter“). Starý `hero.idle` se smaže, protože počítá se starým UI.
12. **Interaktivita v této etapě: jen to, co je potřeba, aby UI šlo vyzkoušet.**
    - Stránka drží `useState` jen pro text v promptu, obsah souborů a aktivní záložku. Psaní tak funguje a podkladová vrstva editoru (čísla řádků, zvýraznění) jde s textem.
    - Ostatní `onX` zůstávají nepřipojené: tlačítka lišty, breakpointy, rozbalení cyklu, rychlost, „+ soubor“.
    - Synchronizace scrollu podkladu je čistě vizuální, je v komponentě editoru.
13. **Řádek vstupu má v typech dvě čísla:**
    - `line`: číslo řádku, jak ho vidí sed (adresy, příkaz `=`, napříč soubory). Zobrazuje se ve StepCard jako „Řádek N“.
    - `source: { file, line } | null`: kde ten řádek leží v záložkách souborů. Podle něj se zvýrazňuje řádek v editoru.

    Převod z trace (později) dopočítá `source` z délek souborů. U přepínačů `-s` a `-i` čísla řádků začínají v každém souboru znovu. Na to bude možná potřeba doplnit do trace jméno souboru (patří do etapy funkčnosti).
14. **Přístupnost:**
    - lišta má `role="toolbar"`;
    - tlačítka mají `aria-label` a zkratku v `title` (umí to `IconButton`);
    - aktuální krok má `aria-current="step"`;
    - breakpoint je tlačítko s `aria-pressed`;
    - výstup terminálu má `aria-live="polite"`.

## Struktura (nové a změněné soubory)

```
app/src/
  theme.css                          + tokeny --term-*, --signal-soft, --stop
  cs.ts                              + terminal, files, step card; úprava starých textů
  shared/components/Icon.tsx         + ikony ovládání
  pages/DebuggerPage.tsx             skládá stránku z komponent a sample dat
  pages/DebuggerPage.module.css      mřížka stránky (dva sloupce, složení pod 1000 px)
  debugger/
    types.ts                         typy pro UI
    sample.ts                        ukázková data
    components/
      Panel.tsx / .module.css        bílá karta s hlavičkou (název + info vpravo)
      Tag.tsx / .module.css          štítek („změněno“, „pattern“, „hold“)
      ControlBar.tsx / .module.css   druhá lišta (uvnitř tlačítko Spustit a výběr rychlosti)
      Terminal.tsx / .module.css     historie příkazů + prompt
      FileTabs.tsx / .module.css     záložky souborů + editor (textarea s podkladem)
      StepCard.tsx / .module.css     kde jsme, vysvětlivka, pattern/hold
      Program.tsx / .module.css      příkazy, aktuální, breakpointy
      Steps.tsx / .module.css        kroky po cyklech
.claude/wiki/…                       stránka ke každému souboru, structure.md
```

## Ponecháno na implementaci

- Přesné rozměry, mezery a barvy tokenů `--term-*` (v rámci Danešova stylu).
- Jak se zobrazí dlouhý obsah: zalamování v pattern space, posouvání v panelech.
- Pojmenování props, pokud zůstanou jen vizuální.
