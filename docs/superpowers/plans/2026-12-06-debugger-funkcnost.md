# Debugger: funkčnost – plán implementace

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Cíl:** Napojit hotové UI debuggeru na skutečný GNU sed. Příkaz z terminálu se spustí, z trace vzniknou kroky a krokování, breakpointy, přehrávání a soubory fungují.

**Architektura:**
- Sed (`sed-wasm`) proběhne jednou s trace. Čisté funkce udělají z trace seznam stavů po krocích:
  - `shared/sed/shell.ts`: příkazová řádka → slova;
  - `shared/sed/runSed.ts`: spuštění;
  - `shared/sed/trace.ts`: stream → události;
  - `shared/sed/recording.ts`: události → kroky;
  - `debugger/stepping.ts`: kam skočit;
  - `debugger/files.ts`: záložky.
- Jádro (`shared/sed/`) používá i průvodce, proto leží ve sdílené složce. Typy `DebugCommand`, `StepState`, `Recording` a `StepEvent` jsou v `app/src/shared/sed/types.ts`.
- Hook `useDebugger` drží stav stránky a akce. Komponenty zůstávají vizuální.

**Stack:** React 19, TypeScript ~7, Vite 8, CSS Modules, oxlint, Prettier. Nově Vitest (dev závislost, prostředí Node). sed-wasm se přestaví přes podman + `emscripten/emsdk`.

**Spec:** `docs/superpowers/specs/2026-12-06-debugger-funkcnost-design.md`. Navazuje na `docs/superpowers/specs/2026-12-06-debugger-ui-design.md`. Rozhodnutí specu se v plánu odkazují jako „spec R*n*“.

## Globální pravidla

- Pracuje se na větvi `debugger`. Npm příkazy se spouští v `app/`.
- Necommitovat `sed-wasm/compare-failures.json`.
- Pravidla z `.claude/CLAUDE.md` platí beze změny:
  - české texty jen v `app/src/cs.ts`; logika vrací kódy, ne věty;
  - doc komentáře anglicky;
  - každá komponenta má vlastní CSS modul;
  - komponenty jsou jen vizuální.
- **Wiki** se mění ve stejném commitu jako kód:
  - každý nový nebo změněný soubor kódu (včetně `app/tests/*.ts`) má stránku `.claude/wiki/<stejná cesta>.md`;
  - `structure.md` dostane řádek ve stromu a v indexu;
  - stránka testu vyjmenuje jeho případy.
- **Před každým commitem** v `app/`: `npm run format`, `npm run lint`, `npm run build`, `npm test`, vše bez chyb.
- **Commity** jsou malé, krátká zpráva ve stylu repa (`app: …`, `sed-wasm: …`, `docs: …`). Nikde nezmiňovat Claude a nepřidávat `Co-Authored-By`.
- **TDD:**
  - logika (úkoly 1–6 a `files.ts` v úkolu 9): nejdřív test, sledovat, že selže, pak kód;
  - napojení na UI (úkoly 7–9): RED je typová chyba (stránka použije akci nebo prop dřív, než existuje), GREEN je build, pak kontrola v prohlížeči.
- **Kontrola v prohlížeči:** `npm run dev`, Playwright na `http://localhost:5173/debugger`, 1440 × 900. Kroky klikání a očekávané hodnoty jsou v úkolu.
- **Konstanty ze specu:**
  - `STEP_LIMIT = 20_000`;
  - `STDOUT_CAP = 32 * 1024 * 1024`;
  - rychlosti `slow: 1`, `medium: 3`, `fast: 10` kroků za sekundu;
  - okno panelu Kroky 200 kroků;
  - pracovní adresář sedu `/work`.

## Na co se při review zaměřit

1. **Nekonečný nebo obří běh:**
   - `sed ':a;ba' vstup.txt`: jeden cyklus s 20 000 kroky;
   - `sed 'H;$!d' velky.txt`: 2000 řádků.

   Očekávání: UI reaguje (spuštění pod ~0,5 s) a terminál ukáže zprávu o limitu. Panel Kroky ukáže okno 200 kroků s řádky „N … není zobrazeno“, posuvník a skoky fungují. Kontrola je v úkolu 8.
2. **Klávesové zkratky proti psaní:**
   - F5 nesmí obnovit stránku;
   - Ctrl+Enter spustí příkaz i z editoru souboru;
   - F9/F10 fungují i s fokusem v editoru;
   - s otevřeným oknem O programu nedělají nic.

   Kontrola je v úkolu 8.
3. **Úprava souborů po běhu:**
   - po změně vstupu se ukáže upozornění a kroky dál ukazují starý běh;
   - Spustit znovu upozornění zruší;
   - `-i` upozornění nevyvolá;
   - příkaz s odkazem na smazaný nebo přejmenovaný soubor ukáže chybu sedu.

   Kontrola je v úkolu 9.
4. **Čeština a emoji ve vstupu:** `s/./X/` na „čau“ dá „Xau“. Pattern space, výstup v terminálu i zvýraznění řádku v editoru sedí. Test je v úkolu 5, kontrola v prohlížeči v úkolu 7.
5. **Rychlé opakované Enter:** druhý Enter během běžícího spuštění se ignoruje, v terminálu nevznikne rozbitý záznam. Kontrola je v úkolu 7.

---

### Task 1: Vitest a spuštění sedu (`runSed`)

**Files:**
- Modify: `app/src/shared/sed/sed.d.mts`: k `FS` přidat `mkdir(path)`, `chdir(path)`, `readdir(path): string[]`, `readFile(path, { encoding: "utf8" }): string`, `stat(path): { mode: number }`, `isFile(mode): boolean`.
- Create: `app/src/shared/sed/runSed.ts`
- Test: `app/tests/runSed.test.ts`
- Wiki:
  - nové stránky `app/src/shared/sed/runSed.md` a `app/tests/runSed.test.md`;
  - úprava `app/src/shared/sed/sed.d.md`;
  - `structure.md`: strom a index.

