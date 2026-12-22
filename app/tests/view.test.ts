import { describe, expect, it } from "vitest";
import { record } from "../src/shared/sed/record";
import {
	STEP_WINDOW,
	entryLines,
	programRows,
	steppingEntry,
	terminalEntry,
	shareLog,
	terminalText,
	toRun,
} from "../src/debugger/view";
import { cs } from "../src/cs";

const run = (command: string, text: string) => record(command, [{ name: "vstup.txt", text }]);

async function rec(command: string, text: string) {
	const r = await run(command, text);
	if (!("sed" in r) || !r.recording) throw new Error("no recording");
	return r.recording;
}

describe("programRows", () => {
	it("splits labels from commands and points jumps at their label", async () => {
		const r = await rec("sed -E ':a;N;$!ba;s/\\n/ /g;tx;s/^/-/;:x' vstup.txt", "A\nB\n");
		const rows = programRows(r.program, r.letters);
		expect(rows).toHaveLength(r.program.length);
		expect(
			rows.map((x) => (x.kind === "label" ? `:${x.name}` : `${x.letter}${x.nested ? "+" : ""}${x.jump ?? ""}`)),
		).toEqual([":a", "N+", "b+0", "s+", "t+6", "s+", ":x"]);
	});
	it("sends a jump without a label to the end, even past a regex with a space", async () => {
		const r = await rec("sed '/a b/b;p' vstup.txt", "A\n");
		expect(programRows(r.program, r.letters)[0]).toMatchObject({
			kind: "command",
			letter: "b",
			nested: false,
			jump: "end",
		});
	});
	it("names a label inside a block without sed's indentation", async () => {
		const r = await rec("sed -n '/x/{:a;p};b a' vstup.txt", "A\n");
		const rows = programRows(r.program, r.letters);
		expect(rows[1]).toMatchObject({ kind: "label", name: "a" });
		expect(rows.at(-1)).toMatchObject({ letter: "b", jump: 1 });
	});
	it("describes a command row, with the run's regex dialect", async () => {
		const r = await rec("sed -E 's/(a)/b/' vstup.txt", "A\n");
		const row = programRows(r.program, r.letters, r.extended)[0];
		expect(row.kind === "command" && row.detail?.s?.regex?.[0].kind).toBe("group");
	});
	it("numbers the sections a label starts", async () => {
		const sections = async (cmd: string) => {
			const r = await rec(`sed '${cmd}' vstup.txt`, "A\n");
			return programRows(r.program, r.letters).map((row) => row.section);
		};
		expect(await sections(":a;N;$!ba;s/x/y/;tx;s/^//;:x")).toEqual([1, 1, 1, 1, 1, 1, 2]);
		expect(await sections("p;:a;p")).toEqual([0, 1, 1]);
	});
	it("finds a label named like a command letter and T with an address", async () => {
		const r = await rec("sed '/b/b b;/a/T z;p;:b;:z' vstup.txt", "A\n");
		const rows = programRows(r.program, r.letters);
		expect(rows[0]).toMatchObject({ jump: 3 });
		expect(rows[1]).toMatchObject({ letter: "T", jump: 4 });
	});
});

describe("toRun", () => {
	it("gives what the current step printed", async () => {
		const recording = await rec("sed p vstup.txt", "A\nB\n");
		const printed = recording.steps.map((_, i) => toRun(recording, i, [], []).current.printed);
		// read, p, end of cycle, for each line
		expect(printed).toEqual(["", "A\n", "A\n", "", "B\n", "B\n"]);
	});
	it("tells what an s step replaced", async () => {
		const r = await rec("sed 's/pes/kočka/' vstup.txt", "malý pes\n");
		expect(toRun(r, 1, [], []).outcomes).toEqual({ 0: { kind: "replaced", removed: "pes", added: "kočka" } });
	});
	it("tells an s that only adds text", async () => {
		const r = await rec("sed 's/pes/pesík/' vstup.txt", "pes\n");
		expect(toRun(r, 1, [], []).outcomes[0]).toEqual({ kind: "replaced", removed: "", added: "ík" });
	});
	it("tells a one-character replacement among equal characters", async () => {
		const r = await rec("sed 's/l/L/' vstup.txt", "hello\n");
		expect(toRun(r, 1, [], []).outcomes[0]).toEqual({ kind: "replaced", removed: "l", added: "L" });
		expect(toRun(r, 1, [], []).current.pattern).toBe("heLlo");
	});
	it("covers all matches of s///g with one span", async () => {
		const r = await rec("sed 's/a/b/g' vstup.txt", "a-a\n");
		expect(toRun(r, 1, [], []).outcomes[0]).toEqual({ kind: "replaced", removed: "a-a", added: "b-b" });
	});
	it("tells an s that changed nothing and one whose address did not match", async () => {
		const r = await rec("sed 's/x/y/;/z/s/a/b/' vstup.txt", "a\n");
		expect(toRun(r, 2, [], []).outcomes).toEqual({ 0: { kind: "unchanged" }, 1: { kind: "skipped" } });
	});
	it("keeps the outcomes of the current cycle only, before the s runs nothing", async () => {
		const r = await rec("sed 's/a/b/' vstup.txt", "a\nc\n");
		// read 1, s, end, read 2, s, end
		expect(toRun(r, 0, [], []).outcomes).toEqual({});
		expect(toRun(r, 2, [], []).outcomes[0]).toMatchObject({ kind: "replaced" });
		expect(toRun(r, 3, [], []).outcomes).toEqual({});
		expect(toRun(r, 4, [], []).outcomes[0]).toEqual({ kind: "unchanged" });
	});
	it("tells the line the cycle read, none when D starts the cycle", async () => {
		const r = await rec("sed 's/a/b/' vstup.txt", "a\nc\n");
		expect(toRun(r, 4, [], []).readLine).toEqual({ text: "c", source: { file: "vstup.txt", line: 2 } });
		const d = await rec("sed '$!N;P;D' vstup.txt", "A\nB\n");
		const second = d.steps.findIndex((s) => s.cycle === 2);
		expect(toRun(d, second, [], []).readLine).toBeNull();
	});
	it("opens the current cycle and collapses the others", async () => {
		const r = toRun(await rec("sed '1!G;h;$!d' vstup.txt", "A\nB\nC\n"), 6, [1], []);
		expect(r.current).toMatchObject({ step: 7, total: 15, cycle: 2 });
		expect(r.expanded).toEqual([2]);
		expect(r.breakpoints).toEqual([1]);
		expect(r.program[0]).toMatchObject({ kind: "command", code: "1! G" });
		expect(r.cycles.map((c) => [c.n, c.size, c.steps.length])).toEqual([
			[1, 5, 0],
			[2, 5, 5],
			[3, 5, 0],
		]);
	});

	it("lists a window of a long cycle around the current step", async () => {
		const recording = await rec("sed ':a;s/x//;ta' vstup.txt", "x".repeat(100) + "\n");
		const [cycle] = toRun(recording, 100, [], []).cycles;
		expect(cycle.size).toBeGreaterThan(STEP_WINDOW);
		expect(cycle.steps).toHaveLength(STEP_WINDOW);
		expect(cycle.steps.some((s) => s.n === 101)).toBe(true);
		expect(cycle.hiddenBefore + cycle.steps.length + cycle.hiddenAfter).toBe(cycle.size);
	});

	it("starts a hand-opened cycle at its first step", async () => {
		const recording = await rec("sed ':a;s/x//;ta' vstup.txt", "x".repeat(100) + "\nB\n");
		const [first] = toRun(recording, recording.steps.length - 1, [], [1]).cycles;
		expect(first.steps[0].n).toBe(1);
		expect(first.hiddenBefore).toBe(0);
	});
});

