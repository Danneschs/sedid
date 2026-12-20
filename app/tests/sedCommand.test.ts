import { describe, expect, it } from "vitest";
import { parseCommand } from "../src/puzzle/sedCommand";

const plain = { quiet: false, extended: false };

describe("parseCommand", () => {
	it("takes the script and the -n and -E options, ignoring files", () => {
		expect(parseCommand("sed 's/a/b/' vstup.txt")).toEqual({ script: "s/a/b/", options: plain });
		expect(parseCommand("sed -n '2p' a.txt b.txt")).toEqual({
			script: "2p",
			options: { quiet: true, extended: false },
		});
		expect(parseCommand("sed -nE p")).toEqual({ script: "p", options: { quiet: true, extended: true } });
		expect(parseCommand("sed --quiet -r p")).toEqual({ script: "p", options: { quiet: true, extended: true } });
	});

	it("joins every -e script with a newline", () => {
		expect(parseCommand("sed -e '# x' -e 's/a/b/' f")).toEqual({ script: "# x\ns/a/b/", options: plain });
		expect(parseCommand("sed -ne p --expression=d")).toEqual({
			script: "p\nd",
			options: { quiet: true, extended: false },
		});
		expect(parseCommand("sed -ep")).toEqual({ script: "p", options: plain });
	});

	it("takes a line without sed as the script itself", () => {
		expect(parseCommand("  s/a/b/;p ")).toEqual({ script: "s/a/b/;p", options: plain });
	});

	it("refuses options the puzzle cannot set, a missing script and what the shell would do differently", () => {
		expect(parseCommand("sed -i s/a/b/ f")).toEqual({ refusal: "option", option: "-i" });
		expect(parseCommand("sed -f script.sed f")).toEqual({ refusal: "option", option: "-f" });
		expect(parseCommand("sed --posix p")).toEqual({ refusal: "option", option: "--posix" });
		expect(parseCommand("sed -n")).toEqual({ refusal: "noScript" });
		expect(parseCommand("")).toEqual({ refusal: "noScript" });
		expect(parseCommand("sed 's/a/b/")).toEqual({ refusal: "unclosedQuote" });
	});
});
