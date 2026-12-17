import { useEffect, useState } from "react";
import { cs } from "../cs";
import { CopyButton } from "../shared/components/ui/CopyButton";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { LINK_LIMIT_MB, loadCommand, loadFiles, shareLink } from "../shared/session";
import s from "./ShareModal.module.css";

/**
 * Share modal, opened by the navbar link icon: a link that opens the debugger with the saved tabs and runs the last
 * command (both from localStorage, which DebuggerPage keeps current), and a button that copies it.
 */
export default function ShareModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	/** The browser refused the last copy. */
	const [copyFailed, setCopyFailed] = useState(false);
	/** "" until the link is compressed (async); null = the tabs do not fit in a link. */
	const [link, setLink] = useState<string | null>("");

	useEffect(() => {
		if (open)
			void shareLink({ files: loadFiles() ?? [], command: loadCommand() }, window.location.origin).then(setLink);
	}, [open]);

	function close() {
		setCopyFailed(false);
		setLink("");
		onClose();
	}

	return (
		<Sheet open={open} label={cs.nav.share} size="small" onClose={close}>
			<SheetCard title={cs.nav.share} closeLabel={cs.about.close} onClose={close}>
				{link === null ? (
					<p className={s.failed}>{cs.share.tooLarge(LINK_LIMIT_MB)}</p>
				) : (
					<>
						<p>{cs.share.text}</p>
						<div className={s.row}>
							<input
								className={s.link}
								readOnly
								aria-label={cs.share.link}
								value={link}
								onFocus={(e) => e.currentTarget.select()}
							/>
							<CopyButton
								variant="primary"
								text={link}
								copiedLabel={cs.share.copied}
								disabled={!link}
								onCopy={(ok) => setCopyFailed(!ok)}>
								{cs.share.copy}
							</CopyButton>
						</div>
						{copyFailed && <p className={s.failed}>{cs.share.copyFailed}</p>}
					</>
				)}
			</SheetCard>
		</Sheet>
	);
}
