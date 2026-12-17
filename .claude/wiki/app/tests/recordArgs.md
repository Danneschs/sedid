# tests/recordArgs.ts

Test helper (the shared one is [record](../src/shared/sed/record.md)).

- `recordArgs(args, files: Record<string,string>, limit?): Promise<Recording>`: `runSed` (files written to `/work`, optional step limit) → `parseTrace` → [buildRecording](../src/shared/sed/recording.md) with the files before and after. Throws `no trace: <stderr>` when sed printed no trace (bad script).

Used by [recording.test](recording.test.md).
