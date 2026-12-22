// The sentence of a described command, composed from the words in cs.describe / en.describe.
import type { Texts } from "../cs";
import { commandInfo } from "./commandInfo";
import type { CommandDetail, RegexDesc, RegexPart, ReplPart } from "./sed/describe";

/** Longest regex phrase that stays on one line with what s does with it; a longer one breaks before it. */
const SUBST_BREAK = 40;

/** Quoted as the reader sees it: a newline and a tab as \n and \t. */
const quote = (t: Texts, text: string) => t.describe.quote(text.replaceAll("\n", "\\n").replaceAll("\t", "\\t"));

/**
 * One sentence ending with a period for a described command (letter = its command letter): a lead clause for a regex
 * address, then what s or y does; an address alone leads into the command's own explanation. Lines break (\n) after
 * the address, and before what s does with the match when the regex phrase is long (SUBST_BREAK), so a long regex
 * stays readable and a short sentence stays one.
 */
export function describeText(t: Texts, detail: CommandDetail, letter: string): string {
	const w = t.describe;
	const address = detail.address;
	const lead = address && w.address(regex(t, address.regex) + (address.icase ? w.icase : ""), address.negated);
	let main = "";
	if (detail.s) {
		const { regex: re, replacement, global, nth, icase, print, multiline } = detail.s;
		// an anchored regex matches once per line (not with M): saying "first match only" would only confuse
		const anchored =
			!nth && !multiline && re !== null && (re[0]?.kind === "start" || re[re.length - 1]?.kind === "end");
		const count = anchored ? "" : nth ? (global ? w.nthOnward(nth) : w.nth(nth)) : global ? w.every : w.first;
		const what = regex(t, re);
		main =
			w.subst(what, change(t, replacement), what.length > SUBST_BREAK) +
			(icase ? w.icase : "") +
			count +
			(print ? w.print : "");
	} else if (detail.y) {
		const { from, to } = detail.y;
		const pairs = [...from].map((c, i) => `${c}→${[...to][i]}`).join(", ");
		main = w.translate(quote(t, from), quote(t, to), pairs);
	}
	const sentence = lead ? `${lead}:\n${main || (commandInfo(t, letter)?.[1] ?? "").replace(/\.$/, "")}` : main;
	return `${sentence.charAt(0).toUpperCase()}${sentence.slice(1)}.`;
}

/** What the replacement does: delete, replace with one text, or with a list of parts. */
function change(t: Texts, parts: ReplPart[]): string {
	const w = t.describe;
	if (parts.length === 0) return w.remove;
	if (parts.length === 1 && parts[0].kind === "text") return w.replaceText(quote(t, parts[0].text));
	const list = parts.map((p) =>
		p.kind === "match" ? w.match : p.kind === "group" ? w.groupRef(p.n) : quote(t, p.text),
	);
	return w.replaceParts(list.join(w.plus));
}

/** A regex as a noun phrase; groups are numbered in the order their parentheses open, as sed numbers them. */
function regex(t: Texts, re: RegexDesc): string {
	const w = t.describe;
	if (re === null) return w.lastRegex;
	if (re.length === 2 && re[0].kind === "start" && re[1].kind === "any") return w.firstChar;
	if (re.length === 2 && re[0].kind === "any" && re[1].kind === "end") return w.lastChar;
	let groups = 0;

	const sequence = (parts: RegexPart[]): string => {
		const start = parts[0]?.kind === "start";
		const end = parts.length > (start ? 1 : 0) && parts[parts.length - 1].kind === "end";
		const inner = parts.slice(start ? 1 : 0, end ? -1 : undefined);
		const phrase = inner.length ? inner.map(part).join(w.then) : w.empty;
		return phrase + (start && end ? w.wholeLine : start ? w.atStart : end ? w.atEnd : "");
	};

	const part = (p: RegexPart): string => {
		switch (p.kind) {
			case "text":
				return (p.text.length === 1 ? w.char : w.text)(quote(t, p.text));
			case "start":
				return w.start;
			case "end":
				return w.end;
			case "any":
				return w.any;
			case "newline":
				return w.newline;
			case "set": {
				const items = p.items.map((i) =>
					/^.-.$/s.test(i) ? `${i[0]}–${i[2]}` : i.length > 1 ? (w.classes[i] ?? quote(t, i)) : quote(t, i),
				);
				return w.set(items.join(", "), p.negated);
			}
			case "repeat":
				return w.repeat(part(p.part), p.min, p.max);
			case "group": {
				const n = ++groups;
				return w.group(n, sequence(p.parts));
			}
			case "or":
				// an option of several parts is bracketed, so "a*b|c" does not read as a* followed by (b or c)
				return p.options.map((o) => (o.length > 1 ? `(${sequence(o)})` : sequence(o))).join(w.or);
			case "backref":
				return w.backref(p.n);
			case "raw":
				return w.escapes[p.text] ?? quote(t, p.text);
		}
	};

	return sequence(re);
}
