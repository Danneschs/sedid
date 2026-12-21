import { useEffect, useState } from "react";
import { useTexts } from "../shared/lang";
import { CopyButton } from "../shared/components/ui/CopyButton";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { LINK_LIMIT_MB, loadCommand, loadFiles, loadLog, shareLink } from "../shared/session";
import s from "./ShareModal.module.css";

/**
 * Share modal, opened by the navbar link icon: a link that opens the debugger with the saved tabs and terminal log and
 * runs the last command (all from localStorage, which DebuggerPage keeps current), and a button that copies it.
 */
export default function ShareModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	const t = useTexts();
	/** The browser refused the last copy. */
	const [copyFailed, setCopyFailed] = useState(false);
	/** "" until the link is compressed (async); null = the tabs do not fit in a link. */
	const [link, setLink] = useState<string | null>("");
	/** The terminal log did not fit, the link carries only the tabs and the command. */
	const [withoutLog, setWithoutLog] = useState(false);

	useEffect(() => {
		if (!open) return;
		// origin + path is wherever the app is served: HashRouter keeps the route in the hash
		const appUrl = window.location.origin + window.location.pathname;
		const state = { files: loadFiles() ?? [], command: loadCommand() };
		const log = loadLog();
		let closed = false;
		void (async () => {
			let link = log !== "tooLarge" && log.length ? await shareLink({ ...state, log }, appUrl) : null;
			// a long log should not keep the tabs from being shared
			const without = link === null && log.length > 0;
			if (link === null) link = await shareLink(state, appUrl);
			if (closed) return;
			setWithoutLog(without && link !== null);
			setLink(link);
		})();
		return () => {
			closed = true;
		};
	}, [open]);

	function close() {
		setCopyFailed(false);
		setWithoutLog(false);
		setLink("");
		onClose();
	}

	return (
		<Sheet open={open} label={t.nav.share} size="small" onClose={close}>
			<SheetCard title={t.nav.share} closeLabel={t.about.close} onClose={close}>
				{link === null ? (
					<p className={s.failed}>{t.share.tooLarge(LINK_LIMIT_MB)}</p>
				) : (
					<>
						<p>{t.share.text}</p>
						<div className={s.row}>
							<input
								className={s.link}
								readOnly
								aria-label={t.share.link}
								value={link}
								onFocus={(e) => e.currentTarget.select()}
							/>
							<CopyButton
								variant="primary"
								text={link}
								copiedLabel={t.share.copied}
								disabled={!link}
								onCopy={(ok) => setCopyFailed(!ok)}>
								{t.share.copy}
							</CopyButton>
						</div>
						{withoutLog && <p>{t.share.withoutLog}</p>}
						{copyFailed && <p className={s.failed}>{t.share.copyFailed}</p>}
					</>
				)}
			</SheetCard>
		</Sheet>
	);
}
