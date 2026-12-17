# Debugger UI: plán implementace

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Cíl:** Postavit vzhled stránky Debugger: lištu s krokováním, terminál, soubory, aktuální krok, program a kroky. Stránka se vykreslí z ukázkových dat a sed se nespouští.

**Architektura:**
- `DebuggerPage` skládá stránku z vizuálních komponent v `app/src/debugger/components/`.
- Komponenty dostávají data přes props typované v `app/src/debugger/types.ts` a akce jako volitelné `onX`, které v této etapě zůstávají nepřipojené.
- Data jsou v `app/src/debugger/sample.ts`: běh `sed '1!G;h;$!d' vstup.txt` na vstupu A, B, C, stojíme na kroku 7 z 15.

**Stack:** React 19, TypeScript ~7, Vite 8, CSS Modules, oxlint, Prettier. Žádné nové závislosti.

**Spec:** `docs/superpowers/specs/2026-12-06-debugger-ui-design.md`. Náhled: `.superpowers/brainstorm/107794-1796553365/content/navrh-ui.html` (lokální, v `.gitignore`).

## Globální pravidla

- Pracuje se na větvi `debugger`. Npm příkazy se spouští v `app/`.
- Necommitovat `sed-wasm/compare-failures.json`.
- České texty jsou jen v `app/src/cs.ts`. Komponenty skládají text z `cs` a dostávají data, ne věty.
- Doc komentář `/** … */` anglicky u každého exportu a u props, jejichž význam není zřejmý z názvu.
- Každá komponenta má vlastní `*.module.css` vedle sebe. Globální je jen `theme.css`. V modulech jen tokeny, žádné hex barvy.
- Kód debuggeru patří do `app/src/debugger/`. Výjimka jsou nové ikony: ty jdou do sdíleného `app/src/shared/components/Icon.tsx`.
- Komponenty jsou jen vizuální: props a volitelné `onX`, žádná logika sedu.
- Wiki se mění ve stejném commitu jako kód:
  - nový nebo změněný soubor kódu má stránku `.claude/wiki/<stejná cesta>.md`;
  - `.claude/wiki/structure.md` dostane řádek ve stromu a v indexu stránek;
  - stránka popisuje jen to, co existuje.
- Před každým commitem v `app/` projde:
  - `npm run format`;
  - `npm run lint` bez chyb;
  - `npm run build` bez chyb.
- Commity jsou malé, s krátkou zprávou ve stylu repa (`app: …`, `wiki: …`). Nikde nezmiňovat Claude a nepřidávat `Co-Authored-By`.
- Projekt nemá testovací framework a tahle etapa ho nepřidává, protože jde jen o vzhled bez logiky. Každý úkol se ověřuje typovou kontrolou (`build`), lintem a vizuální kontrolou:
  - spustit `npm run dev`;
  - Playwright screenshot `http://localhost:5173/debugger` v šířce 1440 × 900;
  - porovnat s náhledem `navrh-ui.html`.

## Na co se při review zaměřit

1. **Dlouhý obsah:**
   - řádek o 200 znacích ve `vstup.txt`;
   - 40 záznamů v terminálu;
   - pattern space s 30 řádky.

   Očekávání: panely se posouvají uvnitř, stránka nikdy nepřeteče a textarea je pořád zarovnaná s podkladem (čísla řádků, zvýraznění). Kontroly jsou v úkolech 6, 7 a 8.
2. **Úzké okno (900 px):** sloupce se složí pod sebe, stránka se posouvá svisle a lišta se zalomí, aniž by se prvky překrývaly. Kontrola je v úkolech 4 a 5.
3. **Bílé znaky v pattern/hold space:**
   - `"B\nA"` → `B↵` a pod tím `A`;
   - `""` → kurzivou „prázdný“;
   - mezery na začátku a na konci musí zůstat vidět.

   Kontrola je v úkolu 8.
4. **Jen klávesnice:** Tab projde postupně lištu, prompt, záložky, editor, breakpointy a kroky. Fokus je vidět i na tmavém terminálu. Kontrola je v úkolech 5 a 6.
5. **Před prvním spuštěním** (`run: null`):
   - tlačítka krokování a posuvník jsou zakázané a počítadlo se nezobrazuje;
   - vpravo je karta „Zatím nic neběželo“;
   - editor jde upravovat.

   Kontrola je v úkolu 4.

---

### Task 1: Tokeny a ikony

