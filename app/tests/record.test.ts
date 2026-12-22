import { describe, expect, it } from "vitest";
import { record } from "../src/shared/sed/record";

const v = [{ name: "vstup.txt", text: "kočka leží na okně\npes spí na gauči\nkočka a pes\n" }];

describe("record", () => {
	it("records a command line", async () => {
		const r = await record("sed 's/kočka/pes/' vstup.txt", v);
		if (!("sed" in r) || !r.recording) throw new Error("no recording");
		expect(r.sed.status).toBe(0);
		expect(r.recording.steps.length).toBe(9);
		expect(r.recording.output).toBe("pes leží na okně\npes spí na gauči\npes a pes\n");
	});
	it("shows non-ASCII in the program text", async () => {
		const r = await record("sed 's/kočka/pes/' vstup.txt", v);
		if (!("sed" in r) || !r.recording) throw new Error("no recording");
		expect(r.recording.program).toEqual(["s/kočka/pes/"]);
		expect(r.recording.letters).toEqual(["s"]);
	});
	it("refuses a pipe", async () => expect(await record("sed p | sort", v)).toEqual({ refusal: "operator" }));
	it("has no recording for a bad script", async () => {
		const r = await record("sed 's/a/b' vstup.txt", v);
		expect("sed" in r && r.recording).toBe(null);
	});
	// the browser has no shell: e and s///e give the placeholder $(command), as sed would give the command's output
	it("puts $(command) for the output of e", async () => {
		const out = async (command: string, text = "a\nb\n") => {
			const r = await record(command, [{ name: "v.txt", text }]);
			if (!("sed" in r) || !r.recording) throw new Error("no recording");
			expect(r.recording.shell).toBe(true);
			return r.recording.output;
		};
		expect(await out("sed '1e date' v.txt")).toBe("$(date)\na\nb\n");
		expect(await out("sed e v.txt", "echo ahoj\nexpr 2 + 3\n")).toBe("$(echo ahoj)\n$(expr 2 + 3)\n");
		expect(await out("sed 's/.*/echo [&]/e' v.txt")).toBe("$(echo [a])\n$(echo [b])\n");
	});
	it("has no shell flag without e", async () => {
		const r = await record("sed p vstup.txt", v);
		expect("sed" in r && r.recording?.shell).toBe(false);
	});
});
