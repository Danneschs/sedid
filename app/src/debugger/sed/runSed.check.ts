// Check of sed.wasm and its trace parsing: npm run check (Node runs TypeScript directly, no test library)
import { runSed, type SedStep } from "./runSed.ts";

/** Equality by content, otherwise an exception with a description. */
function deepEqual(actual: unknown, expected: unknown, note: string) {
	if (JSON.stringify(actual) !== JSON.stringify(expected))
		throw new Error(`${note}\n  čekáno:   ${JSON.stringify(expected)}\n  dostáno: ${JSON.stringify(actual)}`);
}

/** Step in a short form: kind (command index, "-" when skipped), pattern, hold, output. */
const brief = (s: SedStep) =>
	[s.kind === "command" ? `${s.command}${s.skipped ? "-" : ""}` : s.kind, s.pattern, s.hold, s.output].join("|");

// Reverse lines: state after every step, output only at the last end of cycle
{
	const run = await runSed("1!G;h;$!d", "A\nB\nC\n");
	deepEqual(run.program, ["1! G", "h", "$! d"], "tac: program");
	deepEqual(
		run.steps.map(brief),
		[
			"read|A||",
			"0-|A||",
			"1|A|A|",
			"2|A|A|",
			"endCycle|A|A|",
			"read|B|A|",
			"0|B\nA|A|",
			"1|B\nA|B\nA|",
			"2|B\nA|B\nA|",
			"endCycle|B\nA|B\nA|",
			"read|C|B\nA|",
			"0|C\nB\nA|B\nA|",
			"1|C\nB\nA|C\nB\nA|",
			"2-|C\nB\nA|C\nB\nA|",
			"endCycle|C\nB\nA|C\nB\nA|C\nB\nA\n",
		],
		"tac: steps",
	);
	deepEqual([run.exitCode, run.limited, run.stderr], [0, false, ""], "tac: exit");
}

// Block, p output attributed to p, a text spanning lines attributed to the end of its cycle
{
	const run = await runSed("/x/{s/x/X/;p};$a\\\nkonec\\\ndalsi", "ax\nb\n", ["-n"]);
	deepEqual(run.program, ["/x/ {", "  s/x/X/", "  p", "}", "$ a\\konec\ndalsi"], "block: program");
	deepEqual(
		run.steps.map(brief),
		[
			"read|ax||",
			"0|ax||",
			"1|aX||",
			"2|aX||aX\n",
			"3|aX||",
			"4-|aX||",
			"endCycle|aX||",
			"read|b||",
			"0-|b||",
			"3|b||",
			"4|b||",
			"endCycle|b||konec\ndalsi\n",
		],
		"block: steps",
	);
}

// Endless loop stops at the step limit
{
	const run = await runSed(":a;ba", "x\n", [], 50);
	deepEqual([run.limited, run.exitCode, run.steps.length], [true, 4, 51], "limit");
}

// Script error: message on stderr, no steps
{
	const run = await runSed("s/a/b", "x\n");
	deepEqual(
		[run.exitCode, run.stderr, run.steps.length],
		[1, "sed: -e expression #1, char 5: unterminated `s' command", 0],
		"error",
	);
}

// Last line without a newline stays without it
{
	const run = await runSed("p", "a");
	deepEqual(run.steps.map((s) => s.output).join(""), "a\na", "no trailing newline");
}

console.log("sed runSed.check: vše v pořádku");
