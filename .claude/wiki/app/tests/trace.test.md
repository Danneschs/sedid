# tests/trace.test.ts

Vitest tests for [parseTrace](../src/shared/sed/trace.md) on synthetic streams (`rec(obj)` = `\x1e` + JSON + `\n`).

Cases:
- decodes non-ASCII regex bytes (`\o37777777704\o37777777615` becomes `č`)
- keeps escaped backslashes
- keeps other escapes (`\o001`, `\n`)
- reads the program (`program` and `letters` of three code records)
- keeps inner newlines of a code text
- output belongs to the later record
- appended text goes to the previous end
- output after the last record goes to the last step
- no run record gives `null`
- sets the limit flag
- a `shell` record sets `shell` and the output after it stays with the step
- drops a cut last record
- throws on a broken record in the middle
