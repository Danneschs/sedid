# src/debugger/sed/runSed.ts

Runs GNU sed compiled to WebAssembly ([sed.d.md](sed.d.md), built by `sed-wasm/build.sh`, see the `sed-wasm/` section of [structure.md](../../../../structure.md)) and turns its trace into steps. Not used by the UI yet (the debugger still runs `demoEngine`, [../state/demo.md](../state/demo.md)); covered by [runSed.check.md](runSed.check.md). Works in the browser (Vite resolves `sed.wasm` via `new URL("sed.wasm", import.meta.url)` in `sed.mjs`) and in Node.

## How the steps are obtained

GNU sed has no API for stepping, and its `--debug` output neither marks skipped commands nor separates itself from the output. So sed itself is patched (`sed-wasm/trace.patch`): with env `SED_TRACE` set, it writes a JSON record to stdout after reading a line, after every command and at the end of a cycle, each prefixed with byte `\x1e`. The records share the stream with sed's normal output, so their order is exact: the text between two records is what the later step printed. `parseTrace` splits the stream back into steps.

The trace is always on (no option to disable it). Callers never see the records: `SedStep.output` holds only sed's real output, the trace is in the other step fields. Whole output of a run = `run.steps.map((s) => s.output).join("")`. Cost of the always-on trace: pattern and hold space are written at every step (noticeable only with large inputs).

## Types

| Type | Fields |
|---|---|
| `SedStep` | `kind: "read" \| "command" \| "endCycle"`; `command?: number` (index into `SedRun.program`, kind `command` only); `skipped?: boolean` (address did not match; for `{` = block skipped); `line` (input line number), `pattern`, `hold` = state **after** the step; `output` = text the step printed |
| `SedRun` | `program: string[]` (commands as sed parsed them, one entry per command, nested ones indented by 2 spaces, `a`/`i`/`c` text may contain `\n`, e.g. `"1! G"`, `"/x/ {"`, `"  p"`, `"}"`); `steps: SedStep[]`; `limited: boolean` (stopped by the step limit); `exitCode: number`; `stderr: string` (sed's messages joined by `\n`, e.g. ``"sed: -e expression #1, char 5: unterminated `s' command"``) |

## Functions

- `runSed(script, input, flags = [], limit = 10000): Promise<SedRun>` — like `sed [flags] -e script file`, returns every step.
  - `flags`: optional sed command-line options, none by default. Tested working: `-n`, `-E`/`-r`, `-z`, `--posix`, `--sandbox` (e/r/w → exit 1 with message), `-l N`. Not useful: `-i` (output goes to the virtual file, `output` stays empty), `-s` (only one input file, no effect), `--debug` (its text ends up in `output`). sed runs in the C locale: a multi-byte UTF-8 character is several characters to sed (e.g. `l` prints `č` as `\304\215`).
  - Loads a **new** sed instance per call (sed's `main()` keeps global state), options: `thisProgram: "sed"` (error prefix), `printErr` collects stderr lines, `preRun` sets `ENV.SED_TRACE = String(limit)` and replaces stdout with a per-byte collector (`FS.init`).
  - Writes `input` to virtual file `/input`, calls `callMain([...flags, "-e", script, "/input"])`.
  - `exit()` inside sed throws Emscripten's `ExitStatus` (not an `Error` subclass): its `status` becomes `exitCode`; any other exception is rethrown.
  - Decodes stdout as UTF-8 and returns `parseTrace(stdout)` + `exitCode` + `stderr`.
  - Script error: `exitCode` 1, message in `stderr`, `program`/`steps` empty. Step limit hit: `limited: true`, `exitCode` 4.
  - Measured in Chromium: ~14 ms per run for a 3-line input (including instance load).
- `parseTrace(stdout): { program, steps, limited }` — splits stdout on `\x1e`. Each chunk is a JSON record line followed by text:
  - `code` record: following text (trailing `\n`s removed) = `program[i]`.
  - `read` / `cmd` / `end` record: pushes a step (`read` → `"read"`, `cmd` → `"command"` with `command`/`skipped`, `end` → `"endCycle"`); `output` = text written between the previous record and this one.
  - Exception: text before a `read` record (appended `a`/`r` text, dumped when the next line is read) is added to the previous step; so is text before `limit` and text after the last record.
  - `run` record: no step.

## Record format

See the trace protocol in the `sed-wasm/` section of [structure.md](../../../../structure.md).
