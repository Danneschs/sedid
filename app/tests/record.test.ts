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
	});
	it("refuses a pipe", async () => expect(await record("sed p | sort", v)).toEqual({ refusal: "operator" }));
	it("has no recording for a bad script", async () => {
		const r = await record("sed 's/a/b' vstup.txt", v);
		expect("sed" in r && r.recording).toBe(null);
	});
});
