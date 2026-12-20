import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { IconButton } from "./IconButton";
import s from "./Sheet.module.css";

type SheetProps = {
	open: boolean;
	label: string;
	/** Esc, a click on the blurred background outside the window, or the browser closing the dialog. */
	onClose?: () => void;
	/** large = puzzle over almost the whole window, small = short content (About). */
	size?: "large" | "small";
	children: ReactNode;
};

/** Whether a pointer event lies outside the element's box, i.e. on the dialog's backdrop. */
function outside(e: MouseEvent<HTMLElement>) {
	const r = e.currentTarget.getBoundingClientRect();
	return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

/**
 * Modal window over a blurred background. Native <dialog>: Esc or a click on the background closes it. Opening and
 * closing are animated in CSS; while the closing animation runs, the last open content stays.
 */
export function Sheet({ open, label, onClose, size = "large", children }: SheetProps) {
	const ref = useRef<HTMLDialogElement>(null);
	/** The closing animation runs: the content must stay until it ends. */
	const [closing, setClosing] = useState(false);
	const [wasOpen, setWasOpen] = useState(open);
	if (open !== wasOpen) {
		setWasOpen(open);
		setClosing(!open);
	}
	// The parent may render nothing for a closed sheet; the closing window keeps what it showed open.
	const [content, setContent] = useState(children);
	if (open && content !== children) setContent(children);
	/** The press started on the background: a drag from inside that ends outside must not close the window. */
	const pressedOutside = useRef(false);

	// <dialog> opens imperatively; here it is only synced with the open prop.
	useEffect(() => {
		const dialog = ref.current;
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) {
			dialog.close();
			// the closing transitions start with close(); none run under reduced motion, so this ends at once then
			void Promise.allSettled(dialog.getAnimations().map((a) => a.finished)).then(() => setClosing(false));
		}
	}, [open]);

	return (
		<dialog
			ref={ref}
			className={`${s.sheet} ${s[size]}`}
			aria-label={label}
			onCancel={(e) => {
				// Esc: the state decides about closing, not the browser
				e.preventDefault();
				onClose?.();
			}}
			// The browser may close the dialog by itself (second Esc); the state must then learn about it.
			onClose={() => {
				if (open) onClose?.();
			}}
			// A press on the backdrop targets the dialog itself; a keyboard click on a button inside never does.
			onPointerDown={(e) => {
				pressedOutside.current = e.target === e.currentTarget && outside(e);
			}}
			onClick={(e) => {
				if (pressedOutside.current && e.target === e.currentTarget && outside(e)) onClose?.();
				pressedOutside.current = false;
			}}>
			{open ? children : closing && content}
		</dialog>
	);
}

type SheetCardProps = { title: string; closeLabel: string; onClose?: () => void; children: ReactNode };

/** Content of a small window: heading with a close button and text below it. */
export function SheetCard({ title, closeLabel, onClose, children }: SheetCardProps) {
	return (
		<div className={s.card}>
			<header className={s.cardHead}>
				<h2>{title}</h2>
				<IconButton icon="close" label={closeLabel} shortcut="Esc" onClick={onClose} />
			</header>
			<div className={s.cardBody}>{children}</div>
		</div>
	);
}
