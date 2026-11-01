# src/debugger/state/recipes.ts

Built-in recipes (known GNU sed idioms). Source comment: must be verified against real sed before release (unverified at present).

`recipes: Recipe[]` ([types.md](types.md)):

| id | title | script |
|---|---|---|
| `tac` | Obrátit pořadí řádků | `1!G;h;$!d` |
| `count` | Spočítat řádky | `$=` |
| `blank` | Smazat prázdné řádky | `/^$/d` |
| `trim` | Odstranit mezery na začátku řádku | `s/^[ \t]*//` |
| `double` | Prázdný řádek za každým řádkem | `G` |
| `join` | Spojit každé dva řádky | `$!N;s/\n/ /` |

(`\t` and `\n` are literal backslash sequences in the sed script.)

Loaded into state by [useDebugger.md](useDebugger.md); shown in the Recipes tab of [../zones/ScriptZone.md](../zones/ScriptZone.md); used in [sample.md](sample.md).
