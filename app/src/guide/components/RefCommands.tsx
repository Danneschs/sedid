import type { RefExample } from "../types";
import { Inline } from "./Inline";
import s from "./RefCommands.module.css";

/** Text with line ends shown as ⏎ (the last newline is dropped; a trailing empty line stays visible). */
const visible = (text: string) => text.replace(/\n$/, "").replaceAll("\n", "⏎");

/** Command reference grouped by palette group; each command gets its `id` as a link anchor. */
export function RefCommands({
	groups,
}: {
	groups: {
		name: string;
		commands: { id: string; syntax: string; name: string; explain: string; example?: RefExample }[];
	}[];
}) {
	return (
		<div className={s.groups}>
			{groups.map((g) => (
				<section className={s.group} key={g.name}>
					<h3>{g.name}</h3>
					{g.commands.map((c) => (
						<div className={s.row} id={c.id} key={c.id}>
							<code className={s.syntax}>{c.syntax}</code>
							<span>
								<b>{c.name}:</b> <Inline text={c.explain} />
							</span>
							{c.example && (
								<div className={s.example}>
									<code>{c.example.command}</code>
									<span>{visible(c.example.input)}</span>
									<i>→</i>
									<span className={s.out}>{visible(c.example.output)}</span>
								</div>
							)}
						</div>
					))}
				</section>
			))}
		</div>
	);
}