**Soubory:**
- Upravit: `app/src/theme.css` (blok `:root`)
- Upravit: `app/src/shared/components/Icon.tsx` (objekt `paths`)
- Upravit: `.claude/wiki/app/src/theme.md`, `.claude/wiki/app/src/shared/components/Icon.md`

**Rozhraní:**
- Vytváří tokeny `--signal-soft`, `--stop`, `--term-bg`, `--term-ink`, `--term-dim`, `--term-prompt`, `--term-out`, `--term-error`, `--term-rule`.
- Rozšiřuje `IconName` o `restart`, `stepBack`, `step`, `skipCycle`, `toBreakpoint`, `play`, `pause`, `plus`.

- [ ] **Krok 1: Přidat tokeny do `:root` v `theme.css`**

  Pod `--signal` přidej:
  - `--signal-soft: #e3ebf8;`: aktuální řádek a krok;
  - `--stop: #c8432c;`: breakpoint.

  Komentář nad `--signal` uprav na: „The only accent: school ink. Brand, active tab, focus, links. --stop is reserved for breakpoints.“

  Nový blok s komentářem „Terminal (dark): sed's command line and output“:

  | Token | Hodnota |
  |---|---|
  | `--term-bg` | `var(--ink)` |
  | `--term-ink` | `#e6e9ee` |
  | `--term-dim` | `#8b95a3` |
  | `--term-prompt` | `#7fa6e8` |
  | `--term-out` | `#b8f0c6` |
  | `--term-error` | `#ff9b8a` |
  | `--term-rule` | `#2a2f38` |

- [ ] **Krok 2: Přidat ikony do `paths` v `Icon.tsx`**

  Všechny ve stejném stylu, viewBox 24 a jen tah:

  | Ikona | Cesty |
  |---|---|
  | `restart` | `<path d="M6 5v14" /><path d="M18 6l-8 6 8 6z" />` |
  | `stepBack` | `<path d="M15 6l-6 6 6 6" />` |
  | `step` | `<path d="M9 6l6 6-6 6" />` |
  | `skipCycle` | `<path d="M5 6l6 6-6 6" /><path d="M13 6l6 6-6 6" />` |
  | `toBreakpoint` | `<path d="M3 12h9" /><path d="M9 8l4 4-4 4" /><circle cx="18.5" cy="12" r="2.5" />` |
  | `play` | `<path d="M8 5v14l11-7z" />` |
  | `pause` | `<path d="M8 5v14" /><path d="M16 5v14" />` |
  | `plus` | `<path d="M12 5v14" /><path d="M5 12h14" />` |

  Uprav komentář u ikon, kde se vyjmenovávají.

- [ ] **Krok 3: Aktualizovat wiki stránky `theme.md` a `Icon.md`** (nové tokeny a ikony)

- [ ] **Krok 4: Ověřit**

  `npm run format && npm run lint && npm run build` v `app/` projde bez chyb.

- [ ] **Krok 5: Commit**

```bash
git add app/src/theme.css app/src/shared/components/Icon.tsx .claude/wiki/app/src/theme.md .claude/wiki/app/src/shared/components/Icon.md
git commit -m "app: debugger tokens and icons"
```

### Task 2: Typy a ukázková data

**Soubory:**
- Vytvořit: `app/src/debugger/types.ts`, `app/src/debugger/sample.ts`
- Vytvořit: `.claude/wiki/app/src/debugger/types.md`, `.claude/wiki/app/src/debugger/sample.md`
- Upravit: `.claude/wiki/structure.md` (strom `debugger/` a index stránek)

**Rozhraní:**
- Vytváří typy pro všechny další úkoly (přesně takhle):