**Interfaces:**
- Produces:
  ```ts
  export const STEP_LIMIT = 20_000;
  export const STDOUT_CAP = 32 * 1024 * 1024;
  export type SedResult = {
  	status: number;      // exit status (ExitStatus.status when sed calls exit())
  	stream: string;      // stdout as UTF-8: sed's output interleaved with trace records
  	stderr: string;
  	files: SedFile[];    // regular files in /work after the run, sorted by name
  	tooLarge: boolean;   // stdout passed the cap and the run was cut
  };
  export function runSed(args: string[], files: SedFile[], options?: { limit?: number; cap?: number }): Promise<SedResult>;
  ```

- [ ] **Step 1: Ověřit Vitest.** Vitest je nainstalovaný z úkolu 1 průvodce (skript `test`, `tests` v `tsconfig.app.json`), krok se jen ověří: `npm test` běží.

- [ ] **Step 2: Napsat failing test `app/tests/runSed.test.ts`.** Importy z `vitest`, žádné globály. Případy:

  ```ts
  const v = (text: string) => [{ name: "vstup.txt", text }];
  it("runs sed with the trace", async () => {
  	const r = await runSed(["1!G;h;$!d", "vstup.txt"], v("A\nB\nC\n"));
  	expect(r.status).toBe(0);
  	expect(r.stream).toContain('\x1e{"e":"run"}\n');
  	expect(r.stream).toContain("C\nB\nA\n");
  });
  it("reports a script error", async () => {
  	const r = await runSed(["s/a/b", "vstup.txt"], v("A\n"));
  	expect(r.status).toBe(1);
  	expect(r.stderr).toBe("sed: -e expression #1, char 5: unterminated `s' command\n");
  	expect(r.stream).not.toContain('"e":"run"');
  });
  it("reports a missing input file", async () => { /* ["p","nic.txt"] → status 2, stderr "sed: can't read nic.txt: No such file or directory\n" */ });
  it("returns the exit code of q", async () => { /* ["2q5","vstup.txt"] na "a\nb\nc\n" → status 5 */ });
  it("reads files back after -i", async () => { /* ["-i","s/a/X/","vstup.txt"] na "a\nb\n" → files obsahuje { name: "vstup.txt", text: "X\nb\n" } */ });
  it("returns files written by w", async () => { /* ["w out.txt","vstup.txt"] na "a\nb\n" → files obsahuje { name: "out.txt", text: "a\nb\n" } */ });
  it("stops at the step limit", async () => { /* [":a;ba","vstup.txt"], { limit: 12 } → status 4, stream končí '\x1e{"e":"limit"}\n' */ });
  it("cuts a too large stdout", async () => { /* ["p","vstup.txt"] na 50 řádků "abcdefghij", { cap: 100 } → tooLarge true */ });
  ```

- [ ] **Step 3: Ověřit, že test selže.**
  Run: `npm test -- tests/runSed.test.ts`
  Expected: FAIL, nenalezený modul `../src/shared/sed/runSed`.

- [ ] **Step 4: Implementovat `runSed`.** Podle spec R5:
  - pro každý běh nová instance `createSed({ thisProgram: "sed", preRun: [...] })`;
  - v `preRun`:
    - `ENV.SED_TRACE = String(limit)`;
    - `FS.init(() => null, stdout, stderr)`; v `preRun` to musí být, protože po startu `FS.init` spadne na EEXIST;
    - `FS.mkdir("/work")` a `FS.chdir("/work")`;
  - **stdout:** bajty do rostoucího `Uint8Array`. Nad `cap` callback vyhodí vlastní chybu, `tooLarge` je `true` a status 4;
  - po startu zapsat soubory a pak `callMain(args)`;
  - **výjimky z `callMain`:**
    - `ExitStatus` (má `status`) → status;
    - vlastní chyba stropu → `tooLarge`;
    - cokoli jiného se vyhodí dál;
  - **výsledek:** stdout a stderr dekódovat přes `TextDecoder`, přečíst zpět běžné soubory z `/work` a seřadit je podle jména.

  Když se `sed.wasm` pod Vitestem nenačte, vyřešit to v `vite.config.ts` nebo v konfiguraci Vitestu a zapsat to jako Ruling.

- [ ] **Step 5: Ověřit, že test projde.**
  Run: `npm test -- tests/runSed.test.ts`
  Expected: PASS 8/8.

- [ ] **Step 6: Commit.** `git commit -m "app: run sed-wasm with vitest tests"`

---

### Task 2: `trace.patch` v2 a přestavba sed-wasm

**Files:**
- Modify: `sed-wasm/trace.patch` (`sed/execute.c`, nově i `sed/compile.c`)
- Modify (generované): `app/src/shared/sed/sed.mjs`, `app/src/shared/sed/sed.wasm`
- Test: `app/tests/runSed.test.ts` (nové případy)
- Wiki: `structure.md`, sekce sed-wasm. Tabulka protokolu: `c` v `code`, `f` v `read`/`cmd`/`end`, jména návěští. Do build details: patch se aplikuje jen na čerstvě stažený strom.

**Interfaces:**
- Produces (formát trace, ze kterého čte úkol 4):
  - `{"e":"code","i":N,"c":"G"}`, za ním text příkazu;
  - `{"e":"read","f":"vstup.txt","line":1,"p":"A","h":""}`;
  - `{"e":"cmd","i":0,"skip":true,"f":"vstup.txt","line":1,…}`;
  - `{"e":"end","f":…,"line":…,"p":…,"h":…}`;
  - `f` je `"-"` pro stdin. Návěští se v `code` vypíšou jménem (`:end`, `b end`).

- [ ] **Step 1: Přidat failing testy do `runSed.test.ts`.**

  ```ts
  it("code records carry the command letter", async () => {
  	const r = await runSed(["1!G;h;$!d", "vstup.txt"], v("A\nB\nC\n"));
  	expect(r.stream).toContain('\x1e{"e":"code","i":0,"c":"G"}\n1! G\n');
  	expect(r.stream).toContain('\x1e{"e":"code","i":2,"c":"d"}\n$! d\n');
  });
  it("step records carry the input file", async () => {
  	const r = await runSed(["1!G;h;$!d", "vstup.txt"], v("A\nB\nC\n"));
  	expect(r.stream).toContain('\x1e{"e":"read","f":"vstup.txt","line":1,"p":"A","h":""}\n');
  });
  it("labels keep their names", async () => {
  	const r = await runSed(["bend;p;:end", "vstup.txt"], v("a\n"));
  	expect(r.stream).toContain('{"e":"code","i":0,"c":"b"}\nb end\n');
  	expect(r.stream).toContain('{"e":"code","i":2,"c":":"}\n:end\n');
  });
  ```

- [ ] **Step 2: Ověřit, že testy selžou.**
  Run: `npm test -- tests/runSed.test.ts`
  Expected: FAIL ve 3 nových případech; stará wasm nemá `c` ani `f` a vypíše `:(null)`.

- [ ] **Step 3: Odložit starý build strom.** `mv sed-wasm/sed-4.9 sed-wasm/sed-4.9.old`. Nemazat: obsahuje neuloženou úpravu `compile.c`, která se teprve přenáší do patche.

- [ ] **Step 4: Vyrobit patch v2.**
  1. V dočasné složce (scratchpad) rozbalit čistý `sed-4.9.tar.xz` z ftp.gnu.org.
  2. `git init`, commit a `git apply` stávajícího `trace.patch`.
  3. Upravit:
     - **`execute.c`:**
       - `trace_str` rozdělit na `trace_bytes(const unsigned char *, size_t)` se stejným escapováním, aby šlo vypsat i jméno souboru;
       - `trace_state` vypíše před `line` `,"f":` + jméno `input->in_file_name` (při `NULL` prázdný řetězec);
       - záznam `code` vypíše `"c":"%c"` s `the_program->v[i].cmd`.
     - **`compile.c`:** v `case ':'` po `setup_label`:
       ```c
       /* SEDid: the trace prints label names too */
       if (debug || getenv ("SED_TRACE"))
         cur_cmd->x.label_name = strdup (label);
       ```
       Je to stejná úprava jako v `sed-4.9.old/sed/compile.c`.
  4. `git diff > <repo>/sed-wasm/trace.patch`.

- [ ] **Step 5: Přestavět.**
  Run: `sh sed-wasm/build.sh`. Poprvé se stáhne image `emscripten/emsdk` a strom se stáhne znovu, protože `sed-4.9` chybí.
  Expected: na konci `ls -l` ukáže nové `sed.mjs` a `sed.wasm`.

  Když build nejde (podman, síť, image), **zastavit a zeptat se uživatele** (spec R3).

- [ ] **Step 6: Ověřit, že testy projdou.**
  Run: `npm test`
  Expected: PASS všech 11 případů v `runSed.test.ts`.

- [ ] **Step 7: Commit.** `git commit -m "sed-wasm: command letter and file name in trace"`. Commit obsahuje `trace.patch`, `sed.mjs`, `sed.wasm`, test a wiki. `sed-4.9.old` zůstane mimo git; v závěrečné zprávě uživateli napsat, že ho může smazat.

---

### Task 3: Lexer příkazové řádky (`shell.ts`)

**Files:**
- Create: `app/src/shared/sed/shell.ts`
- Test: `app/tests/shell.test.ts`
- Wiki: `app/src/shared/sed/shell.md`, `app/tests/shell.test.md`, `structure.md`

**Interfaces:**
- Produces:
  ```ts
  /** Why a command line was refused; texts in cs.terminal.refusals. */
  export type ShellError = "empty" | "unclosedQuote" | "notSed" | "operator" | "variable" | "expansion" | "trailingBackslash";
  /** sed's arguments (the words after "sed"), split like a POSIX shell would; or why the line was refused. */
  export function splitCommand(line: string): { args: string[] } | { error: ShellError };
  ```

- [ ] **Step 1: Napsat failing test `app/tests/shell.test.ts`.** Dvě tabulky přes `it.each`. Vstupy jsou JS literály.

  Přijaté příkazy, `toEqual({ args })`:

  | vstup | args |
  |---|---|
  | `sed 's/a/b/' vstup.txt` | `["s/a/b/", "vstup.txt"]` |
  | `sed -n '$p' vstup.txt` | `["-n", "$p", "vstup.txt"]` |
  | `  sed   p  ` | `["p"]` |
  | `sed ''` | `[""]` |
  | `sed 's/a/b/'"g" v` | `["s/a/b/g", "v"]` |
  | `sed "s/a/\"b\"/" v` | `["s/a/\"b\"/", "v"]` |
  | `sed "s/\./x/"` | `["s/\\./x/"]` |
  | `sed "a\$b"` | `["a$b"]` |
  | `sed "s/x$/y/"` | `["s/x$/y/"]` |
  | `sed s/a\ b/c/ v` | `["s/a b/c/", "v"]` |
  | `sed '1a\` + `\n` + `text' v` | `["1a\\\ntext", "v"]` |
  | `sed p \` + `\n` + `v` | `["p", "v"]` |
  | `sed s/a*/b/ v` | `["s/a*/b/", "v"]` |
  | `sed {p}` | `["{p}"]` |
  | `sed '{a,b}'` | `["{a,b}"]` |
  | `sed p #komentar` | `["p"]` |
  | `sed p a#b` | `["p", "a#b"]` |

  Odmítnuté příkazy, `toEqual({ error })`:

  | vstup | chyba |
  |---|---|
  | `""`, `"   "`, `# jen komentar` | `empty` |
  | `sed 's/a/b`, `sed "p` | `unclosedQuote` |
  | `awk p`, `SED p` | `notSed` |
  | `sed p v \| sort` | `operator` |
  | `sed p > out`, `sed p; ls`, `sed p &` | `operator` |
  | `sed p\nsed q`, `` sed `p` `` | `operator` |
  | `sed $p v`, `sed "$p" v`, `sed ${x}`, `sed "$1"`, `sed $!d`, `sed $(p)` | `variable` |
  | `sed $'p'`, `sed $"p"`, `sed ~/x`, `sed {a,b}` | `expansion` |
  | `sed p \` | `trailingBackslash` |

- [ ] **Step 2: Ověřit, že test selže.**
  Run: `npm test -- tests/shell.test.ts`
  Expected: FAIL, modul `shell` neexistuje.

- [ ] **Step 3: Implementovat `splitCommand`.** Jeden průchod se stavy `plain`/`single`/`double` podle spec R4:
  - Slovo existuje od prvního znaku nebo uvozovky, proto `''` dá prázdné slovo.
  - `#` je komentář jen na začátku slova v `plain`.
  - `$` se testuje na následující znak:
    - jméno, `{`, `(`, `!?#$@*-` nebo číslice → `variable`;
    - `'` nebo `"` → `expansion`;
    - jinak doslova.
  - `~` na začátku slova a `{` se čárkou před `}` v `plain` → `expansion`.
  - Kontrola `notSed` přijde až po rozdělení. Prázdný výsledek dá `empty`.

