import { useState } from "react";
import { useTexts } from "../../shared/lang";
import { PuzzleButton } from "../../shared/components/PuzzleButton";
import { commandInfo } from "../../shared/commandInfo";
import { describeText } from "../../shared/describeText";
import { NewlineText } from "../../shared/components/ui/NewlineText";
import { Panel } from "../../shared/components/ui/Panel";
import { Tag } from "../../shared/components/ui/Tag";
import type { Outcome, ProgramRow } from "../types";
import type { Texts } from "../../cs";
import s from "./Program.module.css";

type ProgramProps = {
	/** Commands as sed parsed and printed them; a/i/c texts may span lines. */
	program: ProgramRow[];
	/** Index of the current command, if the current step is a command. */
	current?: number;
	/** What each s did the last time it ran in the current cycle, by program index; shown under its row. */
	outcomes?: Record<number, Outcome>;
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
 * a breakpoint toggle and its name and effect as a tooltip. A command with a regex (s, y, a regex address) says under
 * its code what it does with its arguments, an s also what it did in the current cycle (highlighted on the current
 * row, grey on the others). A jump shows its target;
 * the target label lights up while the jump is hovered, focused or current. Breakpoints belong to commands, not to
 * script lines: 1!G;h;$!d is three.
 */
export function Program({
	program,
	current,
	outcomes = {},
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
			data-tour="program"
			title={t.program.title}
			collapsed={collapsed}
			onToggle={onToggle}
			meta={
				<>
					<span className={s.subtitle}>{t.program.subtitle}</span>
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
							{row.detail && (
								<p className={`${s.detail} ${row.nested ? s.nested : ""}`}>
									{describeText(t, row.detail, row.letter)}
								</p>
							)}
							{outcomes[i] && (
								<p className={`${s.detail} ${s.outcome} ${row.nested ? s.nested : ""}`}>
									<OutcomeText outcome={outcomes[i]} />
								</p>
							)}
						</li>
					);
				})}
			</ol>
		</Panel>
	);
}

/**
 * An s outcome: a grey tag, so it reads apart from the description (a blue one would vanish on the current row's
 * blue background), then for a replacement its old and new text (newlines as ↵), for a skip why.
 */
function OutcomeText({ outcome }: { outcome: Outcome }) {
	const t = useTexts();
	return (
		<>
			<Tag>{t.program.outcome.tags[outcome.kind]}</Tag>
			{outcome.kind === "replaced" && (
				<span>
					<NewlineText inline text={t.describe.quote(outcome.removed)} /> →{" "}
					<NewlineText inline text={t.describe.quote(outcome.added)} />
				</span>
			)}
			{outcome.kind === "skipped" && <span>{t.program.outcome.skippedWhy}</span>}
		</>
	);
}

/** Name of the label row at index i (rows from programRows point jumps at label rows only). */
const labelName = (program: ProgramRow[], i: number) => {
	const row = program[i];
	return row.kind === "label" ? row.name : "";
};

/** Tooltip of a command row: its name and general effect (what it does with its arguments is shown in the row). */
const rowTitle = (t: Texts, row: Extract<ProgramRow, { kind: "command" }>) => commandInfo(t, row.letter)?.join(": ");

/** Class of a section's colour; none before the first label. */
const sec = (section: number) => (section ? s[`sec${((section - 1) % 4) + 1}`] : "");
