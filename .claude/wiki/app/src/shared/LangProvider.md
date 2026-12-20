# src/shared/LangProvider.tsx

Provider of the UI language for the whole app (separate file from [lang](lang.md) so a `.tsx` exports only a component, per the `only-export-components` lint rule). Mounted by [../main.md](../main.md) around `HashRouter`.

## `LangProvider({ children })`
- State `lang`, initialised with [initialLang](lang.md) (saved choice → browser language → `cs`).
- Effect on `lang`: `document.documentElement.lang = lang` (also on mount, replacing `<html lang="cs">` of [../../index.md](../../index.md) when the language is `en`).
- `setLang(next)` (stable, `useCallback`): [saveLang](session.md)`(next)` (localStorage `sed-id:lang`), then sets the state inside a `"lang"` [transition](viewTransition.md), in `flushSync` so the new texts are in the DOM for the transition's "after" picture; every `useTexts()` consumer re-renders with the new texts and the page cross-fades to them (400 ms, [../theme.md](../theme.md)). Without View Transitions or with reduced motion the texts change at once.
- Provides `{ lang, setLang }` (memoised) through `<LangContext value>` (React 19 context-as-provider).
