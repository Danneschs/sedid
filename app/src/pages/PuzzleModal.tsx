import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useLang, useTexts } from "../shared/lang";
import { routes, type DebuggerState } from "../routes";
import { TryButton } from "../shared/components/TryButton";
import { Button } from "../shared/components/ui/Button";
import { Checkbox } from "../shared/components/ui/Checkbox";
import { CopyButton } from "../shared/components/ui/CopyButton";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { LINK_LIMIT_MB, loadFiles, puzzleLink } from "../shared/session";
import { quoteWord } from "../shared/sed/shell";
import { BlocklyWorkspace } from "../puzzle/BlocklyWorkspace";
import { blocksFromScript, type WorkspaceState } from "../puzzle/fromScript";
import { checkScript, useScriptCheck } from "../puzzle/scriptCheck";
import { parseCommand, type ParsedCommand, type PuzzleOptions } from "../puzzle/sedCommand";
import { shellCommand } from "../puzzle/SedBlocks";
import s from "./PuzzleModal.module.css";

/** A command sent to the puzzle from another section (guide example, debugger run, puzzle link), or a puzzle link that could not be read. */
export type PuzzleIncoming = { command: string } | { brokenLink: true };

/** Why the command in the import row did not become blocks: parseCommand's refusal, sed's own message, or a broken link. */
type ImportError = Exclude<ParsedCommand, { script: string }> | { invalid: string } | { brokenLink: true };

/** A command turned into blocks and options (`dropped`: options left out), or why it could not be. */
type Converted = { load: WorkspaceState; options: PuzzleOptions; dropped?: string[] } | { error: ImportError };

/** Turns a sed command (or a bare script) into blocks, after sed has parsed the script (blocksFromScript needs that). */
async function toBlocks(text: string): Promise<Converted> {
	const parsed = parseCommand(text);
	if (!("script" in parsed)) return { error: parsed };
	const message = await checkScript(parsed.script, parsed.options).catch(() => null);
	if (message) return { error: { invalid: message } };
	return { load: blocksFromScript(parsed.script), options: parsed.options, dropped: parsed.dropped };
}

/** Options of a new puzzle: none. */
const NO_OPTIONS: PuzzleOptions = { quiet: false, extended: false };

/**
 * Skládačka section: a modal over the current page, opened from the navbar or with a command from another section
 * (`incoming`, turned into blocks). Blocks on a canvas build a sed command, which can be copied or tried in the
 * debugger on the debugger's saved tabs (its first tab is the input).
 */
