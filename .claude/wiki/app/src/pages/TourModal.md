# src/pages/TourModal.tsx

"Prohlídka aplikace" modal, opened by the navbar help icon ([Grid](../Grid.md)): choose the tour of the whole app or of one part. Styles: [TourModal.module.md](TourModal.module.md).

`export default function TourModal({ open, onClose, onStart })` — small [Sheet](../shared/components/ui/Sheet.md) + `SheetCard` (`t.tour.title`, `t.tour.close`): `t.tour.text`, then a list with one button per `TOUR_SCOPES` ([tour/stops](../tour/stops.md)) showing `t.tour.scopes[scope]` (name, what is in it); click → `onStart(scope)`. Starting closes the modal through the tour's first scene ([useTour](../tour/useTour.md)).
