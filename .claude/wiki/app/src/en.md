# src/en.ts

All English UI texts: `export const en: Texts`, the same shape as [cs.md](cs.md) (type `Texts` = `typeof cs`; a missing or extra key, or a wrong function signature, fails the build). Picked by [shared/lang.md](shared/lang.md) when the language is `en`. Key-by-key meaning is the same as in [cs.md](cs.md); only the content differs.

## Imports
- `type Texts` from [cs.md](cs.md), `type RefExample` from [guide/types.md](guide/types.md), `type Command` from [shared/sed/commands.md](shared/sed/commands.md) (all type-only).

## Private
- `plural(n, one, many)`: English plural — `1` → one, else (0, 2+) → many.
- `INPUT` = `the cat lies on the window` / `the dog sleeps on the sofa` / `the cat and the dog` (final newline): the input of every lesson example and of `startFiles`.
- `refExamples: Partial<Record<Command, RefExample>>`: the reference examples (same commands as in `cs`, all but r, R, w, W, e), reading `input.txt`; the Czech word data replaced by English (`one/two/three`, `s/dog/fox/` on `a cat and a dog`, `2a end`, `2i new`, `# turns a into b`); outputs checked against GNU sed by [guide.test](../tests/guide.test.md).

## Differences from `cs` that are not plain translation
| Key | Value |
|---|---|
| `startFiles` | one file `input.txt` with `INPUT` |
| `tour.finale` | sed is hard, `s/hard/fun/`, sed is fun |
| `tour.command` | `sed '/cat/{h;s/cat/dog/;G}' input.txt` |
| `terminal.example` | "Type a sed command, e.g.: sed 's/cat/dog/' input.txt" |
| `guide.exampleFile` | `input.txt` |
| `guide.lessons` | 8 lessons, same titles/teaching/blocks order as `cs`; examples on `INPUT` with English words: `s/cat/dog/`, `-n '/dog/p'`, `/cat/!d`, `1i Animals:`, `/dog/b;s/$/ !/`; the `l` paragraph uses `é` → `\303\251` as the non-ASCII example |
| `guide.reference.intro.prikazy` | names `input.txt` |
| `guide.reference.syntax` | English placeholders (`s/pattern/replacement/flags`, `y/source/target/`, `l [width]`, `q [code]`, `b [label]`, `:label`, `r file`, `e [command]`, `{ commands }`, `# comment`, `v [version]`) |
| numbers | `toLocaleString("en")` (`terminal.notices`, `input.size`) |
| `guide.topics` keys | unchanged (`prepinace`, `adresy`, `prikazy`, `s`, `regex`): they are route segments ([guide/paths.md](guide/paths.md)) |

Selected exact texts: `terminal.copy` / `terminal.copied` — Copy / Copied; `share.text` — "The link opens the debugger with your files and terminal log and runs your last command there. The data is in the link itself, nothing is sent to any server."; `share.withoutLog` — "The terminal log did not fit in the link; it carries only your files and the last command."; `nav` — App sections / SED Guide / Debugger / Puzzle / Share by link / About / Light mode / Dark mode; `lang` — Language / CZ / EN; `idle.title` "Nothing has run yet"; `tryInDebugger` "Try in the debugger"; `toPuzzle` "Open in the puzzle"; `guide.remember` "Remember"; `guide.menu` Lessons / Reference / Contents; `about.license` — `title` License, `text` "© 2026 Daniel Sibolerski, Jan Gabriel Feřstek. SEDid is free software under the GNU General Public License version 3 or later (GPL-3.0-or-later) and comes with no warranty. It contains a modified GNU sed 4.9 (© Free Software Foundation). The licenses of the libraries and fonts and the full GPL text are in the file licenses.txt.", `licenses` "Licenses of libraries and fonts", `source` "Source code (source.tar.gz)", `repo` "Repository on GitHub".
