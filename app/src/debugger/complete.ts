// Tab completion in the terminal's prompt, like in a shell. Pure, used by useDebugger.

/**
 * Completes the last word of the command line: the first word to "sed", the others to a file name. Several
 * matches complete to their common start; one match also adds a space. null = nothing to add (no match, the
 * word is already as long as the matches allow, or it is inside quotes).
 */
export function complete(line: string, fileNames: string[]): string | null {
	const word = line.match(/\S*$/)![0];
	if (/['"]/.test(word)) return null;
	const first = line.trim() === word;
	const matches = (first ? ["sed"] : fileNames).filter((name) => name.startsWith(word));
	if (matches.length === 0) return null;
	let common = matches[0];
	for (const name of matches) while (!name.startsWith(common)) common = common.slice(0, -1);
	if (matches.length === 1) return line + common.slice(word.length) + " ";
	return common.length > word.length ? line + common.slice(word.length) : null;
}
