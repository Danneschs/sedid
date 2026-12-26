# src/tour/components/TourOffer.tsx

Card in the lower right corner that offers the tour on the first visit (when: `offered` of [useTour](../useTour.md)). Styles: [TourOffer.module.md](TourOffer.module.md).

`TourOffer({ onStart?, onDismiss? })` → `<aside aria-label={t.tour.title}>` with `t.tour.offer.title`, `.text` and two small [Button](../../shared/components/ui/Button.md)s: `.dismiss` (ghost) and `.start` (primary).
