/** Why a command line was refused; texts in cs.terminal.refusals. A list too, to check a share link's log. */
export const SHELL_ERRORS = [
	"empty",
	"unclosedQuote",
	"notSed",
	"operator",
	"variable",
	"expansion",
	"trailingBackslash",
] as const;
export type ShellError = (typeof SHELL_ERRORS)[number];

const OPERATORS = "|&;<>()`\n";
const DOUBLE_ESCAPES = '"\\$`';

/** Whether `$` followed by `next` would be expanded by a shell (name, brace, paren or special parameter). */
const expands = (next: string | undefined) => next !== undefined && /[A-Za-z_{(!?#$@*0-9-]/.test(next);

/**
 * sed's arguments (the words after "sed"), split like a POSIX shell would; or why the line was refused.
 * Only a subset of the shell is understood: anything a shell would interpret differently is refused, never guessed.
 */
export function splitCommand(line: string): { args: string[] } | { error: ShellError } {
	const words: string[] = [];
	let cur = "";
	let inWord = false;
	let quote: "'" | '"' | null = null;
	let comma = false; // plain `{` seen in this word, and a comma after it
	let brace = false;
	const end = () => {
		if (inWord) words.push(cur);
		cur = "";
		inWord = false;
		brace = comma = false;
	};

	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		const next = line[i + 1];
		if (quote === "'") {
			if (c === "'") quote = null;
			else cur += c;
		} else if (quote === '"') {
			if (c === '"') quote = null;
			else if (c === "`") return { error: "expansion" };
			else if (c === "$" && expands(next)) return { error: "variable" };
			else if (c === "\\" && next === "\n") i++;
			else if (c === "\\" && next !== undefined && DOUBLE_ESCAPES.includes(next)) cur += line[++i];
			else cur += c;
		} else if (c === " " || c === "\t") {
			end();
		} else if (OPERATORS.includes(c)) {
			return { error: "operator" };
		} else if (c === "#" && !inWord) {
			break;
		} else if (c === "\\") {
			if (next === undefined) return { error: "trailingBackslash" };
			i++;
			if (next !== "\n") {
				cur += next;
				inWord = true;
			}
		} else if (c === "'" || c === '"') {
			quote = c;
			inWord = true;
		} else if (c === "$") {
			if (expands(next)) return { error: "variable" };
			if (next === "'" || next === '"') return { error: "expansion" };
			cur += c;
			inWord = true;
		} else if (c === "~" && !inWord) {
			return { error: "expansion" };
		} else {
			if (c === "{") brace = true;
			else if (c === "," && brace) comma = true;
			else if (c === "}" && comma) return { error: "expansion" };
			cur += c;
			inWord = true;
		}
	}
	if (quote) return { error: "unclosedQuote" };
	end();
	if (words.length === 0) return { error: "empty" };
	if (words[0] !== "sed") return { error: "notSed" };
	return { args: words.slice(1) };
}

/** A word as a shell (and splitCommand) reads it back: unchanged when it has no special characters, else in '…'. */
export const quoteWord = (word: string) =>
	/^[\w./+,=:@%-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'`;