- [ ] **Step 4: Ověřit, že test projde.**
  Run: `npm test -- tests/shell.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit.** `git commit -m "app: sed command line lexer"`

---

### Task 4: Rozdělení trace (`trace.ts`)

**Files:**
- Create: `app/src/shared/sed/trace.ts`
- Test: `app/tests/trace.test.ts`
- Wiki: `app/src/shared/sed/trace.md`, `app/tests/trace.test.md`, `structure.md`

**Interfaces:**
- Consumes: formát trace z úkolu 2.
- Produces:
  ```ts
  type State = { f: string; line: number; p: string; h: string };
  /** A step record and what sed printed during that step. */
  export type TraceEvent =
  	| ({ e: "read" } & State & { out: string })
  	| ({ e: "cmd"; i: number; skip: boolean } & State & { out: string })
  	| ({ e: "end" } & State & { out: string });
  export type Trace = {
  	program: string[];   // command text as sed printed it, trailing newlines removed
  	letters: string[];   // "c" of each code record
  	events: TraceEvent[];
  	limit: boolean;      // a "limit" record was seen
  };
  /** null when the stream has no "run" record (sed stopped before running: bad script, --help, --version). */
  export function parseTrace(stream: string): Trace | null;
  ```

- [ ] **Step 1: Napsat failing test `app/tests/trace.test.ts`.** Streamy jsou syntetické; tvar záznamů je zkopírovaný z výstupu úkolu 2. Pomocník `rec(obj)` = `"\x1e" + JSON.stringify(obj) + "\n"`. Případy:
  - `reads the program`: tři `code` záznamy `1! G`, `h`, `$! d` → `program` `["1! G", "h", "$! d"]`, `letters` `["G", "h", "d"]`.
  - `keeps inner newlines of a code text`: kód `"1 a\\po\n\n"` → `"1 a\\po"`.
  - `output belongs to the later record`: `read`, `cmd i0`, `"a\n"`, `cmd i1` → `events[2].out === "a\n"`, `events[1].out === ""`.
  - `appended text goes to the previous end`: `end`, `"po\nR\n"`, `read` → `end.out === "po\nR\n"`, `read.out === ""`.
  - `output after the last record goes to the last step`.
  - `no run record`: `"sed (GNU sed) 4.9\n"` → `null`.
  - `sets the limit flag`: stream končí `rec({ e: "limit" })` → `limit === true`.
  - `drops a cut last record`: stream končí `'\x1e{"e":"cmd","i":0,"sk'` → bez výjimky, poslední událost je ta předtím.
  - `throws on a broken record in the middle`.

- [ ] **Step 2: Ověřit, že test selže.**
  Run: `npm test -- tests/trace.test.ts`
  Expected: FAIL, modul neexistuje.

- [ ] **Step 3: Implementovat `parseTrace`** podle spec R7:
  - rozdělit podle `\x1e`;
  - JSON je text do prvního `\n`, zbytek je výstup nebo kód;
  - text před prvním `\x1e` připadne první události;
  - `\x1e` v datech uživatele: `// shortcut:` komentář podle specu.

