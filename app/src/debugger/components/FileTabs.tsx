import { useRef, type CSSProperties, type UIEvent } from "react";
import { cs } from "../../cs";
import { Icon } from "../../shared/components/Icon";
import type { SedFile, SourceLine } from "../../shared/sed/types";
import { Panel } from "./Panel";
import s from "./FileTabs.module.css";

type FileTabsProps = {
	files: SedFile[];
	active: string;
	/** Line to highlight; shown only when highlight.file is the active file. */
	highlight: SourceLine | null;
	onSelect?: (name: string) => void;
	onChange?: (name: string, text: string) => void;
	onAdd?: () => void;
};

/** Lines as sed sees them: a final newline ends the last line, it does not start a new one. */
const lineCount = (text: string) => (text === "" ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0));

/**
 * Virtual files in tabs with an editor. The editor is a plain textarea over an underlay that draws
 * line numbers and the highlighted line; both use the same font and line height, so they stay aligned.
 */
export function FileTabs({ files, active, highlight, onSelect, onChange, onAdd }: FileTabsProps) {
	const file = files.find((f) => f.name === active) ?? files[0];
	const lines = lineCount(file.text);
	const now = highlight?.file === file.name ? highlight.line : null;
	const gutter = useRef<HTMLDivElement>(null);
	const under = useRef<HTMLDivElement>(null);

	// Scrolling moves the textarea's text; move the numbers and the highlight with it (no re-render)
	function sync(e: UIEvent<HTMLTextAreaElement>) {
		const y = `translateY(${-e.currentTarget.scrollTop}px)`;
		if (gutter.current) gutter.current.style.transform = y;
		if (under.current) under.current.style.transform = y;
	}

	return (
		<Panel className={s.files}>
			<div className={s.tabs} role="tablist" aria-label={cs.files.label}>
				{files.map((f) => (
					<button
						key={f.name}
						type="button"
						role="tab"
						aria-selected={f.name === file.name}
						className={`${s.tab} ${f.name === file.name ? s.on : ""}`}
						onClick={() => onSelect?.(f.name)}>
						{f.name}
					</button>
				))}
				<button type="button" className={s.add} title={cs.input.addFile} onClick={onAdd}>
					<Icon name="plus" size={14} />
					{cs.files.add}
				</button>
				<span className={s.meta}>{lines ? cs.files.lines(lines) : cs.files.empty}</span>
			</div>
			{/* key: another file starts with its own scroll position, so the underlay transforms reset too */}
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
						placeholder={cs.input.placeholder}
						value={file.text}
						onChange={(e) => onChange?.(file.name, e.target.value)}
						onScroll={sync}
					/>
				</div>
			</div>
		</Panel>
	);
}
