import { useEffect, useState } from "react";
import { cs } from "../cs";
import { Button } from "../shared/components/ui/Button";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { LINK_LIMIT_MB, loadCommand, loadFiles, shareLink } from "../shared/session";
import s from "./ShareModal.module.css";

/**
 * Share modal, opened by the navbar link icon: a link that opens the debugger with the saved tabs and runs the last
 * command (both from localStorage, which DebuggerPage keeps current), and a button that copies it.
 */
export default function ShareModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	/** null = not copied yet, false = the browser refused the clipboard. */
	const [copied, setCopied] = useState<boolean | null>(null);
	/** "" until the link is compressed (async); null = the tabs do not fit in a link. */
	const [link, setLink] = useState<string | null>("");

	useEffect(() => {
		if (open)
			void shareLink({ files: loadFiles() ?? [], command: loadCommand() }, window.location.origin).then(setLink);
	}, [open]);

	function close() {
		setCopied(null);
		setLink("");
		onClose();
	}

	async function copy() {
		if (!link) return;
		try {
			await navigator.clipboard.writeText(link);
			setCopied(true);
		} catch {
			// no clipboard outside a secure context, or permission denied
			setCopied(false);
		}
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
							<Button variant="primary" disabled={!link} onClick={copy}>
								{copied ? cs.share.copied : cs.share.copy}
							</Button>
						</div>
						{copied === false && <p className={s.failed}>{cs.share.copyFailed}</p>}
					</>
				)}
			</SheetCard>
		</Sheet>
	);
}
