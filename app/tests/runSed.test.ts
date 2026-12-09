import { describe, expect, it } from "vitest";
import { runSed } from "../src/shared/sed/runSed";

const v = (text: string) => [{ name: "vstup.txt", text }];

describe("runSed", () => {
	it("runs sed with the trace", async () => {
		const r = await runSed(["1!G;h;$!d", "vstup.txt"], v("A\nB\nC\n"));
		expect(r.status).toBe(0);
		expect(r.stream).toContain('\x1e{"e":"run"}\n');
		expect(r.stream).toContain("C\nB\nA\n");
	});
	it("reports a script error", async () => {
		const r = await runSed(["s/a/b", "vstup.txt"], v("A\n"));
		expect(r.status).toBe(1);
		expect(r.stderr).toBe("sed: -e expression #1, char 5: unterminated `s' command\n");
		expect(r.stream).not.toContain('"e":"run"');
	});
	it("reports a missing input file", async () => {
		const r = await runSed(["p", "nic.txt"], v("A\n"));
		expect(r.status).toBe(2);
		expect(r.stderr).toBe("sed: can't read nic.txt: No such file or directory\n");
	});
	it("returns the exit code of q", async () => {
		const r = await runSed(["2q5", "vstup.txt"], v("a\nb\nc\n"));
		expect(r.status).toBe(5);
	});
	it("reads files back after -i", async () => {
		const r = await runSed(["-i", "s/a/X/", "vstup.txt"], v("a\nb\n"));
		expect(r.files).toContainEqual({ name: "vstup.txt", text: "X\nb\n" });
	});
	it("returns files written by w", async () => {
		const r = await runSed(["w out.txt", "vstup.txt"], v("a\nb\n"));
		expect(r.files).toContainEqual({ name: "out.txt", text: "a\nb\n" });
	});
	it("stops at the step limit", async () => {
		const r = await runSed([":a;ba", "vstup.txt"], v("a\n"), { limit: 12 });
		expect(r.status).toBe(4);
		expect(r.stream.endsWith('\x1e{"e":"limit"}\n')).toBe(true);
	});
	it("cuts a too large stdout", async () => {
		const r = await runSed(["p", "vstup.txt"], v("abcdefghij\n".repeat(50)), { cap: 100 });
		expect(r.tooLarge).toBe(true);
		// The cap's own write error is not sed's: real sed never prints it
		expect(r.stderr).toBe("");
	});
	it("code records carry the command letter", async () => {
		const r = await runSed(["1!G;h;$!d", "vstup.txt"], v("A\nB\nC\n"));
		expect(r.stream).toContain('\x1e{"e":"code","i":0,"c":"G"}\n1! G\n');
		expect(r.stream).toContain('\x1e{"e":"code","i":2,"c":"d"}\n$! d\n');
	});
	it("step records carry the input file", async () => {
		const r = await runSed(["1!G;h;$!d", "vstup.txt"], v("A\nB\nC\n"));
		expect(r.stream).toContain('\x1e{"e":"read","f":"vstup.txt","line":1,"p":"A","h":""}\n');
	});
	it("labels keep their names", async () => {
		const r = await runSed(["bend;p;:end", "vstup.txt"], v("a\n"));
		expect(r.stream).toContain('{"e":"code","i":0,"c":"b"}\nb end\n');
		expect(r.stream).toContain('{"e":"code","i":2,"c":":"}\n:end\n');
	});
});
