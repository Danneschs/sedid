import { useState } from "react";
import { useTexts } from "../../shared/lang";
import { PuzzleButton } from "../../shared/components/PuzzleButton";
import { commandInfo } from "../../shared/commandInfo";
import { describeText } from "../../shared/describeText";
import { Panel } from "../../shared/components/ui/Panel";
import type { ProgramRow } from "../types";
import type { Texts } from "../../cs";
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
	/** Only the header shows (see Panel). */
	collapsed?: boolean;
	onToggle?: () => void;
};

/**
 * The program as sed parsed it: labels as headings with their commands indented under them, one command per row with
 * a breakpoint toggle and its explanation as a tooltip. A jump shows its target; the target label lights up while the
 * jump is hovered, focused or current. Breakpoints belong to commands, not to script lines: 1!G;h;$!d is three.
 */
export function Program({
	program,
	current,
	breakpoints,
	onToggleBreakpoint,
	onPuzzle,
	collapsed,
	onToggle,
}: ProgramProps) {
	const t = useTexts();
	const [hovered, setHovered] = useState<number | null>(null);
	const jumpOf = (i: number | null | undefined) => {
		const row = i == null ? undefined : program[i];
		return row?.kind === "command" ? row.jump : undefined;
	};
	const targets = [jumpOf(hovered), jumpOf(current)];

	return (
		<Panel
			title={t.program.title}
			collapsed={collapsed}
			onToggle={onToggle}
			meta={
				<>
					{t.program.subtitle}
					{onPuzzle && <PuzzleButton onClick={onPuzzle} />}
				</>
			}>
			<ol className={s.list}>
				{program.map((row, i) => {
					const now = i === current ? s.now : "";
					if (row.kind === "label")
						return (
							<li
								key={i}
								className={`${s.row} ${s.label} ${sec(row.section)} ${now} ${targets.includes(i) ? s.target : ""}`}
								aria-current={i === current ? "step" : undefined}
								title={commandInfo(t, ":")?.join(": ")}>
								<span />
								<pre className={s.code}>{row.name}:</pre>
							</li>
						);
					const on = breakpoints.includes(i);
					const label = t.program.breakpoint(row.code);
					const target =
						row.jump === undefined
							? null
							: row.jump === "end"
								? t.program.toEnd
								: labelName(program, row.jump);
					const hover =
						row.jump === undefined
							? {}
							: {
									onMouseEnter: () => setHovered(i),
									onMouseLeave: () => setHovered(null),
									onFocus: () => setHovered(i),
									onBlur: () => setHovered(null),
								};
					return (
						<li
							key={i}
							className={`${s.row} ${sec(row.section)} ${now}`}
							aria-current={i === current ? "step" : undefined}
							title={rowTitle(t, row)}
							{...hover}>
							<button
								type="button"
								className={`${s.bp} ${on ? s.on : ""}`}
								aria-pressed={on}
								aria-label={label}
								title={`${label} (${t.program.breakpointKey})`}
								onClick={() => onToggleBreakpoint?.(i)}
							/>
							<pre className={`${s.code} ${row.nested ? s.nested : ""}`}>{row.code}</pre>
							{target !== null && (
								<span
									className={`${s.jump} ${typeof row.jump === "number" ? sec(program[row.jump].section) : ""}`}
									aria-label={t.program.jump(target)}>
									↩ {target}
								</span>
							)}
						</li>
					);
				})}
			</ol>
		</Panel>
	);
}

/** Name of the label row at index i (rows from programRows point jumps at label rows only). */
const labelName = (program: ProgramRow[], i: number) => {
	const row = program[i];
	return row.kind === "label" ? row.name : "";
};

/** Tooltip of a command row: its name, then what it does with its own arguments, or its general effect. */
const rowTitle = (t: Texts, row: Extract<ProgramRow, { kind: "command" }>) => {
	const info = commandInfo(t, row.letter);
	if (!info) return row.detail && describeText(t, row.detail, row.letter);
	return `${info[0]}: ${row.detail ? describeText(t, row.detail, row.letter) : info[1]}`;
};

/** Class of a section's colour; none before the first label. */
const sec = (section: number) => (section ? s[`sec${((section - 1) % 4) + 1}`] : "");