describe("terminalEntry", () => {
	it("shows a refusal", async () => {
		expect(terminalEntry("sed p | sort", await run("sed p | sort", "A\n"))).toEqual({
			command: "sed p | sort",
			output: "",
			refusal: "operator",
		});
	});
	it("shows sed's error for a bad script", async () => {
		const entry = terminalEntry("x", await run("sed 's/a/b' vstup.txt", "A\n"));
		expect(entry.error).toContain("unterminated `s' command");
		expect(entry.notice).toBeUndefined();
	});
	it("shows the output, and noInput when sed read no line", async () => {
		expect(terminalEntry("x", await run("sed p vstup.txt", "A\n"))).toEqual({ command: "x", output: "A\nA\n" });
		expect(terminalEntry("x", await run("sed p vstup.txt", "")).notice?.kind).toBe("noInput");
	});
});

describe("steppingEntry", () => {
	it("prints only the output up to the step", async () => {
		const recording = await rec("sed p vstup.txt", "A\nB\n");
		const entry = { command: "x", output: recording.output };
		expect(steppingEntry(entry, recording, 0)).toEqual({ ...entry, output: "", stepping: { step: 1, total: 6 } });
		expect(steppingEntry(entry, recording, 5).output).toBe("A\nA\nB\nB\n");
	});
});

describe("entryLines", () => {
	it("gives output and stderr without their last newline", () => {
		expect(entryLines({ command: "sed p", output: "a\n", error: "sed: x\n" }, cs)).toEqual([
			{ kind: "out", text: "a" },
			{ kind: "error", text: "sed: x" },
		]);
	});

	it("says why a line was not run", () => {
		expect(entryLines({ command: "ls", output: "", refusal: "notSed" }, cs)).toEqual([
			{ kind: "error", text: cs.terminal.refusals.notSed },
		]);
	});

	it("keeps the empty output of the stepped entry and ends with the step line", () => {
		const lines = entryLines({ command: "sed p", output: "", stepping: { step: 1, total: 3 } }, cs);
		expect(lines[0]).toEqual({ kind: "out", text: "" });
		expect(lines.at(-1)?.kind).toBe("dim");
		expect(lines.at(-1)?.text).toContain(cs.terminal.stepping(1, 3));
		expect(lines.at(-1)?.text).toContain(cs.output.nothingToStep);
	});
});

describe("terminalText", () => {
	it("writes each command after $ and the lines under it, without empty ones", () => {
		const entries = [
			{ command: "sed p", output: "a\n" },
			{ command: "ls", output: "", refusal: "notSed" as const },
		];
		expect(terminalText(entries, cs)).toBe("$ sed p\na\n$ ls\n" + cs.terminal.refusals.notSed);
	});
});

describe("shareLog", () => {
	const a = { command: "sed p a", output: "" };
	const b = { command: "sed p b", output: "" };
	const stepped = { command: "sed p s", output: "", stepping: { step: 1, total: 2 } };

	it("is empty for an empty terminal", () => {
		expect(shareLog([])).toEqual({ command: "", log: [] });
	});
	it("runs the last command again and keeps the entries before it", () => {
		expect(shareLog([a, b])).toEqual({ command: b.command, log: [a] });
	});
	it("runs the stepped command again and keeps all other entries", () => {
		expect(shareLog([a, stepped, b])).toEqual({ command: stepped.command, log: [a, b] });
	});
});
