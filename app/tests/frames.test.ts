import { expect, test } from "vitest";
import { diffText, frames } from "../src/guide/frames";
import { recordArgs } from "./recordArgs";

const lesson = "kočka leží na okně\npes spí na gauči\nkočka a pes\n";

test("diffText replaces a word", () => {
	expect(diffText("kočka leží na okně", "pes leží na okně")).toEqual([
		{ kind: "removed", text: "kočka" },
		{ kind: "added", text: "pes" },
		{ kind: "same", text: " leží na okně" },
	]);
});

test("diffText scattered changes", () => {
	expect(diffText("kočka leží na okně", "kOčkA leží nA Okně")).toEqual([
		{ kind: "same", text: "k" },
		{ kind: "removed", text: "o" },
		{ kind: "added", text: "O" },
		{ kind: "same", text: "čk" },
		{ kind: "removed", text: "a" },
		{ kind: "added", text: "A" },
		{ kind: "same", text: " leží n" },
		{ kind: "removed", text: "a" },
		{ kind: "added", text: "A" },
		{ kind: "same", text: " " },
		{ kind: "removed", text: "o" },
		{ kind: "added", text: "O" },
		{ kind: "same", text: "kně" },
	]);
});

test("diffText equal, empty sides", () => {
	expect(diffText("abc", "abc")).toEqual([{ kind: "same", text: "abc" }]);
	expect(diffText("", "ab")).toEqual([{ kind: "added", text: "ab" }]);
	expect(diffText("ab", "")).toEqual([{ kind: "removed", text: "ab" }]);
	expect(diffText("", "")).toEqual([]);
});

test("diffText keeps an emoji whole", () => {
	expect(diffText("😀a", "😀b")).toEqual([
		{ kind: "same", text: "😀" },
		{ kind: "removed", text: "a" },
		{ kind: "added", text: "b" },
	]);
});

test("diffText over the limit gives one pair", () => {
	expect(diffText("x".repeat(400), "y".repeat(300))).toEqual([
		{ kind: "removed", text: "x".repeat(400) },
		{ kind: "added", text: "y".repeat(300) },
	]);
});

test("frames of s/kočka/pes/", async () => {
	const data = frames(await recordArgs(["s/kočka/pes/", "vstup.txt"], { "vstup.txt": lesson }));
	expect(data.frames).toHaveLength(10);
	expect(data.frames[0]).toMatchObject({ step: null, output: "", added: "", from: null, pattern: [] });
	expect(data.cycles).toBe(3);
	expect(data.showHold).toBe(false);
	const s = data.frames.find((f) => f.step?.event.kind === "command" && f.step.cycle === 1)!;
	expect(s.pattern).toEqual(diffText("kočka leží na okně", "pes leží na okně"));
	const end = data.frames.find((f) => f.step?.event.kind === "endCycle" && f.step.cycle === 1)!;
	expect(end.added).toBe("pes leží na okně\n");
	expect(end.from).toBe("pattern");
});

test("i prints from the command", async () => {
	const data = frames(await recordArgs(["1i Zvířata:", "vstup.txt"], { "vstup.txt": lesson }));
	const i = data.frames.find((f) => f.step?.event.kind === "command" && f.step.event.command === "i")!;
	expect(i.added).toBe("Zvířata:\n");
	expect(i.from).toBe("command");
});

test("p prints from the pattern, -n end of cycle prints nothing", async () => {
	const data = frames(await recordArgs(["-n", "p", "vstup.txt"], { "vstup.txt": "a\n" }));
	const p = data.frames.find((f) => f.step?.event.kind === "command")!;
	expect(p.from).toBe("pattern");
	const end = data.frames.find((f) => f.step?.event.kind === "endCycle")!;
	expect(end.added).toBe("");
	expect(end.from).toBeNull();
});

test("showHold when the hold space changes", async () => {
	const data = frames(await recordArgs(["1!G;h;$!d", "vstup.txt"], { "vstup.txt": "A\nB\nC\n" }));
	expect(data.showHold).toBe(true);
});

test("a read frame shows the new line whole", async () => {
	const data = frames(await recordArgs(["s/kočka/pes/", "vstup.txt"], { "vstup.txt": lesson }));
	const reads = data.frames.filter((f) => f.step?.event.kind === "read");
	expect(reads[0].pattern).toEqual([{ kind: "same", text: "kočka leží na okně" }]);
	expect(reads[1].pattern).toEqual([{ kind: "same", text: "pes spí na gauči" }]);
});

test("n replaces the pattern space, no character diff", async () => {
	const data = frames(await recordArgs(["n;d", "vstup.txt"], { "vstup.txt": lesson }));
	const n = data.frames.find((f) => f.step?.event.kind === "command" && f.step.event.command === "n")!;
	expect(n.pattern).toEqual([{ kind: "same", text: "pes spí na gauči" }]);
});

test("x and g replace the pattern space, empty gives no segment", async () => {
	const x = frames(await recordArgs(["x", "vstup.txt"], { "vstup.txt": "a\nb\n" })).frames.filter(
		(f) => f.step?.event.kind === "command",
	);
	expect(x[0].pattern).toEqual([]);
	expect(x[1].pattern).toEqual([{ kind: "same", text: "a" }]);
	const g = frames(await recordArgs(["1h;2g", "vstup.txt"], { "vstup.txt": "a\nb\n" })).frames.find(
		(f) => f.step?.event.kind === "command" && f.step.event.command === "g" && !f.step.event.skipped,
	)!;
	expect(g.pattern).toEqual([{ kind: "same", text: "a" }]);
});
