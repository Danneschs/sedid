// The UI language: which texts (cs.ts, en.ts) the components read, chosen in the navbar.
import { createContext, useContext } from "react";
import { cs, type Texts } from "../cs";
import { en } from "../en";
import { loadLang } from "./session";

/** UI texts by language, in the order of the navbar switch. */
export const texts = { cs, en } satisfies Record<string, Texts>;

/** A UI language. */
export type Lang = keyof typeof texts;

/** Languages in the order of the navbar switch. */
export const LANGS = Object.keys(texts) as Lang[];

/** Whether x names a UI language. */
export const isLang = (x: unknown): x is Lang => typeof x === "string" && Object.hasOwn(texts, x);

/** Language of a new page load: the saved choice, else Czech for a Czech or Slovak browser, else English. */
export function initialLang(): Lang {
	const saved = loadLang();
	if (isLang(saved)) return saved;
	return /^(cs|sk)\b/i.test(globalThis.navigator?.language ?? "") ? "cs" : "en";
}

/** The current language and its setter; provided by LangProvider (Czech without it). */
export const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({
	lang: "cs",
	setLang: () => {},
});

/** The current language and its setter (the navbar switch). */
export const useLang = () => useContext(LangContext);

/** UI texts of the current language. */
export const useTexts = (): Texts => texts[useContext(LangContext).lang];
