# src/shared/sed/runSed.ts

Runs the GNU sed WebAssembly build ([sed.d](sed.d.md)) with the step trace and a virtual `/work` directory. Spec: debugger functionality design, decision 5.

| Export | Meaning |
|---|---|
| `STEP_LIMIT = 20_000` | default trace limit (`SED_TRACE`); sed exits with status 4 at the limit |
| `STDOUT_CAP = 32 * 1024 * 1024` | default max stdout bytes (trace included) |
| `SedResult` | `status` (exit status), `stream` (stdout UTF-8: sed output interleaved with `\x1e{json}\n` trace records), `stderr` (empty when `tooLarge`), `files` (`SedFile[]` of regular files in `/work`, sorted by name), `tooLarge` |
| `runSed(args, files, options?)` | `Promise<SedResult>`; `options = { limit?, cap? }` |

Behavior of `runSed`:
- Creates a new `createSed({ thisProgram: "sed", preRun })` instance per run.
- `preRun`: sets `ENV.SED_TRACE = String(limit)`; `FS.init` (stdin returns EOF at once, stdout into a growing `Uint8Array`, stderr into a byte list; must be in `preRun`, after start it throws `EEXIST`); `FS.mkdir("/work")`, `FS.chdir("/work")`.
- After start writes every `SedFile` into `/work`, then `callMain(args)`.
- Exceptions from `callMain`: an object with numeric `status` (`ExitStatus`) gives the status; the private `CapError` (thrown by the stdout callback past `cap`) gives status 4; anything else is rethrown.
- `tooLarge` is a flag set in the stdout callback, because the wasm may swallow the thrown error as an I/O error; it forces status 4 and empties `stderr` (the cut makes sed print `sed: couldn't write 1 item to stdout: I/O error`, which real sed never would; the terminal's `tooLarge` notice text, `cs.terminal.notices.tooLarge`, explains the cut instead).
- Finally reads back regular files of `/work` (`readdir`, `stat`, `isFile`, `readFile` utf8), sorted by name; decodes stdout/stderr with `TextDecoder`.

Used by: [runSed.test](../../../tests/runSed.test.md).
