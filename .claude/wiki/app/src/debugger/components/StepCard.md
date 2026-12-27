# src/debugger/components/StepCard.tsx

The current step of the run: where sed is (and, when given, the line the cycle read), what the step did in words (briefly: what a regex command does and replaced is in [Program](Program.md)) and printed, and pattern and hold space after it. Visual only. Styles: [StepCard.module.md](StepCard.module.md). Texts: `cs.hero`, `cs.steps.cycle`, `cs.state` ([../../cs.md](../../cs.md)); the command name and explanation come from [StepExplain](../../shared/components/StepExplain.md).

`StepCard({ snapshot: Snapshot, readLine?: { text, source } | null })` ([../../shared/sed/types.md](../../shared/sed/types.md)) → [Panel](../../shared/components/ui/Panel.md) without title:
1. Dim line "Krok N z M · Cyklus C · Řádek L".
   - With `readLine` (`.readLine`): `cs.hero.readLine(where)` "Načtený řádek (vstup.txt:2):" (`where` = `file:line` of `source`; without it "Načtený řádek:") and the text `„…“` (`cs.describe.quote`, [NewlineText](../../shared/components/ui/NewlineText.md) `inline`) as `<code>`.
2. [StepExplain](../../shared/components/StepExplain.md) with `brief` (the table below is its output):

   | Event | Text |
   |---|---|
   | `read` | "Načten řádek L do pattern space." |
   | `endCycle` | "Konec cyklu." |
   | `command`, skipped | code chip (e.g. `1!G`) + **name:** "adresa nesedí, příkaz se přeskočí." |
   | `command`, run | code chip + **name:** general explanation (not the `detail` sentence) + `cs.hero.changed(patternChanged, holdChanged)` |

   A command that is `null` (unknown letter) shows only the code chip, without name or explanation.

3. When `printed` is not empty: "Vypsáno na výstup:" (`cs.hero.printed`) and the printed text as `<code>` (`.output`) through [NewlineText](../../shared/components/ui/NewlineText.md), its last newline dropped (sed ends every printed line with one), so only newlines inside show as `↵`; a lone empty line (`"\n"`) keeps it and shows as `↵`.
4. Two boxes side by side (private `Space`): Pattern space and Hold space.
   - A changed box has a blue border and a blue `Tag` "změněno".
   - Content is in a `<pre>` through [NewlineText](../../shared/components/ui/NewlineText.md): each newline shows as `↵` before the line break; spaces are kept.
   - An empty space shows "prázdný" in italics.
   - Long content wraps and scrolls inside the box.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).

Tour mark ([tour/stops](../../tour/stops.md)): `data-tour="step"` on the Panel.
