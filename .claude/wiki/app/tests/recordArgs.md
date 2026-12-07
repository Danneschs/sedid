# tests/recordArgs.ts

Test helper (the name `record` is reserved for a shared function of a later task).

- `recordArgs(args, files: Record<string,string>, limit?): Promise<Recording>`: `runSed` (files written to `/work`, optional step limit) → `parseTrace` → [buildRecording](../src/shared/sed/recording.md) with the files before and after. Throws `no trace: <stderr>` when sed printed no trace (bad script).

Used by [recording.test](recording.test.md).
