import { describe, expect, it } from "vitest";
import { quoteWord, splitCommand, type ShellError } from "../src/shared/sed/shell";

const accepted: [string, string[]][] = [
	["sed 's/a/b/' vstup.txt", ["s/a/b/", "vstup.txt"]],
	["sed -n '$p' vstup.txt", ["-n", "$p", "vstup.txt"]],
	["  sed   p  ", ["p"]],
	["sed ''", [""]],
	["sed 's/a/b/'\"g\" v", ["s/a/b/g", "v"]],
	['sed "s/a/\\"b\\"/" v', ['s/a/"b"/', "v"]],
	['sed "s/\\./x/"', ["s/\\./x/"]],
	['sed "a\\$b"', ["a$b"]],
	['sed "s/x$/y/"', ["s/x$/y/"]],
	["sed s/a\\ b/c/ v", ["s/a b/c/", "v"]],
	["sed '1a\\\ntext' v", ["1a\\\ntext", "v"]],
	["sed p \\\nv", ["p", "v"]],
	["sed s/a*/b/ v", ["s/a*/b/", "v"]],
	["sed {p}", ["{p}"]],
	["sed '{a,b}'", ["{a,b}"]],
	["sed p #komentar", ["p"]],
	["sed p a#b", ["p", "a#b"]],
];

const refused: [string, ShellError][] = [
	["", "empty"],
	["   ", "empty"],
	["# jen komentar", "empty"],
	["sed 's/a/b", "unclosedQuote"],
	['sed "p', "unclosedQuote"],
	["awk p", "notSed"],
	["SED p", "notSed"],
	["sed p v | sort", "operator"],
	["sed p > out", "operator"],
	["sed p; ls", "operator"],
	["sed p &", "operator"],
	["sed p\nsed q", "operator"],
	["sed `p`", "operator"],
	["sed $p v", "variable"],
	['sed "$p" v', "variable"],
	["sed ${x}", "variable"],
	['sed "$1"', "variable"],
	["sed $!d", "variable"],
	["sed $(p)", "variable"],
	["sed $'p'", "expansion"],
	['sed $"p"', "expansion"],
	["sed ~/x", "expansion"],
	["sed {a,b}", "expansion"],
	["sed p \\", "trailingBackslash"],
];

describe("splitCommand", () => {
	it.each(accepted)("accepts %j", (line, args) => {
		expect(splitCommand(line)).toEqual({ args });
	});
	it.each(refused)("refuses %j as %s", (line, error) => {
		expect(splitCommand(line)).toEqual({ error });
	});
});

describe("quoteWord", () => {
	it.each(["vstup.txt", "a b.txt", "it's", "$x", "~x", "{a,b}", "", "a;b", "*.txt"])(
		"%j reads back as itself",
		(word) => {
			expect(splitCommand(`sed ${quoteWord(word)}`)).toEqual({ args: [word] });
		},
	);
	it("leaves a plain name unquoted", () => {
		expect(quoteWord("vstup-2.txt")).toBe("vstup-2.txt");
	});
});
