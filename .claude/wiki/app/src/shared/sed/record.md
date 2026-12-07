# src/shared/sed/record.ts

Turns a typed `sed …` command line into a step recording. Shared by the debugger and the guide's lesson player.

- `type Recorded = { refusal: ShellError } | { sed: SedResult; recording: Recording | null }`: `recording` is null when sed stopped before running (bad script, `--help`).
- `record(command, files: SedFile[]): Promise<Recorded>`:
  1. [splitCommand](shell.md); an error becomes `{ refusal }`.
  2. [runSed](runSed.md) with the args, the files and `STEP_LIMIT`.
  3. [parseTrace](trace.md); null gives `recording: null`.
  4. [buildRecording](recording.md) with the files before and as after the run's files, or the before-files again when `tooLarge` (the run's files are not trustworthy then).

Same body as the test helper [recordArgs](../../../tests/recordArgs.md), preceded by `splitCommand`. Tested by [record.test](../../../tests/record.test.md).
