import { cs } from "../../cs";
import { Panel } from "../../shared/components/ui/Panel";
import s from "./Program.module.css";

type ProgramProps = {
	/** Commands as sed parsed and printed them; a/i/c texts may span lines. */
	program: string[];
	/** Index of the current command, if the current step is a command. */
	current?: number;
	/** Indexes with a breakpoint. */
	breakpoints: number[];
	onToggleBreakpoint?: (index: number) => void;
};

/**
 * The program as sed parsed it, one command per row: the current one highlighted, a breakpoint toggle on each.
 * Breakpoints belong to commands, not to lines of the script: one line like 1!G;h;$!d is three commands.
 */
export function Program({ program, current, breakpoints, onToggleBreakpoint }: ProgramProps) {
	return (
		<Panel title={cs.program.title} meta={cs.program.subtitle}>
			<ol className={s.list}>
				{program.map((code, i) => {
					const on = breakpoints.includes(i);
					const label = cs.program.breakpoint(i + 1);
					return (
						<li
							key={i}
							className={`${s.row} ${i === current ? s.now : ""}`}
							aria-current={i === current ? "step" : undefined}>
							<span className={s.no}>{i + 1}</span>
							<button
								type="button"
								className={`${s.bp} ${on ? s.on : ""}`}
								aria-pressed={on}
								aria-label={label}
								title={`${label} (${cs.program.breakpointKey})`}
								onClick={() => onToggleBreakpoint?.(i)}
							/>
							<pre className={s.code}>{code}</pre>
						</li>
					);
				})}
			</ol>
		</Panel>
	);
}
