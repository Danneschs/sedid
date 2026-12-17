import s from "./Tag.module.css";

/** Small label next to a value, e.g. "změněno" or a step's "pattern". signal = blue, neutral = grey. */
export function Tag({ tone = "neutral", children }: { tone?: "neutral" | "signal"; children: string }) {
	return <span className={`${s.tag} ${s[tone]}`}>{children}</span>;
}
