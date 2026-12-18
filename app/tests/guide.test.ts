import { describe, expect, it } from "vitest";
import { MAX_STEPS } from "../src/guide/frames";
import type { Example } from "../src/guide/types";
import { texts } from "../src/shared/lang";
import { record } from "../src/shared/sed/record";

describe.each(Object.entries(texts))("%s", (_, t) => {
	const file = t.guide.exampleFile;
	/** [lesson number from 1, example] for every example block. */
	const examples = t.guide.lessons.flatMap((l, i) =>
		l.blocks.flatMap((b): [number, Example][] => (typeof b === "object" && b.example ? [[i + 1, b.example]] : [])),
	);

	describe("lessons", () => {
		it("every lesson has an example", () =>
			expect(new Set(examples.map(([n]) => n)).size).toBe(t.guide.lessons.length));
		it.each(examples)("lesson %i example runs", async (_, ex) => {
			const r = await record(ex.command, [{ name: file, text: ex.input }]);
			if (!("sed" in r) || !r.recording) throw new Error("no recording");
			expect(r.sed.status).toBe(0);
			expect(r.recording.limit).toBe(false);
			expect(r.recording.steps.length).toBeGreaterThan(0);
			expect(r.recording.steps.length).toBeLessThanOrEqual(MAX_STEPS); // one dot per frame must fit
		});
	});

	describe("reference", () => {
		it.each(Object.entries(t.guide.reference.examples))("%s prints what it says", async (_, ex) => {
			const r = await record(ex!.command, [{ name: file, text: ex!.input }]);
			expect("sed" in r && r.recording?.output).toBe(ex!.output);
		});
	});
});

describe("languages", () => {
	it("have the same number of lessons with the same examples per lesson", () => {
		const shape = (t: (typeof texts)["cs"]) =>
			t.guide.lessons.map((l) => l.blocks.map((b) => (typeof b === "string" ? "p" : Object.keys(b)[0])).join());
		expect(shape(texts.en)).toEqual(shape(texts.cs));
		expect(Object.keys(texts.en.guide.reference.examples)).toEqual(Object.keys(texts.cs.guide.reference.examples));
	});
});
