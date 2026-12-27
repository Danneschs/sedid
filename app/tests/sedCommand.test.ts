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
		// kept as written: blanks may matter (#n only counts at the very start, a text keeps its trailing blanks)
		expect(parseCommand("  #n\np ")).toEqual({ script: "  #n\np ", options: plain });
	});

	it("takes any comment starting with #n at the very start of the script for the -n option", () => {
		const quiet = { quiet: true, extended: false };
		expect(parseCommand("#n\np")).toEqual({ script: "#n\np", options: quiet });
		expect(parseCommand("sed '#nop\np' f")).toEqual({ script: "#nop\np", options: quiet });
		expect(parseCommand("sed -e '#n;p' -e p")).toEqual({ script: "#n;p\np", options: quiet });
		expect(parseCommand("sed -e p -e '#n'")).toEqual({ script: "p\n#n", options: plain });
		expect(parseCommand("sed ' #n' f")).toEqual({ script: " #n", options: plain });
	});

	it("leaves out -s, -u and --debug, which do not change the blocks, and names them", () => {
		expect(parseCommand("sed -su --debug -n p f")).toEqual({
			script: "p",
			options: { quiet: true, extended: false },
			dropped: ["-s", "-u", "--debug"],
		});
		expect(parseCommand("sed --separate --unbuffered -u p")).toEqual({
			script: "p",
			options: plain,
			dropped: ["--separate", "--unbuffered", "-u"],
		});
		expect(parseCommand("sed -s -s p")).toEqual({ script: "p", options: plain, dropped: ["-s"] });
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
