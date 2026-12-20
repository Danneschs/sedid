# tests/session.test.ts

Vitest tests for [session](../src/shared/session.md). `localStorage` is stubbed with a `Map` (`vi.stubGlobal`). Cases:

- loadFiles `null` and loadCommand `""` with nothing saved; after saveFiles/saveCommand both come back
- loadLang `null` with nothing saved; after `saveLang("en")` it gives `"en"`
- loadFiles `null` for broken JSON, `[{"name":1}]`, a name with `/`, and a name used twice
- a storage whose `getItem`/`setItem` throw: loadFiles `null`, loadCommand `""`, loadLang `null`; saveFiles and saveLang do not throw
- shareLink (async) of `https://example.org/~a/sedid/` → `https://example.org/~a/sedid/#/debugger?s=…` (base64url characters only), `isShareLink` true for its route query (`hashSearch` of its hash); readShareLink of it gives the same tabs and command (Czech letters included)
- compression: a file of 40 repeated lines gives a query shorter than a quarter of its text
- readShareLink `null` for `""`, `?lekce`, `?s=!!!`, base64 of data that is not deflate, a file name with `/`, a name used twice
- limit: shareLink `null` for a file of `LINK_LIMIT_MB` MB of text; a hand-made deflate link (under 5000 characters) that unpacks past the limit gives `"tooLarge"` from readShareLink and from sharedLink after openShareLink
- openShareLink + sharedLink: the decoded state for its own query, `null` for another query, `null` again after openShareLink of a query without a link
- hashSearch: `?s=abc` from `#/debugger?s=abc` and from `#/guide/prirucka/prikazy?s=abc#cmd-s`; `""` for `#/guide/prirucka/prikazy#cmd-s` and `""`
- puzzleLink of `sed -n 's/č/ř/;p'` with `https://x.cz/` → `https://x.cz/#/debugger?p=…` (base64url only), `isPuzzleLink` true for its query and false for `?s=abc`; readPuzzleLink of its route query gives the command back (Czech letters included)
- readPuzzleLink `null` for `""`, a share link's query (`?s=…`) and `?p=!!!`