export default function PuzzleModal({
	open,
	onClose,
	incoming,
}: {
	open: boolean;
	onClose: () => void;
	/** A new object opens the import row with its command and turns it into blocks. */
	incoming?: PuzzleIncoming | null;
}) {
	// Cleared on close: Sheet unmounts the workspace then, so the next opening starts with an empty canvas.
	const [script, setScript] = useState("");
	const [options, setOptions] = useState(NO_OPTIONS);
	/** Blocks that replace the canvas (the last command turned into blocks). */
	const [load, setLoad] = useState<WorkspaceState | null>(null);
	/** The import row: its text and why it failed; null while the row is closed. */
	const [importing, setImporting] = useState<{ text: string; error: ImportError | null } | null>(null);
	/** Options the last import left out (-s, -u, --debug); shown under the import button. */
	const [dropped, setDropped] = useState<string[]>([]);
	/** What the browser refused to copy last time; null after a copy that worked. */
	const [copyFailed, setCopyFailed] = useState<"command" | "link" | null>(null);
	/** Puzzle link of a command (async); compared with the current command, so a stale link is never copied. */
	const [shared, setShared] = useState<{ command: string; link: string | null } | null>(null);
	const navigate = useNavigate();
	const t = useTexts();
	const { lang } = useLang();
	const command = shellCommand(script, options);
	/** sed's message when it refuses the script; the debugger can still be tried, to look at it there. */
	const invalid = useScriptCheck(script, options);
	const link = shared?.command === command ? shared.link : null;
	/** The command passes LINK_LIMIT_MB, so it gets no link. */
	const linkTooLarge = !!script && shared?.command === command && shared.link === null;

	useEffect(() => {
		if (!script) return;
		// an older link that finishes later must not replace the newer one
		let live = true;
		// origin + path is wherever the app is served, as in ShareModal
		void puzzleLink(command, window.location.origin + window.location.pathname).then(
			(link) => live && setShared({ command, link }),
		);
		return () => {
			live = false;
		};
	}, [script, command]);

	/** Shows the result of `toBlocks(text)`: the blocks and options, or the import row with why it failed. */
	function show(text: string, result: Converted) {
		setDropped("error" in result ? [] : (result.dropped ?? []));
		if ("error" in result) return setImporting({ text, error: result.error });
		setOptions(result.options);
		setLoad(result.load);
		setImporting(null);
	}
	/** Number of the last import; closing the modal or a newer import makes a pending result stale. */
	const request = useRef(0);
	function importCommand(incoming: PuzzleIncoming) {
		const id = ++request.current;
		const text = "command" in incoming ? incoming.command : "";
		const result = "command" in incoming ? toBlocks(text) : Promise.resolve({ error: incoming });
		void result.then((result) => id === request.current && show(text, result));
	}

	useEffect(() => {
		if (incoming) importCommand(incoming);
		// only a new command imports; importCommand is a new function on every render
	}, [incoming]);

	function close() {
		request.current++;
		setScript("");
		setOptions(NO_OPTIONS);
		setLoad(null);
		setImporting(null);
		setDropped([]);
		setCopyFailed(null);
		onClose();
	}

	function tryIt() {
		// the tabs the debugger has open, or would open on the first visit; with none left it gets the start ones
		const saved = loadFiles();
		const files = saved?.length ? saved : t.startFiles;
		close();
		void navigate(routes.debugger, {
			state: { command: `${command} ${quoteWord(files[0].name)}`, files } satisfies DebuggerState,
		});
	}

	const error = importing?.error;
	return (
		<Sheet open={open} label={t.puzzle.title} size="large" onClose={close}>
			<SheetCard title={t.puzzle.title} closeLabel={t.puzzle.close} onClose={close}>
				{importing ? (
					<form
						className={s.import}
						onSubmit={(e) => {
							e.preventDefault();
							importCommand({ command: importing.text });
						}}>
						<input
							aria-label={t.puzzle.import.label}
							placeholder={t.puzzle.import.label}
							value={importing.text}
							spellCheck={false}
							autoFocus
							onChange={(e) => setImporting({ text: e.currentTarget.value, error: null })}
						/>
						<Button variant="soft" size="sm" type="submit" disabled={!importing.text.trim()}>
							{t.puzzle.import.submit}
						</Button>
						<Button variant="ghost" size="sm" onClick={() => setImporting(null)}>
							{t.puzzle.import.cancel}
						</Button>
						{error && (
							<p className={s.failed} role="alert">
								{"invalid" in error ? (
									<>
										{t.puzzle.invalid} <code lang="en">{error.invalid}</code>
									</>
								) : "brokenLink" in error ? (
									t.puzzle.import.brokenLink
								) : error.refusal === "option" ? (
									t.puzzle.import.option(error.option)
								) : error.refusal === "noScript" ? (
									t.puzzle.import.noScript
								) : (
									t.terminal.refusals[error.refusal]
								)}
							</p>
						)}
					</form>
				) : (
					<div className={s.import}>
						<Button
							data-tour="import"
							variant="ghost"
							size="sm"
							onClick={() => setImporting({ text: "", error: null })}>
							{t.puzzle.import.open}
						</Button>
						{dropped.length > 0 && <p className={s.note}>{t.puzzle.import.dropped(dropped.join(", "))}</p>}
					</div>
				)}
				<div className={s.canvas}>
					<BlocklyWorkspace
						lang={lang}
						onChange={setScript}
						resizeLabel={t.puzzle.resizePalette}
						load={load}
					/>
				</div>
				<section className={s.result} aria-label={t.puzzle.result} data-tour="result">
					<div className={s.head}>
						<h3>{t.puzzle.result}</h3>
						<Checkbox checked={options.quiet} onChange={(quiet) => setOptions({ ...options, quiet })}>
							<code>-n</code> {t.puzzle.options.quiet}
						</Checkbox>
						<Checkbox
							checked={options.extended}
							onChange={(extended) => setOptions({ ...options, extended })}>
							<code>-E</code> {t.puzzle.options.extended}
						</Checkbox>
						<CopyButton
							variant="soft"
							size="sm"
							text={command}
							copiedLabel={t.puzzle.copied}
							disabled={!script}
							onCopy={(ok) => setCopyFailed(ok ? null : "command")}>
							{t.puzzle.copy}
						</CopyButton>
						<CopyButton
							variant="soft"
							size="sm"
							text={link ?? ""}
							copiedLabel={t.puzzle.copied}
							disabled={!script || !link}
							onCopy={(ok) => setCopyFailed(ok ? null : "link")}>
							{t.puzzle.copyLink}
						</CopyButton>
						<TryButton disabled={!script} onClick={tryIt} />
					</div>
					<pre>
						<code>{command}</code>
					</pre>
					<p className={s.failed} aria-live="polite">
						{invalid && (
							<>
								{t.puzzle.invalid} <code lang="en">{invalid}</code>
							</>
						)}
					</p>
					{linkTooLarge && <p className={s.failed}>{t.puzzle.linkTooLarge(LINK_LIMIT_MB)}</p>}
					{copyFailed === "command" && <p className={s.failed}>{t.puzzle.copyFailed}</p>}
					{copyFailed === "link" && (
						<p className={s.failed}>
							{t.puzzle.copyLinkFailed} <code className={s.link}>{link}</code>
						</p>
					)}
				</section>
			</SheetCard>
		</Sheet>
	);
}