- [ ] **Step 4: Ověřit, že test projde.**
  Run: `npm test -- tests/trace.test.ts`
  Expected: PASS.

- [ ] **Step 5: Commit.** `git commit -m "app: split sed trace into steps"`

---

### Task 5: Nahrávka kroků (`recording.ts`) a příkazy `}`/`F`

**Files:**
- Create: `app/src/shared/sed/recording.ts`, `app/tests/recordArgs.ts` (pomocník testů; jméno `record` patří sdílené funkci z úkolu 11 průvodce)
- Modify:
  - `app/src/shared/sed/types.ts`: `DebugCommand`, `StepEvent`, `StepState`, `Recording`;
  - `app/src/debugger/components/StepCard.tsx`: `DebugCommand | null`;
  - `app/src/cs.ts`: `debugCommands`.
- Test: `app/tests/recording.test.ts`
- Wiki:
  - nové stránky `app/src/shared/sed/recording.md`, `app/tests/recordArgs.md`, `app/tests/recording.test.md`;
  - úprava `app/src/shared/sed/types.md`, `StepCard.md`, `cs.md`, `structure.md`.

**Interfaces:**
- Consumes: `runSed` (úkol 1), `parseTrace`, `Trace` (úkol 4).
- Produces:
  ```ts
  // shared/sed/types.ts
  /** Commands the debugger shows: the shared table plus "}" and "F", which the puzzle does not have. */
  export type DebugCommand = Command | "}" | "F";
  // StepEvent "command" variant: { kind: "command"; command: DebugCommand | null; code: string; skipped: boolean }
  //   (null = a letter the debugger has no text for)
  /** sed state after one step of a recorded run; output = length of Recording.output printed up to and including this step. */
  export type StepState = Omit<Snapshot, "total"> & { output: number };
  export type Recording = { program: string[]; steps: StepState[]; cycles: Cycle[]; output: string; limit: boolean };
  // shared/sed/recording.ts
  /** before = the tabs as sed read them; after = files after the run (a file the run changed gets source null). */
  export function buildRecording(trace: Trace, before: SedFile[], after: SedFile[]): Recording;
  // tests/recordArgs.ts
  export async function recordArgs(args: string[], files: Record<string, string>, limit?: number): Promise<Recording>;
  ```
- `cs.debugCommands`: `"}"` → `["Konec bloku", "uzavře blok příkazů."]`, `F` → `["Jméno souboru", "vypíše jméno aktuálního vstupního souboru."]`.

