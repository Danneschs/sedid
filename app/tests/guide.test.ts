import { describe, expect, it } from "vitest";
import { cs } from "../src/cs";
import { MAX_STEPS } from "../src/guide/frames";
import type { Example } from "../src/guide/types";
import { record } from "../src/shared/sed/record";

/** [lesson number from 1, example] for every example block. */
const examples = cs.guide.lessons.flatMap((l, i) =>
	l.blocks.flatMap((b): [number, Example][] => (typeof b === "object" && b.example ? [[i + 1, b.example]] : [])),
);

describe("lessons", () => {
	it("every lesson has an example", () =>
		expect(new Set(examples.map(([n]) => n)).size).toBe(cs.guide.lessons.length));
	it.each(examples)("lesson %i example runs", async (_, ex) => {
		const r = await record(ex.command, [{ name: "vstup.txt", text: ex.input }]);
		if (!("sed" in r) || !r.recording) throw new Error("no recording");
		expect(r.sed.status).toBe(0);
		expect(r.recording.limit).toBe(false);
		expect(r.recording.steps.length).toBeGreaterThan(0);
		expect(r.recording.steps.length).toBeLessThanOrEqual(MAX_STEPS); // one dot per frame must fit
	});
});

describe("reference", () => {
	it.each(Object.entries(cs.guide.reference.examples))("%s prints what it says", async (_, ex) => {
		const r = await record(ex!.command, [{ name: "vstup.txt", text: ex!.input }]);
		expect("sed" in r && r.recording?.output).toBe(ex!.output);
	});
});