```ts
import type { cs } from "../cs";
import type { Command } from "../shared/sed/commands";

/** Playback speed. */
export type Speed = keyof typeof cs.speeds;
/** Marker of a step in the step list. */
export type StepTag = keyof typeof cs.steps.tags;

/** One command typed into the terminal and what sed answered. */
export type TerminalEntry = {
	/** The command line as typed, e.g. "sed -n '$p' vstup.txt". */
	command: string;
	/** sed's stdout; for the run being stepped, only the output up to the current step. */
	output: string;
	/** sed's stderr, as sed printed it. */
	error?: string;
	/** Set on the entry whose run is being stepped through. */
	stepping?: { step: number; total: number };
};

/** A virtual file in the files panel. */
export type SedFile = { name: string; text: string };

/** Where an input line lies in the files (line from 1). */
export type SourceLine = { file: string; line: number };

/** What happened in a step. code = the command as sed printed it, e.g. "1!G". */
export type StepEvent =
	| { kind: "read"; line: number }
	| { kind: "command"; command: Command; code: string; skipped: boolean }
	| { kind: "endCycle" };

/** One row of the step list. n counts from 1 over the whole run. */
export type Step = { n: number; event: StepEvent; tags: StepTag[] };
/** Steps of one sed cycle. */
export type Cycle = { n: number; steps: Step[] };

/** sed state after the current step. */
export type Snapshot = {
	step: number;
	total: number;
	cycle: number;
	/** sed's line number (as addresses and "=" see it, counted across files). */
	line: number;
	/** Where that line lies in the file tabs; null when it is not in any (e.g. after the last line). */
	source: SourceLine | null;
	event: StepEvent;
	/** Index into Run.program of this step's command (command steps only). */
	command?: number;
	pattern: string;
	hold: string;
	patternChanged: boolean;
	holdChanged: boolean;
};

/** A sed run being stepped through. */
export type Run = {
	/** Commands as sed parsed and printed them, by index. */
	program: string[];
	/** Indexes into program with a breakpoint. */
	breakpoints: number[];
	cycles: Cycle[];
	current: Snapshot;
};

/** Everything the debugger page shows. */
export type DebuggerView = {
	terminal: TerminalEntry[];
	prompt: string;
	files: SedFile[];
	activeFile: string;
	speed: Speed;
	playing: boolean;
	/** null = nothing has run yet. */
	run: Run | null;
};
```

- Vytváří `export const sampleView: DebuggerView` a `export const idleView: DebuggerView` v `sample.ts`.

- [ ] **Krok 1: Napsat `types.ts`** přesně podle bloku výše.

- [ ] **Krok 2: Napsat `sample.ts`**

  Hlavička souboru: komentář, že data jsou ručně přepsaný běh GNU sedu a slouží jen k ukázce UI.

  `sampleView`:
  - `terminal`, tři záznamy:
    1. `{ command: "sed -n '$p' vstup.txt", output: "C\n" }`
    2. `{ command: "sed 's/a/b' vstup.txt", output: "", error: "sed: -e expression #1, char 5: unterminated `s' command" }`
    3. `{ command: "sed '1!G;h;$!d' vstup.txt", output: "", stepping: { step: 7, total: 15 } }`
  - `prompt: ""`
  - `files: [{ name: "vstup.txt", text: "A\nB\nC\n" }, { name: "skript.sed", text: "1!G\nh\n$!d\n" }]`
  - `activeFile: "vstup.txt"`, `speed: "medium"`, `playing: false`
  - `run`:
    - `program: ["1!G", "h", "$!d"]`, `breakpoints: [1]`
    - `cycles`: 3 cykly po 5 krocích (n 1–15). Každý cyklus obsahuje:
      - `read` (line 1, 2, 3);
      - `1!G`: v cyklu 1 `skipped: true` a tagy `["skipped"]`, jinak `["pattern"]`;
      - `h`: `["hold"]`;
      - `$!d`: v cyklech 1–2 provedený `[]`, v cyklu 3 `skipped: true` a `["skipped"]`;
      - `endCycle`: v cyklu 3 `["output"]`, jinak `[]`.
    - `current`: `{ step: 7, total: 15, cycle: 2, line: 2, source: { file: "vstup.txt", line: 2 }, event: { kind: "command", command: "G", code: "1!G", skipped: false }, command: 0, pattern: "B\nA", hold: "A", patternChanged: true, holdChanged: false }`

  `idleView`:

  ```ts
  { terminal: [], prompt: "", files: [{ name: "vstup.txt", text: "" }], activeFile: "vstup.txt", speed: "medium", playing: false, run: null }
  ```

- [ ] **Krok 3: Wiki**

  Vytvoř stránky `types.md` a `sample.md`. Do stromu ve `structure.md` přidej:

  ```
  debugger/
    types.ts   UI data types
    sample.ts  sample run for the UI
  ```

  Do indexu přidej odkazy na nové stránky.

- [ ] **Krok 4: Ověřit**

  `npm run format && npm run lint && npm run build` projde. Typová kontrola potvrdí, že `sample.ts` odpovídá typům.