- [ ] **Step 1: Napsat failing test `app/tests/recording.test.ts`.** Používá skutečný sed přes `recordArgs()`.
  - **`sample run`:** `["1!G;h;$!d","vstup.txt"]` na `"A\nB\nC\n"` dá:
    - `steps.length === 15`, `cycles.map(c => c.steps.length)` `[5, 5, 5]`;
    - `steps[6]` obsahuje:
      ```ts
      { step: 7, cycle: 2, line: 2, source: { file: "vstup.txt", line: 2 },
        event: { kind: "command", command: "G", code: "1! G", skipped: false },
        command: 0, pattern: "B\nA", hold: "A", patternChanged: true, holdChanged: false }
      ```
    - `steps[13].output === 0`, `steps[14].output === 6`, `output === "C\nB\nA\n"`;
    - `cycles[0].steps[1].tags` `["skipped"]`, `cycles[2].steps[4].tags` `["output"]`.
  - **`empties the pattern after d and c`:**
    - v ukázce má krok 4 (`$! d`, cyklus 1) `pattern ""` a `patternChanged true`;
    - `["2c\\\nNOVY","vstup.txt"]` na `"a\nb\n"` → kroky `c` a následující `end` mají `pattern ""`, `output === "a\nNOVY\n"`.
  - **`D restarts the cycle`:** `["$!N;P;D","vstup.txt"]` na `"a\nb\nc\n"` dá:
    - délky cyklů `[4, 3, 4]`;
    - první krok cyklu 2 je příkaz `N`;
    - poslední `D` má `pattern ""`;
    - `output === "a\nb\nc\n"`.
  - **`q ends with an end step`:** `["2q","vstup.txt"]` na `"A\nB\nC\n"` → `cycles.length === 2`, poslední událost `endCycle`, `output === "A\nB\n"`.
  - **`appended text belongs to the end of its cycle`:** `["1a\\\npo\n1r r.txt","vstup.txt"]` na `"a\nb\n"`, `r.txt` = `"R\n"` → poslední krok cyklu 1 má `output === 7` (`"a\npo\nR\n"`).
  - **`source lines`:**
    - `["p","a.txt","b.txt"]` (`"1\n2\n"`, `"3\n"`) → třetí `read`: `line 3`, `source { file: "b.txt", line: 1 }`;
    - `["-s","-n","$=","a.txt","b.txt"]` → třetí `read`: `line 1`, `source { file: "b.txt", line: 1 }`;
    - `["$!N","a.txt","b.txt"]` (`"1\n"`, `"2\n"`) → krok `N`: `line 2`, `source { file: "b.txt", line: 1 }`.
  - **`no source for a file the run changed`:** `["-i","s/a/X/","vstup.txt"]` → všechny `source === null`.
  - **`blocks`:** `["/b/{s/b/B/;p}","vstup.txt"]` na `"a\nb\n"` → existuje krok s `command "}"`; `{` na řádku 1 má `tags ["skipped"]`.
  - **`limit`:** `[":a;ba","vstup.txt"]`, limit 12 → `limit true`, `steps.length === 13`, `cycles.length === 1`.
  - **`no input`:** `["p"]` (bez souborů, prázdný stdin) → `steps.length === 0`.
  - **`unicode`:** `["s/./X/","vstup.txt"]` na `"čau\n"` → `steps[1].pattern === "Xau"`.

- [ ] **Step 2: Ověřit, že test selže.**
  Run: `npm test -- tests/recording.test.ts`
  Expected: FAIL, modul neexistuje.

- [ ] **Step 3: Implementovat `buildRecording`.** Pravidla ze spec R6 a R8:
  - **Cykly:** nový začíná u `read` a u `cmd` po provedeném `D`.
  - **Značky:** `pattern`/`hold` při změně proti předchozímu kroku (první krok proti `""`), `output` když `out` není prázdné, `skipped`.
  - **`d`, `c` a `D`, po kterém přijde `end`:** pattern je `""` až do dalšího `read`.
  - **Příkaz** se určí z `letters[i]`: známé písmeno → `DebugCommand`, jinak `null`.
  - **Řádek v souboru:** při změně `f` se uloží základ `line − 1`.
  - **`source = null`**, když:
    - `f === "-"`;
    - soubor chybí v `before`;
    - řádek je za koncem souboru;
    - text souboru se v `after` liší.

    Opakovaný stejný soubor: `// shortcut:` podle specu.
  - **`StepCard`:** pro `command` z `cs.commands` nebo `cs.debugCommands`, pro `null` jen kód bez jména.
  - **`sample.ts`** se kompiluje beze změny, protože `Command` je podmnožina `DebugCommand`.

- [ ] **Step 4: Ověřit, že test projde.**
  Run: `npm test` a `npm run build`.
  Expected: PASS, build bez chyb.

- [ ] **Step 5: Commit.** `git commit -m "app: build debugger steps from the trace"`

---

### Task 6: Krokování jako čisté funkce (`stepping.ts`)

**Files:**
- Create: `app/src/debugger/stepping.ts`
- Modify: `app/src/debugger/types.ts` (`CycleRows`)
- Test: `app/tests/stepping.test.ts`
- Wiki: `app/src/debugger/stepping.md`, `app/tests/stepping.test.md`, `app/src/debugger/types.md`, `structure.md`

**Interfaces:**
- Consumes: `Recording`, `Cycle`, `Step` (úkol 5), `recordArgs()` (úkol 5).
- Produces:
  ```ts
  // debugger/types.ts
  /** A cycle as the step list shows it: collapsed = no steps; expanded = at most a window of its steps. */
  export type CycleRows = { n: number; size: number; steps: Step[]; hiddenBefore: number; hiddenAfter: number };
  // stepping.ts (positions are step numbers from 1)
  export const SPEEDS: Record<Speed, number>; // { slow: 1, medium: 3, fast: 10 } steps per second
  export const WINDOW = 200;
  /** The step ran a command that has a breakpoint (skipped commands do not count). */
  export function hitsBreakpoint(rec: Recording, step: number, breakpoints: number[]): boolean;
  /** Where a new run stops: the first breakpoint hit from step 1, else the last step. */
  export function firstStop(rec: Recording, breakpoints: number[]): number;
  export function nextBreakpoint(rec: Recording, from: number, breakpoints: number[]): number; // > from, else last
  export function nextCycle(rec: Recording, from: number): number; // first step of the next cycle, else last
  export function stepRows(cycles: Cycle[], expanded: number[], current: number): CycleRows[];
  ```

