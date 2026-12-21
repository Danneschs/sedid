# src/shared/commandInfo.ts

Command texts by letter, shared by [StepExplain](components/StepExplain.md) and the debugger's [Program](../debugger/components/Program.md) (tooltips).

- `commandInfo(t: Texts, letter: string): [name, explain] | null`: `t.debugCommands[letter]` (`}`, `:`) if present, else `t.commands[letter]`, else `null` (a letter with no text). Texts: [../cs.md](../cs.md).
