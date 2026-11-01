# src/debugger/logic/useZoneDrag.ts

HTML5 drag-and-drop of zones by their header. Where a zone would land is view-only state; only the drop calls `actions.moveZone`.

## Private
- `sideAt(e): ZoneSide` — relative cursor position over the target: x < 25% → `left`, x > 75% → `right`, else upper half → `before`, lower → `after`.
- `type ZoneTarget = { zone: ZoneId; side: ZoneSide }`.

## `useZoneDrag(actions) → { target, headProps, slotProps }`
- Refs `dragging` (zone being dragged) and `shown` (current target) — drag events arrive faster than React re-renders; `target` state is a copy for rendering the dashed overlay.
- `headProps(zone)` → `{ draggable: true, onDragStart, onDragEnd }`; start sets `effectAllowed = 'move'`, `setData('text/plain', zone)` (Firefox needs data), records `dragging`; end clears.
- `slotProps(zone)` → drop-target handlers for the zone's slot; react only to zone drags, not to self:
  - `onDragEnter`/`onDragOver`: `preventDefault()` (required for Chromium to accept drop), compute `sideAt`, update target if changed.
  - `onDragLeave`: clears target if leaving this zone's slot entirely (`relatedTarget` outside).
  - `onDrop`: `actions.moveZone(dragging, target.zone, target.side)` then reset.
- `target: ZoneTarget | null` — consumed by `ZoneSlot drop` in [../DebuggerView.md](../DebuggerView.md) ([../components/Layout.md](../components/Layout.md)).

Layout logic itself: `moveZone` in [model.md](model.md).
