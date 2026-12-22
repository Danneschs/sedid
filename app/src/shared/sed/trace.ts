type State = { f: string; line: number; p: string; h: string };

/** A step record and what sed printed during that step. */
export type TraceEvent =
	| ({ e: "read" } & State & { out: string })
	| ({ e: "cmd"; i: number; skip: boolean } & State & { out: string })
	| ({ e: "end" } & State & { out: string });

/** A parsed trace: the program sed compiled, its step events and whether the step limit stopped it. */
export type Trace = {
	/** Command text with trailing newlines removed, decoded to UTF-8 (sed's debug printer escapes non-ASCII regex bytes). */
	program: string[];
	/** The `c` of each code record. */
	letters: string[];
	events: TraceEvent[];
	/** A "limit" record was seen. */
	limit: boolean;
	/** A "shell" record was seen: an `e` command or `s///e` printed the placeholder $(command), not a real output. */
	shell: boolean;
};

/** sed's debug printer escapes each high regex byte as sign-extended octal (`\o37777777NNN`); turn the runs back into UTF-8 text. */
const decodeBytes = (s: string) =>
	s.replace(/\\\\|(?:\\o37777777[0-7]{3})+/g, (m) =>
		m === "\\\\"
			? m
			: new TextDecoder().decode(Uint8Array.from(m.match(/[0-7]{3}(?=\\|$)/g)!, (o) => parseInt(o, 8))),
	);

/** Splits sed's stdout (trace records mixed with sed's own output) into steps. null when there is no "run" record. */
export function parseTrace(stream: string): Trace | null {
	// shortcut: a \x1e byte in the user's own data splits wrongly, rare in practice; upgrade if the patch ever escapes it.
	const [pre, ...chunks] = stream.split("\x1e");
	const t: Trace = { program: [], letters: [], events: [], limit: false, shell: false };
	let ran = false;
	let pending = pre; // output waiting for the next step record
	chunks.forEach((chunk, k) => {
		const nl = chunk.indexOf("\n");
		if (nl < 0 && k === chunks.length - 1) return; // cut by the limit
		const r = JSON.parse(nl < 0 ? chunk : chunk.slice(0, nl));
		const rest = chunk.slice(nl + 1);
		const last = t.events[t.events.length - 1];
		if (r.e === "code") {
			const code = decodeBytes(rest.replace(/\n+$/, ""));
			// sed prints the replacement of s raw: a newline in it would break the command into rows
			t.program.push(r.c === "s" ? code.replaceAll("\n", "\\n") : code);
			t.letters.push(r.c);
		} else if (r.e === "run") {
			ran = true;
			pending += rest;
		} else if (r.e === "shell") {
			// written in the middle of a step: the output goes on around it
			t.shell = true;
			pending += rest;
		} else if (r.e === "limit") {
			t.limit = true;
			if (last) last.out += pending;
			pending = rest;
		} else {
			// appended a/r text is printed before the next read, so it belongs to the previous end
			if (r.e === "read" && last) last.out += pending;
			t.events.push({ ...r, out: r.e === "read" && last ? "" : pending });
			pending = rest;
		}
	});
	const last = t.events[t.events.length - 1];
	if (last) last.out += pending;
	return ran ? t : null;
}
