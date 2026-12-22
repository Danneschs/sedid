import { describe, expect, it } from "vitest";
import { cs } from "../src/cs";
import { en } from "../src/en";
import { describeCommand } from "../src/shared/sed/describe";
import { describeText } from "../src/shared/describeText";

// codes as sed prints them (see describe.test.ts)
const say = (code: string, letter = "s", extended = false, t = cs) =>
	describeText(t, describeCommand(code, letter, extended)!, letter);

describe("describeText", () => {
	it("says what a substitution does, and how many matches", () => {
		expect(say("s/pes/kočka/")).toBe("Text „pes“ se nahradí textem „kočka“ (jen první výskyt na řádku).");
		expect(say("s/pes/kočka/g")).toBe("Text „pes“ se nahradí textem „kočka“ (všechny výskyty).");
		expect(say("s/pes/kočka/2")).toContain("(jen 2. výskyt)");
	});
	it("names the first character and deletion; an anchored regex has one match", () => {
		expect(say("s/^.//")).toBe("První znak řádku se smaže.");
		expect(say("s/.$//")).toBe("Poslední znak řádku se smaže.");
	});
	it("breaks the line before what s does only after a long regex", () => {
		expect(say("s/^.*\\n//")).toBe(
			"Libovolný znak (libovolněkrát, i vůbec), za ním nový řádek na začátku řádku\nse smaže.",
		);
	});
	it("leads with a regex address, negated or not", () => {
		expect(say("/pes/ d", "d")).toBe(`Na řádcích, kde je text „pes“:\n${cs.commands.d[1]}`);
		expect(say("/pes/! d", "d")).toMatch(/^Na řádcích, kde není text „pes“:\n/);
		expect(say("/x/ s/a/b/", "s")).toMatch(/^Na řádcích, kde je znak „x“:\nznak „a“ se nahradí textem „b“/);
	});
	it("lists what y rewrites", () => {
		expect(say("y/abc/xyz/", "y")).toBe("Znaky „abc“ se přepíšou na „xyz“ (a→x, b→y, c→z).");
	});
	it("names every construct it understands", () => {
		expect(say("s/a.b/x/")).toContain("libovolný znak");
		expect(say("s/[a-z_[:digit:]]/x/")).toContain("Jeden ze znaků a–z, „_“, číslice");
		expect(say("s/[^ ]/x/")).toContain("Jeden znak kromě „ “");
		expect(say("s/ab+/x/", "s", true)).toContain("znak „b“ (jednou nebo víckrát)");
		expect(say("s/a\\\\{2,3\\\\}/x/")).toContain("(2 až 3×)");
		expect(say("s/(a|b)\\1/x/", "s", true)).toContain(
			"Skupina 1 (znak „a“ nebo znak „b“), za ním totéž co skupina 1",
		);
		expect(say("s/\\n/ /")).toContain("Nový řádek");
		expect(say("s/x$/y/")).toContain("na konci řádku");
		expect(say("s/^x$/y/")).toContain("jako celý řádek");
		expect(say("s/x/[&]/")).toContain("nahradí tímto: „[“ + celá shoda + „]“");
		expect(say("s/\\\\(x\\\\)/\\1/")).toContain("skupina 1");
		expect(say("s/x/y/ip")).toContain("bez ohledu na velikost písmen");
		expect(say("s/x/y/p")).toContain("a řádek se pak vypíše");
		expect(say("s//y/")).toContain("Shoda posledního použitého vzoru");
	});
	it("says the right count for Ng, an anchored regex with N and M", () => {
		expect(say("s/a/b/g2")).toContain("(od 2. výskytu dál)");
		expect(say("s/x$/y/2")).toContain("(jen 2. výskyt)");
		expect(say("s/^/> /mg")).toContain("(všechny výskyty)");
	});
	it("says an address ignores case, and brackets alternatives of several parts", () => {
		expect(say("/pes/I d", "d")).toMatch(/^Na řádcích, kde je text „pes“ bez ohledu na velikost písmen:\n/);
		expect(say("s/a*b|c/X/", "s", true)).toContain(
			"(znak „a“ (libovolněkrát, i vůbec), za ním znak „b“) nebo znak „c“",
		);
		expect(say("s/[[:xdigit:]]/x/")).toContain("šestnáctková číslice");
	});
	it("names GNU escapes and quotes what it cannot explain as written, so it never says anything false", () => {
		expect(say("s/\\\\bpes\\\\b/x/")).toContain("Hranice slova, za ním text „pes“, za ním hranice slova");
		expect(say("s/\\\\w\\\\+/x/")).toContain("Znak slova (jednou nebo víckrát)");
		expect(say("s/\\\\cAx/y/")).toContain("„\\c“");
	});
	it("speaks English too", () => {
		expect(say("s/pes/kočka/", "s", false, en)).toBe(
			'The text "pes" is replaced with "kočka" (first match on the line only).',
		);
		expect(say("/pes/! d", "d", false, en)).toMatch(/^On lines without the text "pes":\n/);
	});
});
