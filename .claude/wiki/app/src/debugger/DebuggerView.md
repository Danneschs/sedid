# src/debugger/DebuggerView.tsx

The whole debugger window. Everything shown comes from `state`; everything done goes through `actions` ([types.md](types.md)).

## `DebuggerView({ state, actions }: ViewProps)`
- Calls `useShortcuts({ state, actions })` ([shortcuts.md](shortcuts.md)) and `useZoneDrag(actions)` ([useZoneDrag.md](useZoneDrag.md)).
- Renders `Shell` (top = [TopBar](TopBar.md)) → `Columns` → for each `state.layout.columns[i]` ([../components/Layout.md](../components/Layout.md)):
  - Between columns (i > 0): `Splitter direction="columns"`, label `cs.layout.resizeColumns`, disabled if either neighbor column is a rail; `onResize(share)` → `resizeColumns(i-1, share)`.
  - **Rail**: a column whose zones are all collapsed renders `Rail` ([../components/Panel.md](../components/Panel.md)) titled with the zone names joined by `", "`; click toggles **the first zone** of that column.
  - Otherwise `Column grow={widths[i]}`; for each zone:
    - Between zones (j > 0): `Splitter direction="rows"`, label `cs.layout.resizeZones`, disabled if either zone is collapsed; `onResize` → `resizeZones(prev, zone, share)`.
    - `ZoneSlot grow={collapsed ? undefined : heights[zone]} drop={drag.target side if this zone}` + `drag.slotProps(zone)`, containing the zone component with `headProps={drag.headProps(zone)}`.
- Then always renders [PuzzleSheet](PuzzleSheet.md) and [AboutSheet](AboutSheet.md) (open state inside).
- React keys: column fragment key `col.join()`, zone fragment key zone id.

## Internals
- `zoneViews: Record<ZoneId, ComponentType<ZoneProps>>` = `script` → [ScriptZone](ScriptZone.md), `input` → [InputZone](InputZone.md), `debugger` → [DebuggerZone](DebuggerZone.md), `steps` → [StepsZone](StepsZone.md).
- `split(a, b, share)` → `[(a+b)*share, (a+b)*(1-share)]` — redistributes two neighbors' combined size.
- `resizeColumns(i, share)` → `actions.resizeColumns(widths` with `i` and `i+1` replaced`)`.
- `resizeZones(above, below, share)` → `actions.resizeZones({ [above]: a, [below]: b })`.

Used by [../pages/DebuggerPage.md](../pages/DebuggerPage.md) and [../pages/CatalogPage.md](../pages/CatalogPage.md) (with `noopActions`).