- [ ] **Krok 5: Commit** `app: debugger view types and sample data` (soubory z tohoto úkolu)

### Task 3: Panel a Tag

**Soubory:**
- Vytvořit: `app/src/debugger/components/Panel.tsx`, `Panel.module.css`, `Tag.tsx`, `Tag.module.css`
- Vytvořit: wiki stránky ke všem čtyřem souborům
- Upravit: `structure.md`

**Rozhraní:**
- `export function Panel(props: { title?: string; meta?: ReactNode; dark?: boolean; className?: string; children: ReactNode })`
  - `<section>` s hlavičkou `<h2>` (výška 42 px; title vlevo, meta vpravo, tlumeně) a tělem, které se posouvá samo (`min-height: 0; overflow: auto`);
  - bez `title` se hlavička nevykreslí;
  - `dark` použije tokeny `--term-*`;
  - zaoblení `--r-panel`, stín `--shadow-zone`.
- `export function Tag(props: { tone?: "neutral" | "signal"; children: string })`
  - malý štítek, zaoblení `--r-chip`, 11–12 px;
  - `signal` = text `--signal` na `--signal-soft`;
  - `neutral` = `--graphite` na `--sunken`.

- [ ] **Krok 1: Napsat obě komponenty a CSS** podle rozhraní (vzhled podle `.panel`, `.ph`, `.tag` v `mock.css` náhledu)
- [ ] **Krok 2: Wiki** (4 stránky, řádky ve `structure.md`)
- [ ] **Krok 3: Ověřit:** `npm run format && npm run lint && npm run build` projde
- [ ] **Krok 4: Commit** `app: debugger panel and tag`

### Task 4: Kostra stránky

**Soubory:**
- Upravit: `app/src/pages/DebuggerPage.tsx`
- Vytvořit: `app/src/pages/DebuggerPage.module.css`
- Upravit: `app/src/cs.ts` (nový klíč `idle`)
- Wiki: `DebuggerPage.md` (přepsat), nová `DebuggerPage.module.md`, `cs.md`, `structure.md`

**Rozhraní:**
- Spotřebovává `Panel` (úkol 3), `sampleView` a `idleView` (úkol 2).
- Stránka drží:

  ```ts
  const [prompt, setPrompt] = useState(sampleView.prompt);
  const [files, setFiles] = useState(sampleView.files);
  const [activeFile, setActiveFile] = useState(sampleView.activeFile);
  ```

  Ostatní hodnoty bere přímo ze `sampleView`.
- Další úkoly vkládají komponenty do připravených slotů: `bar`, `left` (nahoře terminál, dole soubory), `right`.

- [ ] **Krok 1: Texty do `cs.ts`** (nový klíč za `placeholder`, přesný text)

```ts
	idle: {
		title: "Zatím nic neběželo",
		text: "Napiš příkaz do terminálu a stiskni Enter. Tady pak uvidíš kroky, pattern a hold space.",
	},
```

- [ ] **Krok 2: Mřížka stránky v `DebuggerPage.module.css`**
  - `.page`: sloupec přes celou výšku:
    - nahoře slot lišty (`flex: none`);
    - pod ním `.body`: `display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 16px var(--gap-window) 20px; min-height: 0; flex: 1`.
  - `.left` a `.right`: sloupce flexem, `gap: 16px; min-height: 0`.
  - Vlevo terminál `flex: 1.15`, soubory `flex: 1`. Vpravo karta kroku `flex: none`, dvojice Program | Kroky (`.pair`, grid 1fr 1fr) `flex: 1`.
  - `@media (max-width: 1000px)`:
    - `.body` má jeden sloupec a `.page` má `overflow: auto`;
    - panely mají `min-height: 320px`, aby se při složení neslisovaly.

- [ ] **Krok 3: `DebuggerPage.tsx`**
  - vykreslí sloty;
  - když `run === null`, je v `right` jeden `Panel` s `cs.idle.title` (tučně) a `cs.idle.text`, vycentrovaný;
  - ostatní sloty jsou zatím prázdné `<div>`, komponenty je vyplní v dalších úkolech.

- [ ] **Krok 4: Ověřit**
  - `npm run format && npm run lint && npm run build` projde;
  - `npm run dev`, screenshot `/debugger` při 1440 × 900: dva sloupce pod navbarem, stránka nepřetéká;
  - dočasně přepnout na `idleView`: vpravo je karta „Zatím nic neběželo“; přepnutí vrátit;
  - při šířce 900 px jsou sloupce pod sebou a stránka se posouvá.

