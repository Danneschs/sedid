import { Sheet, SheetCard } from '../components/Sheet'
import { cs } from '../cs'

/** Skládačka section: a modal over the current page, opened from the navbar. Placeholder for now. */
export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} label={cs.nav.puzzle} size="small" onClose={onClose}>
      <SheetCard title={cs.nav.puzzle} closeLabel={cs.puzzle.close} onClose={onClose}>
        <p>{cs.placeholder}</p>
      </SheetCard>
    </Sheet>
  )
}
