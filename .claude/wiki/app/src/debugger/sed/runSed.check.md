# src/debugger/sed/runSed.check.ts

Self-check of [runSed.md](runSed.md) against the real `sed.wasm`, run by `npm run check` (third check, after [../logic/model.check.md](../logic/model.check.md) and [../../puzzle/model.check.md](../../puzzle/model.check.md)). No test framework; top-level `await`; imports `./runSed.ts`.

- Local `deepEqual(actual, expected, note)` compares `JSON.stringify`; failure throws `Error` with Czech message ("čekáno / dostáno").
- `brief(step)` = `kind-or-command-index` (`-` suffix when skipped) `|pattern|hold|output`.

## Covered cases

| Case | Checks |
|---|---|
| `1!G;h;$!d` on `A\nB\nC\n` | program `["1! G","h","$! d"]`; all 15 steps (pattern/hold after each, skipped `1!G` on line 1 and `$!d` on line 3, output `C\nB\nA\n` only at the last `endCycle`); exit 0, not limited, empty stderr |
| `-n`, `/x/{s/x/X/;p};$a\` multi-line text on `ax\nb\n` | program with block indentation and `$ a\konec\ndalsi`; `p` output on the `p` step; block skipped on line 2 (jump to command 3); appended text on the last `endCycle` |
| `:a;ba`, limit 50 | `limited`, exit 4, 51 steps |
| `s/a/b` | exit 1, stderr ``sed: -e expression #1, char 5: unterminated `s' command``, no steps |
| `p` on `a` (no final newline) | output `a\na` |

Success prints `sed runSed.check: vše v pořádku`.
