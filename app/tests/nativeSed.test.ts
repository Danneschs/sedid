import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Example } from "../src/guide/types";
import { texts } from "../src/shared/lang";
import { record } from "../src/shared/sed/record";
import { splitCommand } from "../src/shared/sed/shell";
import type { SedFile } from "../src/shared/sed/types";

// The app's sed (GNU sed 4.9 in WebAssembly, traced) compared with the GNU sed 4.9 installed on this computer:
// same output, exit status, error message and files. Skipped where that version is not installed.

const native = (() => {
	try {
		return execFileSync("sed", ["--version"], { encoding: "utf8" }).startsWith("sed (GNU sed) 4.9");
	} catch {
		return false;
	}
})();

const INPUT = "prvni pes\ndruha kočka\n\n  treti 123 abc\nctvrty a/b [x]\n";

/** Commands beyond the guide's examples: every command, address form and the usual traps. */
const COMMANDS = [
	"sed '1!G;h;$!d'",
	"sed -n '$='",
	"sed 's/\\(p\\)\\(e\\)/\\2\\1/g'",
	"sed -E 's/([a-z]+) ([a-z]+)/\\2 \\1/'",
	"sed 's/./\\U&/2g'",
	"sed 's/kočka/pes/I;y/abc/xyz/'",
	"sed -n '/^$/=;/[[:digit:]]\\+/p'",
	"sed '0,/pes/d'",
	"sed '1~2s/^/> /'",
	"sed '/pes/,+1d'",
	"sed '2,~4s/a/A/'",
	"sed '/pes/,/treti/!s/^/- /'",
	"sed '$!N;s/\\n/ | /'",
	"sed -n '$!N;P;D'",
	"sed ':a;s/^\\(.\\{0,20\\}\\)$/ \\1/;ta'",
	"sed 's/a/b/;T;s/$/ (zmena)/'",
	"sed 'x;1d;$!b;x'",
	"sed '2a\\  konec'",
	"sed '2i nad' ",
	"sed '2,4c X'",
	"sed '2,4{c X\n}'",
	"sed -n 'l 10'",
	"sed '3q5'",
	"sed '3Q'",
	"sed -n '//p;/pes/p;//='",
	"sed -s -n '$p'",
	"sed -z 's/\\n/,/g'",
	"sed -n 'w out.txt'",
	"sed -i 's/pes/had/'",
	"sed -n 's/pes/had/w out.txt'",
	"sed -n 'F;z;='",
	"sed 's/a/b'",
	"sed 'b nikam'",
	"sed -n 'p' nic.txt",
];

const cases = [
	...COMMANDS.map((command) => ({ command: `${command.trim()} in.txt`, file: "in.txt", input: INPUT })),
	...Object.values(texts).flatMap((t) =>
		[
			...t.guide.lessons.flatMap((l) =>
				l.blocks.flatMap((b): Example[] => (typeof b === "object" && b.example ? [b.example] : [])),
			),
			...Object.values(t.guide.reference.examples).map((ex) => ex!),
		].map((ex) => ({
			command: `${ex.command} ${t.guide.exampleFile}`,
			file: t.guide.exampleFile,
			input: ex.input,
		})),
	),
];

/** Runs the installed sed on `files` in an empty folder; returns what it printed and the files it left there. */
function runNative(args: string[], files: SedFile[]) {
	const dir = mkdtempSync(join(tmpdir(), "sedid-"));
	try {
		for (const f of files) writeFileSync(join(dir, f.name), f.text);
		const r = spawnSync("sed", args, {
			cwd: dir,
			encoding: "utf8",
			input: "",
			env: { ...process.env, LC_ALL: "C.UTF-8" },
		});
		const left = readdirSync(dir)
			.sort()
			.map((name) => ({ name, text: readFileSync(join(dir, name), "utf8") }));
		return { status: r.status, output: r.stdout, stderr: r.stderr, files: left };
	} finally {
		rmSync(dir, { recursive: true });
	}
}

describe.skipIf(!native)("sed-wasm against the installed GNU sed 4.9", () => {
	it.each(cases)("$command", async ({ command, file, input }) => {
		const files = [{ name: file, text: input }];
		const ours = await record(command, files);
		const split = splitCommand(command);
		if (!("sed" in ours) || "error" in split) throw new Error("refused by the shell");
		const theirs = runNative(split.args, files);
		expect({
			status: ours.sed.status,
			// no recording = sed stopped before running, so it printed nothing
			output: ours.recording?.output ?? "",
			stderr: ours.sed.stderr,
			files: ours.sed.files,
		}).toEqual(theirs);
	});
});
