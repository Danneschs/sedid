# src/shared/components/StepExplain.tsx

What a step did, in words. Visual only. Styles: [StepExplain.module.md](StepExplain.module.md). Texts: `cs.hero` and the command name and explanation via [commandInfo](../commandInfo.md) (`cs.debugCommands` for `}` and `:`, else `cs.commands`) ([../../cs.md](../../cs.md)).

`StepExplain({ event: StepEvent, patternChanged, holdChanged, brief? })` ([types](../sed/types.md)); `brief`: a command with a `detail` gets the general explanation instead of the sentence (the debugger's step card; the guide's player passes no `brief`):

| Event | Text |
|---|---|
| `read` | "Načten řádek L do pattern space." |
| `endCycle` | "Konec cyklu." |
| `command`, skipped | code chip (e.g. `1!G`) + **name:** "adresa nesedí, příkaz se přeskočí." |
| `command`, run | code chip + **name:** explanation (with `event.detail`: `describeText(t, detail, command)`, [describeText](../describeText.md), the command with its own arguments; `noNextLine` keeps its own text) + `cs.hero.changed(patternChanged, holdChanged)` on its own line (`.changed`) |
| `command`, run, with `noNextLine` (`n`/`N` on the last line) | code chip + **name:** `cs.hero.noNextLine[noNextLine]` ("další řádek už není, sed proto vypíše pattern space a ukončí cyklus. …" or "… ukončí cyklus bez výpisu. …") + `cs.hero.changed(…)` on its own line |

A command that is `null` (unknown letter) shows only the code chip.

Used by [StepCard](../../debugger/components/StepCard.md) and the guide's [Player](../../guide/components/Player.md).