- [ ] **Step 1: Napsat failing test `app/tests/stepping.test.ts`.**
  - **Ukázkový běh** (`recordArgs(["1!G;h;$!d","vstup.txt"], { "vstup.txt": "A\nB\nC\n" })`):

    | Volání | Výsledek |
    |---|---|
    | `firstStop(rec, [])` | 15 |
    | `firstStop(rec, [0])` | 7 (v cyklu 1 je `1! G` přeskočen) |
    | `firstStop(rec, [2])` | 4 |
    | `nextBreakpoint(rec, 7, [0])` | 12 |
    | `nextBreakpoint(rec, 12, [0])` | 15 |
    | `nextCycle(rec, 7)` | 11 |
    | `nextCycle(rec, 12)` | 15 |
    | `hitsBreakpoint(rec, 2, [0])` | `false` |

  - **`stepRows`:**
    - ukázka s `expanded [2]` → `[{n:1,size:5,steps:[],…},{n:2,size:5,steps:<5 kroků>,hiddenBefore:0,hiddenAfter:0},{n:3,size:5,steps:[],…}]`;
    - syntetický cyklus s 1000 kroky (n 1–1000), rozbalený:

      | Aktuální krok | `steps.length` | `hiddenBefore` | `hiddenAfter` |
      |---|---|---|---|
      | 501 | 200 | 400 | 400 |
      | 3 | 200 | 0 | 800 |
      | jiný cyklus | 200 | 0 | 800 |

- [ ] **Step 2: Ověřit, že test selže.**
  Run: `npm test -- tests/stepping.test.ts`
  Expected: FAIL, modul neexistuje.

- [ ] **Step 3: Implementovat.** Okno začíná na `index aktuálního (od 0) − 100` a je oříznuté do `[0, size − 200]`. Když aktuální krok v cyklu není, okno začíná od 0.

- [ ] **Step 4: Ověřit, že test projde.**
  Run: `npm test`
  Expected: PASS.

- [ ] **Step 5: Commit.** `git commit -m "app: stepping functions"`

---

### Task 7: Spuštění z terminálu (`useDebugger`, stránka, terminál)

**Files:**
- Create: `app/src/debugger/useDebugger.ts`
- Modify:
  - `app/src/pages/DebuggerPage.tsx`: stav z hooku místo `sample.ts`;
  - `app/src/debugger/components/Terminal.tsx`: `onHistory`, řádek odmítnutí a upozornění;
  - `app/src/debugger/types.ts`:
    - `TerminalEntry` + `refusal?: ShellError` a `notice?: { kind: TerminalNotice; steps: number }`;
    - `TerminalNotice = "limit" | "tooLarge" | "noInput"`;
    - `Run.cycles: CycleRows[]`;
  - `app/src/debugger/components/Steps.tsx`: bere `CycleRows[]`, hlavička sbaleného cyklu ukazuje `size`;
  - `app/src/cs.ts`:
    - `terminal.refusals` (text pro každý `ShellError`; u `variable` a `expansion` nápověda „dej skript do apostrofů“);
    - `terminal.notices`: `limit(n)`, `tooLarge(n)`, `noInput`;
    - `files.sample`: výchozí `vstup.txt` = `"kočka leží na okně\npes spí na gauči\nkočka a pes\n"`.
- Delete: `app/src/debugger/sample.ts` a jeho stránka ve wiki.
- Wiki:
  - nová stránka `useDebugger.md`;
  - úprava `DebuggerPage.md`, `Terminal.md`, `Steps.md`, `app/src/debugger/types.md`, `cs.md`;
  - `structure.md`: strom, index a „Current state“ (sed je napojený).

**Interfaces:**
- Consumes: `record(command, files)` ze `shared/sed/record.ts` (úkol 11 průvodce; složí `splitCommand` (úkol 3), `runSed` (úkol 1), `parseTrace` (úkol 4) a `buildRecording` (úkol 5)), `DebuggerState` z `routes.ts` (úkol 13 průvodce), `firstStop`, `stepRows` (úkol 6).
- Produces:
  ```ts
  export function useDebugger(): {
  	view: DebuggerView;   // run.current = steps[position-1] + total; run.cycles = stepRows(...)
  	busy: boolean;
  	setPrompt(text: string): void;
  	submit(): void;       // runs the prompt; ignored while busy; the prompt keeps its text
  	history(direction: -1 | 1): void;
  	selectFile(name: string): void;
  	changeFile(name: string, text: string): void;
  };
  ```
  Úkoly 8 a 9 hook rozšíří o další akce.
- Stav hooku se drží v proměnné modulu `useDebugger.ts`: hook z ní při připojení začne a při každé změně ji přepíše, přehrávání se při odpojení zastaví. Terminál, záložky a pozice kroku tak přežijí odchod na `/guide` a zpět.
- Terminal: `onHistory?: (direction: -1 | 1) => void`.
  - ↑ se zavolá, když před kurzorem není `\n`; ↓, když za kurzorem není `\n`. Obojí s `preventDefault`.
  - Odmítnutí se vypíše barvou chyby, upozornění tlumeně.

- [ ] **Step 1: RED.** Přepsat `DebuggerPage` tak, aby četl `useDebugger()` a předával `onSubmit={submit}` a `onHistory={history}`.
  Run: `npm run build`
  Expected: FAIL, `useDebugger` a `onHistory` neexistují.

