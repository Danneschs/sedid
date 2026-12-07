import { expect, test } from "vitest";
import { parseInline } from "../src/guide/inline";

test("code between text", () => {
	expect(parseInline("a `s/x/y/` b")).toEqual([
		{ kind: "text", text: "a " },
		{ kind: "code", text: "s/x/y/" },
		{ kind: "text", text: " b" },
	]);
});

test("bold", () => {
	expect(parseInline("**cyklus** je")).toEqual([
		{ kind: "bold", text: "cyklus" },
		{ kind: "text", text: " je" },
	]);
});

test("plain text", () => {
	expect(parseInline("bez značek")).toEqual([{ kind: "text", text: "bez značek" }]);
});

test("unclosed marker stays text", () => {
	expect(parseInline("a `neuzavřený")).toEqual([{ kind: "text", text: "a `neuzavřený" }]);
});

test("no bold inside code", () => {
	expect(parseInline("`**x**`")).toEqual([{ kind: "code", text: "**x**" }]);
});

test("empty string", () => {
	expect(parseInline("")).toEqual([]);
});
