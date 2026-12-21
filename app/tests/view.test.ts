import { describe, expect, it } from "vitest";
import { record } from "../src/shared/sed/record";
import { STEP_WINDOW, steppingEntry, terminalEntry, toRun } from "../src/debugger/view";

const run = (command: string, text: string) => record(command, [{ name: "vstup.txt", text }]);

async function rec(command: string, text: string) {
	const r = await run(command, text);
	if (!("sed" in r) || !r.recording) throw new Error("no recording");
	return r.recording;
}

describe("toRun", () => {
	it("gives what the current step printed", async () => {
		const recording = await rec("sed p vstup.txt", "A\nB\n");
		const printed = recording.steps.map((_, i) => toRun(recording, i, [], []).current.printed);
		// read, p, end of cycle, for each line
		expect(printed).toEqual(["", "A\n", "A\n", "", "B\n", "B\n"]);
	});
	it("opens the current cycle and collapses the others", async () => {
		const r = toRun(await rec("sed '1!G;h;$!d' vstup.txt", "A\nB\nC\n"), 6, [1], []);
		expect(r.current).toMatchObject({ step: 7, total: 15, cycle: 2 });
		expect(r.expanded).toEqual([2]);
		expect(r.breakpoints).toEqual([1]);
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
