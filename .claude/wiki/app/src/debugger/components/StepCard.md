# src/debugger/components/StepCard.tsx

The current step of the run: where sed is, what the step did in words and printed, and pattern and hold space after it. Visual only. Styles: [StepCard.module.md](StepCard.module.md). Texts: `cs.hero`, `cs.steps.cycle`, `cs.state` ([../../cs.md](../../cs.md)); the command name and explanation come from [StepExplain](../../shared/components/StepExplain.md).

`StepCard({ snapshot: Snapshot })` ([../../shared/sed/types.md](../../shared/sed/types.md)) → [Panel](../../shared/components/ui/Panel.md) without title:
1. Dim line "Krok N z M · Cyklus C · Řádek L".
2. [StepExplain](../../shared/components/StepExplain.md) (the table below is its output):

   | Event | Text |
   |---|---|
   | `read` | "Načten řádek L do pattern space." |
   | `endCycle` | "Konec cyklu." |
   | `command`, skipped | code chip (e.g. `1!G`) + **name:** "adresa nesedí, příkaz se přeskočí." |
   | `command`, run | code chip + **name:** explanation + `cs.hero.changed(patternChanged, holdChanged)` |

   A command that is `null` (unknown letter) shows only the code chip, without name or explanation.

3. When `printed` is not empty: "Vypsáno na výstup:" (`cs.hero.printed`) and the printed text as `<code>` (`.output`) through [NewlineText](../../shared/components/ui/NewlineText.md), its last newline dropped (sed ends every printed line with one), so only newlines inside show as `↵`; a lone empty line (`"\n"`) keeps it and shows as `↵`.
4. With `change`: "Nahrazeno:" (`cs.hero.replaced`) and `„removed“ → „added“` (`cs.describe.quote`, through NewlineText `inline`, so newlines show as `↵` and the line stays one) as `<code>` (`.output`).
5. Two boxes side by side (private `Space`): Pattern space and Hold space.
   - A changed box has a blue border and a blue `Tag` "změněno".
   - Content is in a `<pre>` through [NewlineText](../../shared/components/ui/NewlineText.md): each newline shows as `↵` before the line break; spaces are kept.
   - An empty space shows "prázdný" in italics.
   - Long content wraps and scrolls inside the box.
   - Marks (Pattern space only, private type `Mark = { at, length, kind: "added" | "upcoming" }`): `added` = `change.added` at `change.at` (when not empty), `upcoming` = `upcoming`. The text is cut at every mark edge (private `segments`; marks may overlap) and covered pieces render in `<mark>` with the kinds' classes. With marks a legend line follows: per mark its text (`cs.state.added` "nový text", `cs.state.upcoming` "tohle nahradí další krok") in the mark's style.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
