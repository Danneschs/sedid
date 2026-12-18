import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { LangContext, initialLang, type Lang } from "./lang";
import { saveLang } from "./session";

/** Holds the UI language for the whole app; a change is saved for the next visit and set as <html lang>. */
export function LangProvider({ children }: { children: ReactNode }) {
	const [lang, setLangState] = useState(initialLang);
	useEffect(() => {
		document.documentElement.lang = lang;
	}, [lang]);
	const setLang = useCallback((next: Lang) => {
		saveLang(next);
		setLangState(next);
	}, []);
	const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
	return <LangContext value={value}>{children}</LangContext>;
}
