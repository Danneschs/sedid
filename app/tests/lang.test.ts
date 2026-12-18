import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialLang, isLang } from "../src/shared/lang";

describe("isLang", () => {
	it("accepts the UI languages only", () => {
		expect(isLang("cs")).toBe(true);
		expect(isLang("en")).toBe(true);
		for (const bad of ["de", "", "toString", null, 1]) expect(isLang(bad)).toBe(false);
	});
});

describe("initialLang", () => {
	const store = new Map<string, string>();
	const browser = (language: string) => vi.stubGlobal("navigator", { language });
	beforeEach(() => {
		store.clear();
		vi.stubGlobal("localStorage", {
			getItem: (key: string) => store.get(key) ?? null,
			setItem: (key: string, value: string) => store.set(key, value),
		});
	});
	afterEach(() => vi.unstubAllGlobals());

	it("follows the browser without a saved choice: Czech and Slovak get cs, the rest en", () => {
		for (const [language, lang] of [
			["cs-CZ", "cs"],
			["cs", "cs"],
			["sk-SK", "cs"],
			["en-US", "en"],
			["de", "en"],
			["", "en"],
		]) {
			browser(language);
			expect(initialLang()).toBe(lang);
		}
	});
	it("prefers the saved choice and ignores an invalid one", () => {
		browser("cs-CZ");
		store.set("sed-id:lang", "en");
		expect(initialLang()).toBe("en");
		store.set("sed-id:lang", "de");
		expect(initialLang()).toBe("cs");
	});
});
