# tests/sedCommand.test.ts

Vitest tests for [parseCommand](../src/puzzle/sedCommand.md). Cases:

- script and options, files ignored: `sed 's/a/b/' vstup.txt` → `s/a/b/`, no options; `sed -n '2p' a.txt b.txt` → `2p`, quiet; `sed -nE p` → quiet + extended; `sed --quiet -r p` → quiet + extended
- every `-e` script joined with a newline: `sed -e '# x' -e 's/a/b/' f` → `# x\ns/a/b/`; `sed -ne p --expression=d` → `p\nd`, quiet; `sed -ep` → `p`
- a line without `sed` is the script itself: `  #n\np ` → the same text untrimmed (blanks may matter), no options
- `#n` at the very start of the script → quiet, script unchanged: `#n\np`, `sed '#nop\np' f`, `sed -e '#n;p' -e p`; not `sed -e p -e '#n'` nor `sed ' #n' f`
- left out and named: `sed -su --debug -n p f` → `p`, quiet, `dropped` `[-s, -u, --debug]`; `sed --separate --unbuffered -u p` → `dropped` `[--separate, --unbuffered, -u]`; `sed -s -s p` → `dropped` `[-s]` (each option once)
- refusals: `sed -i s/a/b/ f` → option `-i`; `sed -f script.sed f` → option `-f`; `sed --posix p` → option `--posix`; `sed -n` and `""` → `noScript`; `sed 's/a/b/` → `unclosedQuote`