- [ ] **Krok 5: Commit** `app: debugger page layout`

### Task 5: Ovládací lišta

**Soubory:**
- Vytvořit: `app/src/debugger/components/ControlBar.tsx`, `ControlBar.module.css`
- Upravit: `app/src/pages/DebuggerPage.tsx` (slot `bar`)
- Wiki: 2 nové stránky, `DebuggerPage.md`, `structure.md`

**Rozhraní:**

```ts
type ControlBarProps = {
	/** Current step and step count; null = nothing has run yet (stepping disabled). */
	position: { step: number; total: number } | null;
	playing: boolean;
	speed: Speed;
	onRun?: () => void;
	onRestart?: () => void;
	onStepBack?: () => void;
	onStep?: () => void;
	onSkipCycle?: () => void;
	onToBreakpoint?: () => void;
	onTogglePlay?: () => void;
	onSpeed?: (speed: Speed) => void;
	onJump?: (step: number) => void;
};
export function ControlBar(props: ControlBarProps);
```

- [ ] **Krok 1: Napsat `ControlBar`**
  - `<div role="toolbar" aria-label={cs.toolbar.stepping}>`, bílé pozadí, výška 54 px, spodní linka `--rule`;
  - pořadí:
    1. tlačítko Spustit: privátní komponenta v souboru, `<button>` s ikonou `play`, textem `cs.toolbar.run` a menším `cs.toolbar.runKey`; pozadí `--signal`, bílý text, zaoblení 999px, výška `--h-ctl`;
    2. oddělovač;
    3. `IconButton` (ghost):
       - `restart` / `cs.toolbar.restart`;
       - `stepBack` / `stepBack` + `stepBackKey`;
       - `step` / `step` + `stepKey`;
       - `skipCycle` / `skipCycle`;
       - `toBreakpoint` / `toBreakpoint` + `toBreakpointKey`;
    4. oddělovač;
    5. `IconButton` `play`/`pause` s `cs.toolbar.play`/`pause` podle `playing`;
    6. `<select aria-label={cs.toolbar.speed}>` s volbami `cs.speeds`, stylovaný jako pilulka (`--sunken`);
    7. posuvník `<input type="range" min=1 max=total value=step aria-label={cs.hero.progress}>` přes zbylou šířku;
    8. `cs.hero.stepOf(step, total)`.
  - Když `position === null`: Spustit je aktivní, ostatní tlačítka, výběr rychlosti a posuvník jsou `disabled` a počítadlo se nevykreslí.
  - `stepBack` a `restart` jsou zakázané na kroku 1, `step` a `skipCycle` na posledním.
  - Lišta má `flex-wrap: wrap`, aby se při 900 px zalomila.
- [ ] **Krok 2: Vložit do stránky** s `position={sampleView.run && { step: run.current.step, total: run.current.total }}`. `onX` nepřipojovat.
- [ ] **Krok 3: Ověřit**
  - build, lint a format projdou;
  - screenshot odpovídá liště v náhledu;
  - Tab projde všechna tlačítka, výběr i posuvník a fokus je vidět;
  - při 900 px se lišta zalomí bez překryvu;
  - s `idleView` jsou ovládací prvky zakázané.
- [ ] **Krok 4: Commit** `app: debugger control bar`

### Task 6: Terminál

**Soubory:**
- Vytvořit: `app/src/debugger/components/Terminal.tsx`, `Terminal.module.css`
- Upravit: `app/src/cs.ts` (klíč `terminal`), `DebuggerPage.tsx` (slot left/top)
- Wiki: 2 nové stránky, `cs.md`, `DebuggerPage.md`, `structure.md`

**Rozhraní:**

```ts
type TerminalProps = {
	entries: TerminalEntry[];
	prompt: string;
	onPromptChange?: (text: string) => void;
	/** Enter without Shift. */
	onSubmit?: () => void;
};
export function Terminal(props: TerminalProps);
```

- [ ] **Krok 1: Texty do `cs.ts`** (přesný text)

```ts
	terminal: {
		title: "Terminál",
		keys: "Enter spustí · Shift+Enter nový řádek",
		example: "Napiš příkaz sed, třeba: sed 's/kočka/pes/' vstup.txt",
		prompt: "Příkaz sed",
		stepping: (step: number, total: number) => `krok ${step} z ${total}`,
	},
```

