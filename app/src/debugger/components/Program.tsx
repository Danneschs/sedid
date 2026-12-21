import { useTexts } from "../../shared/lang";
import { PuzzleButton } from "../../shared/components/PuzzleButton";
import { Panel } from "../../shared/components/ui/Panel";
import type { ProgramRow } from "../types";
import s from "./Program.module.css";

type ProgramProps = {
	/** Commands as sed parsed and printed them; a/i/c texts may span lines. */
	program: ProgramRow[];
	/** Index of the current command, if the current step is a command. */
	current?: number;
	/** Indexes with a breakpoint. */
	breakpoints: number[];
	onToggleBreakpoint?: (index: number) => void;
	/** Opens the command of the run in the puzzle as blocks; no button without it. */
	onPuzzle?: () => void;
};

/**
 * The program as sed parsed it, one command per row: the current one highlighted, a breakpoint toggle on each.
 * Breakpoints belong to commands, not to lines of the script: one line like 1!G;h;$!d is three commands.
 */
export function Program({ program, current, breakpoints, onToggleBreakpoint, onPuzzle }: ProgramProps) {
	const t = useTexts();
	return (
		<Panel
			title={t.program.title}
			meta={
				<>
					{t.program.subtitle}
					{onPuzzle && <PuzzleButton onClick={onPuzzle} />}
				</>
			}>
			<ol className={s.list}>
				{program.map((row, i) => {
					const on = breakpoints.includes(i);
					const label = t.program.breakpoint(i + 1);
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
								title={`${label} (${t.program.breakpointKey})`}
								onClick={() => onToggleBreakpoint?.(i)}
							/>
							<pre className={s.code}>{row.code}</pre>
						</li>
					);
				})}
			</ol>
		</Panel>
	);
}
