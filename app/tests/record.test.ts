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
	it("knows when the regex is extended", async () => {
		const ext = async (command: string) => {
			const r = await record(command, v);
			if (!("sed" in r) || !r.recording) throw new Error("no recording");
			return r.recording.extended;
		};
		expect(await ext("sed -nE 's/(a)/b/p' vstup.txt")).toBe(true);
		expect(await ext("sed 's/a/b/' vstup.txt")).toBe(false);
		expect(await ext("sed --regexp-extended p vstup.txt")).toBe(true);
		expect(await ext("sed -r p vstup.txt")).toBe(true);
		expect(await ext("sed -e p -e 's/E/r/' vstup.txt")).toBe(false);
	});
	it("shows a newline in an s command as \\n", async () => {
		const r = await record("sed 's/a/x\\ny/' vstup.txt", v);
		if (!("sed" in r) || !r.recording) throw new Error("no recording");
		expect(r.recording.program).toEqual(["s/a/x\\ny/"]);
	});
	it("puts the command's detail on its steps", async () => {
		const r = await record("sed 's/kočka/pes/' vstup.txt", v);
		if (!("sed" in r) || !r.recording) throw new Error("no recording");
		const step = r.recording.cycles[0].steps.find((s) => s.event.kind === "command");
		expect(step?.event).toMatchObject({ detail: { s: { replacement: [{ kind: "text", text: "pes" }] } } });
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