- [ ] **Krok 2: Napsat `Terminal`**
  - `Panel dark title={cs.terminal.title} meta={cs.terminal.keys}`;
  - tělo je jeden posouvaný blok (`--font-mono`, 13.5 px, výška řádku 1.6, `white-space: pre-wrap`);
  - každý záznam:
    - řádek `$ ` (barva `--term-prompt`) + `command`;
    - pod ním `output` (`--term-out`);
    - `error` (`--term-error`);
    - u záznamu se `stepping` ještě tlumený řádek `(${cs.terminal.stepping(step, total)})`, a když je `output` prázdný, za ním ` ${cs.output.nothingToStep}`;
    - mezi záznamy prázdný řádek;
  - bez záznamů je tlumeně `cs.terminal.example`;
  - výstupní část má `aria-live="polite"`;
  - na konci prompt: `$ ` + `<textarea rows={počet řádků promptu} aria-label={cs.terminal.prompt} spellCheck={false}>`, průhledné pozadí, barva `--term-ink`, bez okraje a bez změny velikosti;
  - `onKeyDown`: Enter bez Shiftu → `preventDefault()` a `onSubmit?.()`;
  - fokus je vidět jako outline 2 px v `--term-prompt`, protože `--signal` na tmavém pozadí nejde vidět;
  - po vykreslení se tělo posune dolů na prompt (`useEffect` při změně `entries`).
- [ ] **Krok 3: Vložit do stránky**: `entries={sampleView.terminal}`, `prompt` a `onPromptChange={setPrompt}` ze stavu stránky.
- [ ] **Krok 4: Ověřit**
  - build, lint a format projdou;
  - screenshot odpovídá náhledu;
  - do promptu jde psát a Shift+Enter přidá řádek;
  - dočasně 40 záznamů v `sample.ts`: terminál se posouvá uvnitř a stránka se nenatáhne; vrátit;
  - Tab do promptu ukáže viditelný fokus.
- [ ] **Krok 5: Commit** `app: debugger terminal`

### Task 7: Soubory a editor

**Soubory:**
- Vytvořit: `app/src/debugger/components/FileTabs.tsx`, `FileTabs.module.css`
- Upravit: `app/src/cs.ts` (klíč `files`), `DebuggerPage.tsx` (slot left/bottom)
- Wiki: 2 nové stránky, `cs.md`, `DebuggerPage.md`, `structure.md`

**Rozhraní:**

```ts
type FileTabsProps = {
	files: SedFile[];
	active: string;
	/** Line to highlight; shown only when highlight.file === active. */
	highlight: SourceLine | null;
	onSelect?: (name: string) => void;
	onChange?: (name: string, text: string) => void;
	onAdd?: () => void;
};
export function FileTabs(props: FileTabsProps);
```

- [ ] **Krok 1: Texty do `cs.ts`** (přesný text)

```ts
	files: {
		label: "Soubory",
		add: "Soubor",
		lines: (n: number) => `${n} ${plural(n, "řádek", "řádky", "řádků")}`,
		empty: "prázdný",
	},
```

- [ ] **Krok 2: Napsat `FileTabs`**
  - `Panel` bez titulku;
  - nahoře řada `role="tablist" aria-label={cs.files.label}`:
    - tlačítka `role="tab"` s `aria-selected` a názvem souboru (mono);
    - tlačítko s ikonou `plus` a textem `cs.files.add`, `title={cs.input.addFile}`;
    - vpravo tlumeně `cs.files.lines(n)`, u prázdného souboru `cs.files.empty`;
  - pod ní `role="tabpanel"` s editorem.
- [ ] **Krok 3: Editor**
  - Mřížka: sloupec čísel řádků (`aria-hidden`) | oblast editoru.
  - V oblasti jsou dvě vrstvy přes sebe:
    - podklad (`aria-hidden`) s pruhem `--signal-soft` na zvýrazněném řádku;
    - průhledná `<textarea wrap="off" spellCheck={false} placeholder={cs.input.placeholder}>`.
  - Obě vrstvy i čísla mají stejné `font`, `line-height` (pevně v px, např. 24 px), `padding` a `tab-size: 8`.
  - Počet řádků = `text.split("\n").length`. Poslední prázdný řádek za koncovým `\n` se nečísluje.
  - `onScroll` na textarea posune podklad i čísla přes `transform: translate(…)` pomocí refů, bez stavu.
  - Číslo zvýrazněného řádku má barvu `--signal`.
