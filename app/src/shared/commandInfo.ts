// Command texts by letter, for the step card and the Program panel.
import type { Texts } from "../cs";

/** Name and effect of a command letter (the palette commands, "}" and ":"); null for a letter with no text. */
export function commandInfo(t: Texts, letter: string): [name: string, explain: string] | null {
	return (
		(t.debugCommands as Partial<Record<string, [string, string]>>)[letter] ??
		(t.commands as Partial<Record<string, [string, string]>>)[letter] ??
		null
	);
}
