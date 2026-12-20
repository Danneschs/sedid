import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { LangContext, initialLang, type Lang } from "./lang";
import { saveLang } from "./session";
import { transition } from "./viewTransition";

/**
 * Holds the UI language for the whole app; a change is saved for the next visit, set as <html lang> and cross-fades
 * the page to the new texts.
 */
export function LangProvider({ children }: { children: ReactNode }) {
	const [lang, setLangState] = useState(initialLang);
	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);
	const setLang = useCallback((next: Lang) => {
		saveLang(next);
		// flushSync: the new texts must be in the DOM when the transition takes its "after" picture
		transition("lang", () => flushSync(() => setLangState(next)));
	}, []);
	const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
	return <LangContext value={value}>{children}</LangContext>;
}
