/**
 * Index just past the bracket expression that starts at `i` (text[i] is "["), read as GNU sed 4.9 reads it: a "]"
 * right after "[" or "[^" is literal, and [:…:], [.….] and [=…=] end with their own pair. Inside it the delimiter
 * of an s command or an address does not end the regex. text.length when the bracket is not closed.
 */
export function bracketEnd(text: string, i: number): number {
	let j = i + 1;
	if (text[j] === "^") j++;
	if (text[j] === "]") j++;
	while (j < text.length && text[j] !== "]") {
		const kind = text[j + 1];
		if (text[j] === "[" && (kind === ":" || kind === "." || kind === "=")) {
			const close = text.indexOf(`${kind}]`, j + 2);
			j = close < 0 ? text.length : close + 2;
		} else j++;
	}
	return Math.min(j + 1, text.length);
}