- [ ] **Krok 4: Vložit do stránky**
  - `files`, `active` a `onSelect={setActiveFile}` ze stavu;
  - `onChange` přepíše text souboru ve stavu;
  - `highlight={run?.current.source ?? null}`.
- [ ] **Krok 5: Ověřit**
  - build, lint a format projdou;
  - screenshot: řádek 2 `vstup.txt` zvýrazněný a přepnutí na `skript.sed` ho nezvýrazní;
  - do `vstup.txt` dopsat řádek o 200 znacích a 30 řádků: posouvání vodorovně i svisle drží čísla a pruh zarovnané s textem;
  - psaní mění počet řádků vpravo nahoře.
- [ ] **Krok 6: Commit** `app: debugger file tabs`

### Task 8: Karta aktuálního kroku

**Soubory:**
- Vytvořit: `app/src/debugger/components/StepCard.tsx`, `StepCard.module.css`
- Upravit: `DebuggerPage.tsx` (slot right/top)
- Wiki: 2 nové stránky, `DebuggerPage.md`, `structure.md`

**Rozhraní:** `export function StepCard(props: { snapshot: Snapshot })`

- [ ] **Krok 1: Napsat `StepCard`** (texty jen ze stávajících `cs.hero`, `cs.steps`, `cs.state` a funkcí `commandName` a `commandExplain` ze `shared/sed/commands.ts`)
  - Bílý `Panel` bez titulku.
  - Tlumený řádek: `[cs.hero.stepOf(step, total), cs.steps.cycle(cycle), cs.hero.line(line)].join(" · ")`.
  - Vysvětlivka:

    | Událost | Text |
    |---|---|
    | `read` | `cs.hero.read(line)` |
    | `endCycle` | `cs.hero.endCycle` |
    | `command`, přeskočený | `code` jako `<code>` (bílý text na `--signal`) + **`commandName`:** + `cs.hero.skipped` |
    | `command`, jinak | totéž, ale místo `skipped` je `commandExplain` + `cs.hero.changed(patternChanged, holdChanged)` |

  - Paměť: dva boxy vedle sebe (`cs.state.pattern`, `cs.state.hold`).
    - Změněný box má okraj `--signal` a `Tag tone="signal"` s `cs.state.changed`.
    - Obsah je `<pre>`, každé `\n` se zobrazí jako `↵` (barva `--rule-strong`, `aria-hidden`) a zalomení.
    - Prázdný řetězec se zobrazí kurzivou jako `cs.state.empty`.
    - Text se zalamuje (`white-space: pre-wrap; overflow-wrap: anywhere`).
    - Box má `max-height: 40vh` a posouvá se.
- [ ] **Krok 2: Vložit do stránky:** `snapshot={run.current}`, když `run` není `null`.
- [ ] **Krok 3: Ověřit**
  - build, lint a format projdou;
  - screenshot odpovídá náhledu;
  - dočasně zkusit `pattern: ""`, `pattern: "  x  "` a pattern s 30 řádky: „prázdný“ kurzivou, mezery zůstanou, box se posouvá;
  - dočasně `event` typu `read` a `endCycle`: správné věty;
  - vše vrátit.
- [ ] **Krok 4: Commit** `app: debugger step card`

### Task 9: Program

**Soubory:**
- Vytvořit: `app/src/debugger/components/Program.tsx`, `Program.module.css`
- Upravit: `app/src/cs.ts` (`program.subtitle`), `DebuggerPage.tsx` (slot right/pair vlevo)
- Wiki: 2 nové stránky, `cs.md`, `DebuggerPage.md`, `structure.md`

**Rozhraní:**

```ts
type ProgramProps = {
	program: string[];
	/** Index of the current command, if the current step is a command. */
	current?: number;
	breakpoints: number[];
	onToggleBreakpoint?: (index: number) => void;
};
export function Program(props: ProgramProps);
```

