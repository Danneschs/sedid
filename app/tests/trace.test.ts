import { describe, expect, it } from "vitest";
import { parseTrace } from "../src/shared/sed/trace";

const rec = (o: object) => "\x1e" + JSON.stringify(o) + "\n";
const st = (line: number, p = "A", h = "") => ({ f: "vstup.txt", line, p, h });
const code = (i: number, c: string, text: string) => rec({ e: "code", i, c }) + text;
const run = rec({ e: "run" });

describe("parseTrace", () => {
	it("decodes non-ASCII regex bytes", () => {
		const t = parseTrace(run + code(0, "s", "s/ko\\o37777777704\\o37777777615ka/pes/\n"));
		expect(t?.program[0]).toBe("s/kočka/pes/");
	});
	it("keeps escaped backslashes", () => {
		const text = "s/a\\\\o37777777704/b/";
		expect(parseTrace(run + code(0, "s", text))?.program[0]).toBe(text);
	});
	it("keeps other escapes", () => {
		const text = "s/\\o001\\n/x/";
		expect(parseTrace(run + code(0, "s", text))?.program[0]).toBe(text);
	});
	it("reads the program", () => {
		const t = parseTrace(code(0, "G", "1! G\n") + code(1, "h", "h\n") + code(2, "d", "$! d\n") + run);
		expect(t?.program).toEqual(["1! G", "h", "$! d"]);
		expect(t?.letters).toEqual(["G", "h", "d"]);
	});
	it("keeps inner newlines of a code text", () => {
		const t = parseTrace(code(0, "a", "1 a\\po\n\n") + run);
		expect(t?.program).toEqual(["1 a\\po"]);
	});
	it("output belongs to the later record", () => {
		const t = parseTrace(
			code(0, "p", "p\n") +
				run +
				rec({ e: "read", ...st(1) }) +
				rec({ e: "cmd", i: 0, skip: false, ...st(1) }) +
				"a\n" +
				rec({ e: "cmd", i: 1, skip: false, ...st(1) }),
		);
		expect(t?.events.map((e) => e.out)).toEqual(["", "", "a\n"]);
		expect(t?.events[2]).toMatchObject({ e: "cmd", i: 1 });
	});
	it("appended text goes to the previous end", () => {
		const t = parseTrace(run + rec({ e: "end", ...st(1) }) + "po\nR\n" + rec({ e: "read", ...st(2, "B") }));
		expect(t?.events[0].out).toBe("po\nR\n");
		expect(t?.events[1].out).toBe("");
	});
	it("output after the last record goes to the last step", () => {
		const t = parseTrace(run + rec({ e: "read", ...st(1) }) + rec({ e: "end", ...st(1) }) + "A\n");
		expect(t?.events[1].out).toBe("A\n");
	});
	it("no run record", () => {
		expect(parseTrace("sed (GNU sed) 4.9\n")).toBeNull();
	});
	it("sets the limit flag", () => {
		expect(parseTrace(run + rec({ e: "limit" }))?.limit).toBe(true);
		expect(parseTrace(run)?.limit).toBe(false);
	});
	it("drops a cut last record", () => {
		const t = parseTrace(run + rec({ e: "read", ...st(1) }) + '\x1e{"e":"cmd","i":0,"sk');
		expect(t?.events).toHaveLength(1);
		expect(t?.events[0].e).toBe("read");
	});
	it("throws on a broken record in the middle", () => {
		expect(() => parseTrace(run + '\x1e{"e":"cmd",\n' + rec({ e: "limit" }))).toThrow();
	});
	it("notes a shell record and keeps the output around it", () => {
		const t = parseTrace(
			code(0, "e", "e date\n") +
				run +
				rec({ e: "read", ...st(1) }) +
				rec({ e: "shell" }) +
				"$(date)\n" +
				rec({ e: "cmd", i: 0, skip: false, ...st(1) }),
		);
		expect(t?.shell).toBe(true);
		expect(t?.events.map((e) => e.out)).toEqual(["", "$(date)\n"]);
	});
});
