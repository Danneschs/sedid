import { describe, expect, it } from "vitest";
import { cs } from "../src/cs";
import { en } from "../src/en";
import { blocksFromScript } from "../src/puzzle/fromScript";
import { parseCommand } from "../src/puzzle/sedCommand";
import { record } from "../src/shared/sed/record";
import { place } from "../src/tour/place";
import { linkedTour, stopsOf, TOUR_SCOPES, TOUR_STEP, type TourPart } from "../src/tour/stops";

describe("stopsOf", () => {
	it("goes through every part in the tour of the whole app, each stop once", () => {
		const all = stopsOf("all").map((s) => s.id);
		expect(new Set(all).size).toBe(all.length);
		expect(all.toSorted()).toEqual(Object.keys(cs.tour.stops).toSorted());
		for (const part of TOUR_SCOPES.filter((s) => s !== "all") as TourPart[])
			expect(all.join()).toContain(
				stopsOf(part)
					.map((s) => s.id)
					.join(),
			);
	});

	it("opens every part of the whole tour with its intro and marks all its stops with it", () => {
		const all = stopsOf("all");
		for (const part of ["debugger", "puzzle", "guide"] as const) {
			const own = all.filter((s) => s.part === part);
			expect(own.map((s) => s.id)).toEqual([`${part}Intro`, ...stopsOf(part).map((s) => s.id)]);
			expect(own[0].target).toBeNull();
			expect(all.indexOf(own[own.length - 1]) - all.indexOf(own[0])).toBe(own.length - 1);
		}
		expect(all.filter((s) => !s.part).map((s) => s.id)).toEqual(["sections", "tools"]);
	});

	it("has no intro and no marks in the tour of one part", () => {
		for (const part of ["debugger", "puzzle", "guide"] as const)
			expect(stopsOf(part).filter((s) => s.part || !s.target)).toEqual([]);
	});
});

describe("linkedTour", () => {
	it.each([
		["?tour", "all"],
		["?tour=all", "all"],
		["?tour=debugger", "debugger"],
		["?tour=puzzle", "puzzle"],
		["?tour=guide", "guide"],
		["?tour=other", "all"],
		["", null],
		["?s=abc", null],
		["?p=tour", null],
	])("%s → %s", (search, scope) => expect(linkedTour(search)).toBe(scope));
});

describe.each([
	["cs", cs],
	["en", en],
])("the example of the tour (%s)", (_, t) => {
	it("replaces a text at TOUR_STEP, with a text in both spaces", async () => {
		const result = await record(t.tour.command, t.startFiles);
		const step = "recording" in result ? result.recording?.steps[TOUR_STEP - 1] : undefined;
		expect(step?.event).toMatchObject({ kind: "command", command: "s", skipped: false });
		expect(step?.patternChanged).toBe(true);
		expect(step?.hold).not.toBe("");
	});

	it("ends with a substitution sed really makes", async () => {
		const { before, command, after } = t.tour.finale;
		const result = await record(`sed '${command}' a`, [{ name: "a", text: before }]);
		expect("recording" in result && result.recording?.output).toBe(after);
	});

	it("becomes blocks without custom code", () => {
		const parsed = parseCommand(t.tour.command);
		const blocks = JSON.stringify("script" in parsed && blocksFromScript(parsed.script));
		expect(blocks).toContain('"pattern"');
		expect(blocks).not.toContain("raw");
	});
});

describe("place", () => {
	const view = { width: 1000, height: 800 };
	const bubble = { width: 300, height: 200 };
	const at = (left: number, top: number, width: number, height: number) =>
		place({ left, top, width, height }, bubble, view);

	it("puts the bubble on the first side it fits: right, left, below, above", () => {
		expect(at(100, 100, 200, 300)).toEqual({ left: 316, top: 100 });
		expect(at(600, 100, 390, 300)).toEqual({ left: 284, top: 100 });
		expect(at(0, 0, 1000, 60)).toEqual({ left: 12, top: 76 });
		expect(at(0, 600, 1000, 200)).toEqual({ left: 12, top: 384 });
	});

	it("puts it over an element that fills the window, and in the middle without one", () => {
		expect(at(0, 0, 1000, 800)).toEqual({ left: 684, top: 584 });
		expect(place(null, bubble, view)).toEqual({ left: 350, top: 300 });
	});

	it("never leaves the window", () => {
		expect(at(100, 750, 200, 50)).toEqual({ left: 316, top: 588 });
		expect(
			place(
				{ left: 0, top: 0, width: 320, height: 60 },
				{ width: 296, height: 200 },
				{ width: 320, height: 600 },
			),
		).toEqual({
			left: 12,
			top: 76,
		});
	});
});