- [ ] **Krok 1: Text do `cs.ts`:** do `program` přidat `subtitle: "jak ho rozebral sed",`.
- [ ] **Krok 2: Napsat `Program`**
  - `Panel title={cs.program.title} meta={cs.program.subtitle}`, tělo je `<ol>`;
  - řádek: číslo (index + 1, tlumené) | tlačítko breakpointu | kód (`<pre>`, mono; víceřádkové texty `a`/`i`/`c` se zobrazí celé);
  - tlačítko breakpointu: `aria-pressed`, `aria-label={cs.program.breakpoint(index + 1)}`, `title` se zkratkou `cs.program.breakpointKey`; zapnuté je tečka 10 px v `--stop`, vypnuté je při najetí myší obrys;
  - aktuální řádek má pozadí `--signal-soft` a `aria-current="step"`.
- [ ] **Krok 3: Vložit do stránky:** `program`, `current={run.current.command}` a `breakpoints` z `run`.
- [ ] **Krok 4: Ověřit**
  - build, lint a format projdou;
  - screenshot: `1!G` je zvýrazněný a u `h` je červená tečka;
  - Tab se dostane na tlačítka breakpointů.
- [ ] **Krok 5: Commit** `app: debugger program panel`

### Task 10: Kroky

**Soubory:**
- Vytvořit: `app/src/debugger/components/Steps.tsx`, `Steps.module.css`
- Upravit: `DebuggerPage.tsx` (slot right/pair vpravo)
- Wiki: 2 nové stránky, `DebuggerPage.md`, `structure.md`

**Rozhraní:**

```ts
type StepsProps = {
	cycles: Cycle[];
	/** Number of the current step. */
	current: number;
	/** Numbers of the cycles shown expanded. */
	expanded: number[];
	onJump?: (step: number) => void;
	onToggleCycle?: (cycle: number) => void;
};
export function Steps(props: StepsProps);
```

- [ ] **Krok 1: Napsat `Steps`**
  - `Panel title={cs.zones.steps} meta={cs.steps.count(total)}`, kde `total` je součet kroků;
  - u každého cyklu tlačítko hlavičky s `aria-expanded`: rozbalený má `cs.steps.cycle(n)`, sbalený `cs.steps.cycle(n) + " · " + cs.steps.count(k)` a znak `▸`;
  - rozbalený cyklus je seznam tlačítek kroků. Každé má tlumené číslo a text:
    - `read`: `cs.steps.read(line)`;
    - `command`: `<code>{code}</code>`;
    - `endCycle`: `cs.steps.endCycle`;
  - vpravo u kroku `Tag` pro každý tag s textem `cs.steps.tags[tag]`: tón `signal` pro `pattern`, jinak `neutral`;
  - přeskočený krok má text v `--rule-strong`;
  - aktuální krok má pozadí `--signal-soft` a `aria-current="step"`;
  - panel se posouvá uvnitř.
- [ ] **Krok 2: Vložit do stránky:** `cycles` a `current={run.current.step}` z `run`, `expanded={[run.current.cycle]}`.
- [ ] **Krok 3: Ověřit**
  - build, lint a format projdou;
  - screenshot odpovídá náhledu: cyklus 2 rozbalený, 1 a 3 sbalené s „5 kroků“, krok 7 zvýrazněný.
- [ ] **Krok 4: Commit** `app: debugger steps panel`

### Task 11: Úklid starých textů a kontrola celku

**Soubory:**
- Upravit: `app/src/cs.ts`, `.claude/wiki/app/src/cs.md`, `.claude/wiki/structure.md` (sekce Purpose: debugger už není „empty“)

- [ ] **Krok 1: Smazat z `cs.ts` klíče, které nový návrh nepoužívá**
  - Mazat: `options`, `encodings`, `layout`, `scriptModeLabel`, `scriptModes`, `inputModeLabel`, `inputModes`, `outputModeLabel`, `outputModes`, `script`, `hero.idle`, `notices.text.demo`.
  - Ponechat:
    - `optionLabels`: později poslouží k vysvětlení přepínačů;
    - `zones`: `Steps` používá `zones.steps`.
  - Před smazáním každého klíče ověřit, že ho nic nepoužívá: `grep -rn "cs\.<klíč>\|<klíč>:" app/src` (kromě `cs.ts`).
- [ ] **Krok 2: Opravit komentář nahoře v `cs.ts`**, pokud odkazuje na neexistující soubory.
- [ ] **Krok 3: Ověřit celek**
  - build, lint a format projdou;
  - screenshoty `/debugger` při 1440 × 900 a 900 × 900 a s `idleView`;
  - projít body z „Na co se při review zaměřit“.
- [ ] **Krok 4: Commit** `app: remove unused debugger texts`
