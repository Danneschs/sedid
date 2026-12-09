import { describe, expect, it } from "vitest";
import { buildRecording } from "../src/shared/sed/recording";
import { runSed } from "../src/shared/sed/runSed";
import { parseTrace } from "../src/shared/sed/trace";
import { recordArgs } from "./recordArgs";

const v = (text: string) => ({ "vstup.txt": text });
const ab = { "a.txt": "1\n2\n", "b.txt": "3\n" };

describe("buildRecording", () => {
	it("sample run", async () => {
		const r = await recordArgs(["1!G;h;$!d", "vstup.txt"], v("A\nB\nC\n"));
		expect(r.steps.length).toBe(15);
		expect(r.cycles.map((c) => c.steps.length)).toEqual([5, 5, 5]);
		expect(r.steps[6]).toEqual({
			step: 7,
			cycle: 2,
			line: 2,
			source: { file: "vstup.txt", line: 2 },
			event: { kind: "command", command: "G", code: "1! G", skipped: false },
			command: 0,
			pattern: "B\nA",
			hold: "A",
			patternChanged: true,
			holdChanged: false,
			output: 0,
		});
		expect(r.steps[13].output).toBe(0);
		expect(r.steps[14].output).toBe(6);
		expect(r.output).toBe("C\nB\nA\n");
		expect(r.cycles[0].steps[1].tags).toEqual(["skipped"]);
		expect(r.cycles[2].steps[4].tags).toEqual(["output"]);
		expect(r.steps[3]).toMatchObject({ pattern: "", patternChanged: true });
	});
	it("empties the pattern after d and c", async () => {
		const c = await recordArgs(["2c\\\nNOVY", "vstup.txt"], v("a\nb\n"));
		const i = c.steps.findIndex((s) => s.event.kind === "command" && s.event.command === "c" && !s.event.skipped);
		expect(c.steps[i].pattern).toBe("");
		expect(c.steps[i + 1].event.kind).toBe("endCycle");
		expect(c.steps[i + 1].pattern).toBe("");
		expect(c.output).toBe("a\nNOVY\n");
	});
	it("D restarts the cycle", async () => {
		const r = await recordArgs(["$!N;P;D", "vstup.txt"], v("a\nb\nc\n"));
		expect(r.cycles.map((c) => c.steps.length)).toEqual([4, 3, 4]);
		expect(r.cycles[1].steps[0].event).toMatchObject({ kind: "command", command: "N" });
		const D = r.steps.filter((s) => s.event.kind === "command" && s.event.command === "D");
		expect(D[D.length - 1].pattern).toBe("");
		expect(r.output).toBe("a\nb\nc\n");
	});
	it("q ends with an end step", async () => {
		const r = await recordArgs(["2q", "vstup.txt"], v("A\nB\nC\n"));
		expect(r.cycles.length).toBe(2);
		expect(r.steps[r.steps.length - 1].event.kind).toBe("endCycle");
		expect(r.output).toBe("A\nB\n");
	});
	it("appended text belongs to the end of its cycle", async () => {
		const r = await recordArgs(["1a\\\npo\n1r r.txt", "vstup.txt"], { ...v("a\nb\n"), "r.txt": "R\n" });
		const c = r.cycles[0].steps;
		expect(r.steps[c[c.length - 1].n - 1].output).toBe(7);
	});
	it("source lines", async () => {
		const reads = (r: Awaited<ReturnType<typeof recordArgs>>) => r.steps.filter((s) => s.event.kind === "read");
		const p = reads(await recordArgs(["p", "a.txt", "b.txt"], ab))[2];
		expect(p).toMatchObject({ line: 3, source: { file: "b.txt", line: 1 } });
		const s = reads(await recordArgs(["-s", "-n", "$=", "a.txt", "b.txt"], ab))[2];
		expect(s).toMatchObject({ line: 1, source: { file: "b.txt", line: 1 } });
		const n = await recordArgs(["$!N", "a.txt", "b.txt"], { "a.txt": "1\n", "b.txt": "2\n" });
		const step = n.steps.find((x) => x.event.kind === "command" && x.event.command === "N");
		expect(step).toMatchObject({ line: 2, source: { file: "b.txt", line: 1 } });
	});
	it("a step takes the file from a record only when it consumes a line", async () => {
		const r = await recordArgs(["-n", "$p", "a.txt", "b.txt"], ab);
		const p = r.steps.find((s) => s.line === 2 && s.event.kind === "command");
		expect(p?.source).toEqual({ file: "a.txt", line: 2 });
		const read3 = r.steps.find((s) => s.event.kind === "read" && s.line === 3);
		expect(read3?.source).toEqual({ file: "b.txt", line: 1 });
	});
	it("no source for a file the run changed", async () => {
		const r = await recordArgs(["-i", "s/a/X/", "vstup.txt"], v("a\nb\n"));
		expect(r.steps.length).toBeGreaterThan(0);
		expect(r.steps.every((s) => s.source === null)).toBe(true);
	});
	it("blocks", async () => {
		const r = await recordArgs(["/b/{s/b/B/;p}", "vstup.txt"], v("a\nb\n"));
		expect(r.steps.some((s) => s.event.kind === "command" && s.event.command === "}")).toBe(true);
		const open = r.steps.find((s) => s.event.kind === "command" && s.event.command === "{" && s.line === 1);
		expect(r.cycles.flatMap((c) => c.steps).find((s) => s.n === open?.step)?.tags).toEqual(["skipped"]);
	});
	it("limit", async () => {
		const r = await recordArgs([":a;ba", "vstup.txt"], v("a\n"), 12);
		expect(r.limit).toBe(true);
		expect(r.steps.length).toBe(13);
		expect(r.cycles.length).toBe(1);
	});
	it("no input", async () => {
		expect((await recordArgs(["p"], {})).steps.length).toBe(0);
	});
	it("a large file takes time linear in its size", async () => {
		const text = Array.from({ length: 10_000 }, (_, i) => `request ${i} took ${i % 97} ms`).join("\n") + "\n";
		const before = [{ name: "vstup.txt", text }];
		const trace = parseTrace((await runSed(["-n", "/ms$/p", "vstup.txt"], before)).stream)!;
		const start = performance.now();
		const r = buildRecording(trace, before, before);
		expect(performance.now() - start).toBeLessThan(1000);
		expect(r.steps.length).toBe(30_000);
	});
	it("marks n and N that find no next line", async () => {
		const lesson = v("kočka leží na okně\npes spí na gauči\nkočka a pes\n");
		const commands = (r: Awaited<ReturnType<typeof recordArgs>>, c: string) =>
			r.steps.flatMap((s) => (s.event.kind === "command" && s.event.command === c ? [s.event] : []));
		const N = commands(await recordArgs(["N;s/\\n/ + /", "vstup.txt"], lesson), "N");
		expect(N.map((e) => e.noNextLine)).toEqual([undefined, "printed"]);
		const n = commands(await recordArgs(["n;d", "vstup.txt"], lesson), "n");
		expect(n.map((e) => e.noNextLine)).toEqual([undefined, "printed"]);
		const quiet = commands(await recordArgs(["-n", "N;p", "vstup.txt"], lesson), "N");
		expect(quiet.map((e) => e.noNextLine)).toEqual([undefined, "silent"]);
	});
	it("unicode", async () => {
		const r = await recordArgs(["s/./X/", "vstup.txt"], v("čau\n"));
		expect(r.steps[1].pattern).toBe("Xau");
	});
});