- [ ] **Step 2: Implementovat hook a terminál.** Postup v `submit` (spec R11) začíná `record(command, files)` ze `shared/sed/record.ts` (úkol 11 průvodce) místo vlastního spojení `splitCommand` → `runSed` → `parseTrace` → `buildRecording`. `record` vrací `Recorded = { refusal: ShellError } | { sed: SedResult; recording: Recording | null }`:
  - **`refusal`** → záznam s `refusal`, běh beze změny;
  - **`recording` je `null`** (trace bez záznamu `run`) → záznam `output: sed.stream`, `error: sed.stderr`, běh `null`;
  - **0 kroků** → upozornění `noInput`, běh `null`;
  - **jinak:**
    - `recording` už obsahuje i zápis souborů (`sed.tooLarge ? files : sed.files`);
    - nový běh s `firstStop`;
    - breakpointy zůstanou, když se `program` shoduje;
    - rozbalený je aktuální cyklus;
    - limit a `tooLarge` přidají upozornění s počtem kroků.

  Po připojení hook převezme `location.state` typu `DebuggerState` (`routes.ts`, úkol 13 průvodce): dosavadní prompt jde do historie (když není prázdný), prompt = `command`, záložky = `files`, a rovnou spustí. Pak stav v historii prohlížeče vymaže (`navigate(".", { replace: true, state: null })`), aby se při obnovení stránky nespustil znovu.

  Výstup krokovaného záznamu se ořízne na `steps[pozice−1].output`. `ControlBar` dostane `position = { step, total, cycles: run.cycles.map((c) => c.size) }`. Historie neobsahuje stejný příkaz dvakrát za sebou. Smazat `sample.ts`.

- [ ] **Step 3: GREEN.**
  Run: `npm run format && npm run lint && npm run build && npm test`
  Expected: vše bez chyb; `dist/assets` obsahuje soubor `sed-*.wasm`.

- [ ] **Step 4: Kontrola v prohlížeči.**
  - **Výchozí stav:**
    - terminál ukazuje nápovědu, vpravo je „Zatím nic neběželo“;
    - `vstup.txt` má 3 řádky.
  - **`sed 's/kočka/pes/' vstup.txt` + Enter:**
    - výstup `pes leží na okně`, `pes spí na gauči`, `pes a pes`;
    - „(krok 9 z 9)“, lišta „Krok 9 z 9 · cyklus 3 z 3“;
    - karta „Krok 9 · Cyklus 3 · Řádek 3“, v editoru je zvýrazněný řádek 3;
    - příkaz zůstal v promptu.
  - **`sed 's/./X/' vstup.txt`:** první řádek výstupu je `Xočka leží na okně`, diakritika je v pořádku.
  - **`sed p | sort`:** chyba roury, vpravo zůstal předchozí běh.
  - **`sed 's/a/b'`:** hláška sedu, vpravo „Zatím nic neběželo“.
  - **↑ v promptu** vrátí předchozí příkaz.
  - **Dvakrát Enter rychle za sebou** přidá jen jeden záznam.
  - **Odejít do `/guide` a zpět:** prompt, terminál, záložky i pozice kroku zůstaly.

- [ ] **Step 5: Commit.** `git commit -m "app: run sed from the debugger terminal"`

---

### Task 8: Krokování, breakpointy, přehrávání a zkratky

**Files:**
- Modify:
  - `app/src/debugger/useDebugger.ts`: akce, přehrávání, zkratky;
  - `app/src/pages/DebuggerPage.tsx`: napojení `ControlBar`, `Program` a `Steps`;
  - `app/src/debugger/components/Steps.tsx`: řádky `cs.steps.hiddenBefore`/`hiddenAfter`.
- Wiki: `useDebugger.md`, `DebuggerPage.md`, `Steps.md`

**Interfaces:**
- Consumes: `SPEEDS`, `hitsBreakpoint`, `nextBreakpoint`, `nextCycle`, `stepRows` (úkol 6).
- Produces (hook navíc):
  ```ts
  restart(): void; stepBack(): void; step(): void; skipCycle(): void; toBreakpoint(): void;
  togglePlay(): void; setSpeed(speed: Speed): void; jump(step: number): void;
  toggleBreakpoint(index: number): void; toggleCycle(cycle: number): void;
  ```

- [ ] **Step 1: RED.** Napojit všechny `onX` v `ControlBar`, `Program` (`onToggleBreakpoint`) a `Steps` (`onJump`, `onToggleCycle`) na akce, které ještě neexistují.
  Run: `npm run build`
  Expected: FAIL, chybějící akce.

- [ ] **Step 2: Implementovat** podle spec R9 a R10:
  - **Ruční akce** přehrávání pozastaví.
  - **Přehrávání** běží přes `setInterval(1000 / SPEEDS[speed])`. Zastaví na konci a na kroku, kde `hitsBreakpoint`.
  - **Aktuální cyklus** je vždy rozbalený; ostatní přepíná `toggleCycle`.
  - **Zkratky** se registrují na `window`, mimo `<dialog>` (`e.target.closest("dialog")`):

    | Klávesa | Akce |
    |---|---|
    | Ctrl+Enter | `submit` |
    | F10 / Shift+F10 | `step` / `stepBack` |
    | F5 | `toBreakpoint` |
    | F9 | breakpoint na příkazu aktuálního kroku |

    Obsloužená klávesa dostane `preventDefault`. Bez běhu funguje jen Ctrl+Enter.
  - **Steps** ukazuje okna z `stepRows`.

- [ ] **Step 3: GREEN.**
  Run: `npm run format && npm run lint && npm run build && npm test`
  Expected: vše bez chyb.

- [ ] **Step 4: Kontrola v prohlížeči.** Do `vstup.txt` napsat `A\nB\nC` a spustit `sed '1!G;h;$!d' vstup.txt`.
  - **Po spuštění:** krok 15; terminál ukazuje `C`, `B`, `A`.
  - **Od začátku → krok 1:** „Do tohoto kroku sed nic nevypsal.“
  - **F10 6×:** krok 7, karta „Připojit z hold“, pattern `B↵A`.
  - **Breakpoint na `1! G` a nové spuštění:** zastaví na kroku 7.
  - **F5:** krok 12. **Přeskoč cyklus:** krok 15.
  - **Posuvník a klik na krok v panelu:** skočí na daný krok.
  - **Přehrát (Rychle) od kroku 1:** zastaví na 7.
  - **Klávesy a fokus:**
    - F5 neobnoví stránku;
    - s otevřeným oknem O programu nedělá F10 nic;
    - s fokusem v editoru funguje F10 i Ctrl+Enter.
  - **`sed ':a;ba' vstup.txt`:**
    - do ~0,5 s je v terminálu zpráva o limitu 20 000 kroků;
    - Kroky ukazují „… dřívějších kroků není zobrazeno“;
    - posuvník a skoky reagují.
  - **`sed 'H;$!d'` na 2000 řádcích** (vložit do souboru): proběhne a UI reaguje.

