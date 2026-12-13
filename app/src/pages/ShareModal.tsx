import { cs } from "../cs";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";

/** Share modal, opened by the navbar link icon: will share the app state by link. Placeholder for now. */
export default function ShareModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	return (
		<Sheet open={open} label={cs.nav.share} size="small" onClose={onClose}>
			<SheetCard title={cs.nav.share} closeLabel={cs.about.close} onClose={onClose}>
				<p>{cs.placeholder}</p>
			</SheetCard>
		</Sheet>
	);
}
