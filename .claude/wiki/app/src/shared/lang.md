# src/shared/lang.ts

The UI language: which texts ([../cs.md](../cs.md) or [../en.md](../en.md)) the components read. Shared because every section uses it. The state lives in [LangProvider](LangProvider.md); the switch is in the navbar ([../Grid.md](../Grid.md)). Tests: [lang.test](../../tests/lang.test.md).

## Exports
| Export | Behavior |
|---|---|
| `texts` | `{ cs, en } satisfies Record<string, Texts>`: texts by language, in the order of the navbar switch |
| `type Lang` | `keyof typeof texts` = `"cs" \| "en"` |
| `LANGS: Lang[]` | `Object.keys(texts)` = `["cs", "en"]` |
| `isLang(x: unknown): x is Lang` | a string that is an own key of `texts` (so `"toString"` is not) |
| `initialLang(): Lang` | the saved choice when it is a valid `Lang` ([loadLang](session.md)); otherwise `"cs"` when `navigator.language` starts with `cs` or `sk` (case-insensitive, whole subtag), else `"en"` (also without `navigator`) |
| `LangContext` | React context `{ lang: Lang; setLang(lang) }`; default (no provider) `lang: "cs"`, `setLang` does nothing |
| `useLang()` | `useContext(LangContext)`: current language and its setter (navbar switch, puzzle) |
| `useTexts(): Texts` | `texts[lang]` of the context: the texts every component reads |

- Users of `useTexts`: [Grid](../Grid.md), all pages in `pages/`, the debugger components, the guide components (`GuideMenu`, `LessonBody`, `Player`), [StepExplain](components/StepExplain.md), [TryButton](components/TryButton.md), [PuzzleButton](components/PuzzleButton.md). Users of `useLang`: [Grid](../Grid.md), [PuzzleModal](../pages/PuzzleModal.md). `texts`/`Lang` also used by [SedBlocks](../puzzle/SedBlocks.md) and [BlocklyWorkspace](../puzzle/BlocklyWorkspace.md) (type).
- Components still get no app state through props; reading texts via `useTexts()` is the one context they use.