- [ ] **Step 5: Commit.** `git commit -m "app: debugger stepping, breakpoints and playback"`

---

### Task 9: Soubory, zápis z běhu a upozornění na změnu

**Files:**
- Create:
  - `app/src/debugger/files.ts`;
  - `app/tests/files.test.ts`;
  - `app/src/debugger/components/Notice.tsx` + `Notice.module.css`.
- Modify:
  - `app/src/debugger/components/FileTabs.tsx` + `.module.css`: smazat (×), přejmenovat (dvojklik nebo Enter na záložce otevře pole, Enter potvrdí, Esc zruší), prázdný stav `cs.input.noFiles` bez pádu při `[]`;
  - `app/src/debugger/useDebugger.ts`: `addFile`, `removeFile`, `renameFile`, zápis výsledku běhu, `stale`, `rerun`, soubory posledního načtení (`loaded`), potvrzení nahrazení při převzetí z průvodce;
  - `app/src/pages/DebuggerPage.tsx`: `Notice` nad `StepCard`, dialog (`Sheet` ze `shared/components`) s potvrzením nahrazení;
  - `app/src/cs.ts`: `files.rename`, `files.errors { empty, slash, taken }`; použít `cs.notices.text.stale` a `cs.notices.rerun`, od úkolu 13 průvodce i `cs.guide.replace` (`question`, `replace`, `keep`).
- Wiki: nové stránky ke všem novým souborům, úprava `FileTabs`, `useDebugger`, `DebuggerPage`, `cs`, `structure.md`.

**Interfaces:**
- Produces:
  ```ts
  // files.ts
  export type FileNameError = "empty" | "slash" | "taken";
  export function nextFileName(files: SedFile[]): string;   // first free "souborN.txt", N from 1
  export function checkFileName(name: string, files: SedFile[], current?: string): FileNameError | null;
  /** Tabs after a run: files sed changed get the new text, new files are appended, the rest stay. */
  export function mergeFiles(tabs: SedFile[], after: SedFile[]): SedFile[];
  export function sameFiles(a: SedFile[], b: SedFile[]): boolean;   // same names and texts, order ignored
  // Notice.tsx
  export function Notice(props: { children: string; action?: string; onAction?: () => void }): JSX.Element;
  // FileTabs: + onRemove?(name), onRename?(name, next) → FileNameError | null (shown under the tab)
  // hook: + addFile(), removeFile(name), renameFile(name, next): FileNameError | null, rerun(), stale: boolean
  ```

- [ ] **Step 1: Napsat failing test `app/tests/files.test.ts`.**
  - **`nextFileName`:**
    - `[]` → `"soubor1.txt"`;
    - `[soubor1.txt, soubor3.txt]` → `"soubor2.txt"`.
  - **`checkFileName`:**

    | Jméno | Výsledek |
    |---|---|
    | `""`, `"  "` | `"empty"` |
    | `"a/b"` | `"slash"` |
    | `"."`, `".."` | `"slash"` |
    | existující jméno | `"taken"` |
    | stejné jméno jako `current` | `null` |
    | `"nový.txt"` | `null` |

  - **`mergeFiles`:**
    - `[vstup.txt "a", skript.sed "p"]` + after `[out.txt "x", skript.sed "p", vstup.txt "b"]` → `[vstup.txt "b", skript.sed "p", out.txt "x"]`;
    - pořadí záložek zůstane, nové se přidají na konec.
  - **`sameFiles`:** pořadí nevadí, jiný text dá `false`.

- [ ] **Step 2: Ověřit, že test selže.**
  Run: `npm test -- tests/files.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implementovat `files.ts`.**
  Run: `npm test -- tests/files.test.ts`
  Expected: PASS.

- [ ] **Step 4: RED UI.** Stránka předá `FileTabs` `onAdd`, `onRemove` a `onRename` a vykreslí `Notice`.
  Run: `npm run build`
  Expected: FAIL.

- [ ] **Step 5: Implementovat UI a hook** podle spec R12:
  - po běhu `mergeFiles(tabs, result.files)`, kromě běhu s `tooLarge`;
  - nahrávka si uloží soubory po zápisu;
  - `stale = !sameFiles(files, filesAfter)`;
  - `rerun` spustí příkaz krokovaného běhu;
  - hook si pamatuje soubory posledního načtení (výchozí nebo z průvodce);
  - když při převzetí `location.state` (úkol 7) platí `!sameFiles(files, loaded)`, nejdřív se zeptá dialogem (`Sheet`) s textem `cs.guide.replace.question` „Nahradit rozdělanou práci příkladem z průvodce?“ a tlačítky `replace` „Nahradit“ a `keep` „Ponechat“;
  - Ponechat nechá debugger beze změny.

  Run: `npm run format && npm run lint && npm run build && npm test`
  Expected: vše bez chyb.

- [ ] **Step 6: Kontrola v prohlížeči.**
  - **`sed -i 's/kočka/pes/' vstup.txt`:** obsah záložky se změní a upozornění se neukáže.
  - **`sed -n 'w out.txt' vstup.txt`:** přibude záložka `out.txt`.
  - **Úprava `vstup.txt`:**
    - ukáže se „Vstup se od spuštění změnil…“ a kroky zůstanou;
    - Spustit znovu upozornění zruší.
  - **Soubory:**
    - „+ Soubor“ přidá `soubor1.txt`;
    - přejmenování na existující jméno ukáže chybu;
    - přejmenování `vstup.txt` → `data.txt` a pak `sed p vstup.txt` dá chybu sedu „can't read“;
    - smazání všech souborů ukáže prázdný stav bez pádu.
  - **Příklad z průvodce:**
    - s nezměněnými soubory se příklad načte bez dotazu;
    - po úpravě záložek se zeptá dialog a Nahradit načte příklad;
    - Ponechat nechá debugger beze změny.

- [ ] **Step 7: Commit.** `git commit -m "app: debugger files and stale run notice"`
