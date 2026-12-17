/** A piece of guide text: plain, `code` or **bold**. */
export type InlinePart = { kind: "text" | "code" | "bold"; text: string };

/** Splits guide text into plain, `code` and **bold** parts. Unclosed markers stay plain text; bold is not parsed inside code. */
export function parseInline(text: string): InlinePart[] {
	const parts: InlinePart[] = [];
	let last = 0;
	for (const m of text.matchAll(/`([^`]+)`|\*\*(.+?)\*\*/g)) {
		if (m.index > last) parts.push({ kind: "text", text: text.slice(last, m.index) });
		parts.push(m[1] !== undefined ? { kind: "code", text: m[1] } : { kind: "bold", text: m[2] });
		last = m.index + m[0].length;
	}
	if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
	return parts;
}
