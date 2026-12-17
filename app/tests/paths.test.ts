import { expect, test } from "vitest";
import { parseGuidePath } from "../src/guide/paths";

test("lessons", () => {
	expect(parseGuidePath("lekce/1", 8)).toEqual({ lesson: 1 });
	expect(parseGuidePath("lekce/8", 8)).toEqual({ lesson: 8 });
});

test("reference topics", () => {
	expect(parseGuidePath("prirucka/prikazy", 8)).toEqual({ topic: "prikazy" });
	expect(parseGuidePath("prirucka/s", 8)).toEqual({ topic: "s" });
});

test.each(["", "lekce/0", "lekce/9", "lekce/x", "lekce/1/2", "prirucka/nic", "nic"])("%j is unknown", (rest) => {
	expect(parseGuidePath(rest, 8)).toBeNull();
});
