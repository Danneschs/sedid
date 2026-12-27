import { useId, useRef, useState, type CSSProperties, type UIEvent } from "react";
import { useTexts } from "../../shared/lang";
import { Button } from "../../shared/components/ui/Button";
import { IconButton } from "../../shared/components/ui/IconButton";
import type { SedFile, SourceLine } from "../../shared/sed/types";
import type { FileNameError } from "../types";
import { Panel } from "../../shared/components/ui/Panel";
import s from "./FileTabs.module.css";

type FileTabsProps = {
	files: SedFile[];
	active: string;
	/** Line to highlight; shown only when highlight.file is the active file. */
	highlight: SourceLine | null;
	onSelect?: (name: string) => void;
	onChange?: (name: string, text: string) => void;
	onAdd?: () => void;
	onRemove?: (name: string) => void;
	/** Renames a file; a returned error code is shown under the tab and the field stays open. */
	onRename?: (name: string, next: string) => FileNameError | null;
	/** Files picked on the computer ("Open"). */
	onOpen?: (files: File[]) => void;
	/** Only the header shows (see Panel). */
	collapsed?: boolean;
	onToggle?: () => void;
};

/** Lines as sed sees them: a final newline ends the last line, it does not start a new one. */
const lineCount = (text: string) => (text === "" ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0));

/**
 * Virtual files in tabs with an editor; "Open" picks files on the computer for onOpen. A double click or Enter on a tab opens a field for its new name (Enter
 * confirms, Esc or leaving the field cancels); × removes the file. The editor is a plain textarea over an underlay
 * that draws line numbers and the highlighted line; both use the same font and line height, so they stay aligned.
 */
export function FileTabs({
	files,
	active,
	highlight,
	onSelect,
	onChange,
	onAdd,
	onRemove,
	onRename,
	onOpen,
	collapsed,
	onToggle,
}: FileTabsProps) {
	const t = useTexts();
	const file = files.find((f) => f.name === active) ?? files.at(0);
	const lines = file ? lineCount(file.text) : 0;
	const now = file && highlight?.file === file.name ? highlight.line : null;
	const gutter = useRef<HTMLDivElement>(null);
	const under = useRef<HTMLDivElement>(null);
	/** Tab being renamed, with the typed name and the last refusal. */
	const [editing, setEditing] = useState<{ name: string; next: string; error: FileNameError | null } | null>(null);
	// Closing the field unmounts it; focus goes back to the tab (under its new name) instead of the page
	const refocus = useRef<string | null>(null);
	const errorId = useId();
	const picker = useRef<HTMLInputElement>(null);

	function close(name: string) {
		refocus.current = name;
		setEditing(null);
	}

	function confirm() {
		if (!editing) return;
		const error = onRename?.(editing.name, editing.next) ?? null;
		if (error) setEditing({ ...editing, error });
		else close(editing.next);
	}

	// Scrolling moves the textarea's text; move the numbers and the highlight with it (no re-render)
	function sync(e: UIEvent<HTMLTextAreaElement>) {
		const y = `translateY(${-e.currentTarget.scrollTop}px)`;
		if (gutter.current) gutter.current.style.transform = y;
		if (under.current) under.current.style.transform = y;
	}

	return (
		<Panel data-tour="files" className={s.files} title={t.files.title} collapsed={collapsed} onToggle={onToggle}>
			<div className={s.tabs} role="tablist" aria-label={t.files.label}>
				{files.map((f) => (
					<span key={f.name} className={`${s.tab} ${f.name === file?.name ? s.on : ""}`}>
						{editing?.name === f.name ? (
							<>
								<input
									className={s.rename}
									aria-label={t.files.rename}
									aria-invalid={editing.error !== null}
									aria-describedby={editing.error ? errorId : undefined}
									size={Math.max(editing.next.length, 6)}
									spellCheck={false}
									autoFocus
									value={editing.next}
									onChange={(e) => setEditing({ ...editing, next: e.target.value, error: null })}
									onKeyDown={(e) => {
										if (e.key === "Enter") confirm();
										else if (e.key === "Escape") close(f.name);
										else return;
										e.preventDefault();
									}}
									onBlur={() => setEditing(null)}
								/>
								{editing.error && (
									<span id={errorId} className={s.error} role="alert">
										{t.files.errors[editing.error]}
									</span>
								)}
							</>
						) : (
							<button
								ref={(el) => {
									if (el && refocus.current === f.name) {
										refocus.current = null;
										el.focus();
									}
								}}
								type="button"
								role="tab"
								aria-selected={f.name === file?.name}
								className={s.name}
								onClick={() => onSelect?.(f.name)}
								onDoubleClick={() => setEditing({ name: f.name, next: f.name, error: null })}
								onKeyDown={(e) => {
									// Plain Enter only: Ctrl+Enter must reach the window shortcut that runs sed
									if (e.key !== "Enter" || e.ctrlKey || e.metaKey || e.altKey) return;
									// Enter would click the tab; here it opens the rename field
									e.preventDefault();
									setEditing({ name: f.name, next: f.name, error: null });
								}}>
								{f.name}
							</button>
						)}
						<IconButton
							icon="close"
							size="sm"
							label={`${t.input.removeFile} ${f.name}`}
							title={t.input.removeFile}
							className={s.remove}
							onClick={() => onRemove?.(f.name)}
						/>
					</span>
				))}
				<Button size="sm" icon="plus" title={t.input.addFile} onClick={onAdd}>
					{t.files.add}
				</Button>
				<Button size="sm" icon="open" title={t.input.openFile} onClick={() => picker.current?.click()}>
					{t.files.open}
				</Button>
				<input
					ref={picker}
					type="file"
					multiple
					hidden
					onChange={(e) => {
						onOpen?.([...(e.target.files ?? [])]);
						// cleared, so picking the same file again fires a change too
						e.target.value = "";
					}}
				/>
				{file && <span className={s.meta}>{lines ? t.files.lines(lines) : t.files.empty}</span>}
			</div>
			{file ? (
				/* key: another file starts with its own scroll position, so the underlay transforms reset too */
				<div key={file.name} className={s.editor} role="tabpanel" aria-label={file.name}>
					<div ref={gutter} className={s.gutter} aria-hidden="true">
						{Array.from({ length: lines }, (_, i) => (
							<div key={i} className={i + 1 === now ? s.nowNo : undefined}>
								{i + 1}
							</div>
						))}
					</div>
					<div className={s.area}>
						<div ref={under} className={s.under} aria-hidden="true">
							{now !== null && <div className={s.band} style={{ "--line": now - 1 } as CSSProperties} />}
						</div>
						<textarea
							className={s.text}
							aria-label={file.name}
							wrap="off"
							spellCheck={false}
							placeholder={t.input.placeholder}
							value={file.text}
							onChange={(e) => onChange?.(file.name, e.target.value)}
							onScroll={sync}
						/>
					</div>
				</div>
			) : (
				<p className={s.none}>{t.input.noFiles}</p>
			)}
		</Panel>
	);
}
