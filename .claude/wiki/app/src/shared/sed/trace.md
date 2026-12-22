# src/shared/sed/trace.ts

Splits sed-wasm's stdout (trace records mixed with sed's own output, see the trace protocol in [structure](../../../../structure.md)) into steps. Pure, no I/O. Tested by [trace.test](../../../tests/trace.test.md); `runSed` produces the stream.

## Exports

- `TraceEvent`: `read` / `cmd` (`i`, `skip`) / `end` record with `f`, `line`, `p`, `h` and `out`, the text sed printed during that step.
- `Trace` = `{ program, letters, events, limit, shell }`: `program` is the command text of each `code` record without trailing newlines, for an `s` command every raw newline written as the two characters `\n` (sed prints the replacement raw, so it would break the command into rows), and with sed's sign-extended octal escapes of high regex bytes (`\o37777777NNN` runs) decoded as UTF-8 (`\\` pairs are left alone), `letters` their `c`, `limit` a `limit` record was seen, `shell` a `shell` record was seen (an `e` command or `s///e` printed the placeholder `$(command)`). A `shell` record is written in the middle of a step: it is dropped and the output around it stays with that step.
- `parseTrace(stream): Trace | null`: `null` without a `run` record (bad script, `--help`, `--version`).

## Rules

- Split on `\x1e`; a record's JSON is the text up to the first `\n`, the rest is the code text (after `code`) or output.
- Output between two records belongs to the later one, except text before a `read`, which belongs to the previous `end` (appended `a`/`r` text). Text before the first record goes to the first event, text after the last record to the last event.
- A last chunk without `\n` is a record cut by the step limit or output cap and is dropped. A broken record elsewhere makes `JSON.parse` throw.
- `shortcut:` a `\x1e` byte in the user's own data splits wrongly.
