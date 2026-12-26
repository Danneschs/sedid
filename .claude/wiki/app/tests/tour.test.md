# tests/tour.test.ts

Vitest tests for [tour/stops](../src/tour/stops.md), [tour/place](../src/tour/place.md) and the tour's example. Cases:

- stopsOf: the whole tour has every key of `cs.tour.stops` once and holds the stops of each part in a row
- linkedTour: `?tour`, `?tour=all` and an unknown value → `all`; each part by its name; `null` without the parameter (`""`, `?s=abc`, `?p=tour`)
- the example in both languages: `tour.command` on `startFiles` (real sed-wasm, [record](../src/shared/sed/record.md)) runs an `s` at `TOUR_STEP` that changed the pattern space, with a text in the hold space; [blocksFromScript](../src/puzzle/fromScript.md) turns it into blocks with a pattern address and no custom code
- place: right, left, below, above by the room there is; over an element that fills the window; the middle without one; never outside the window
