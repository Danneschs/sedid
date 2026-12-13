import type { CSSProperties } from "react";
import { Inline } from "./Inline";
import s from "./RefTable.module.css";

/** Reference table: every cell but the last is syntax (code), the last is the explanation. `head` labels the columns. */
export function RefTable({ rows, head }: { rows: string[][]; head?: string[] }) {
	const cols = (rows[0] ?? head ?? []).length - 1;
	const grid = { "--code-cols": cols } as CSSProperties;
	return (
		<div className={s.table} style={grid}>
			{head && (
				<div className={`${s.row} ${s.head}`}>
					{head.map((h, i) => (
						<span key={i}>{h}</span>
					))}
				</div>
			)}
			{rows.map((row, r) => (
				<div className={s.row} key={r}>
					{row.map((cell, i) =>
						i < row.length - 1 ? (
							<code key={i} className={s.syntax}>
								{cell}
							</code>
						) : (
							<span key={i}>
								<Inline text={cell} />
							</span>
						),
					)}
				</div>
			))}
		</div>
	);
}
