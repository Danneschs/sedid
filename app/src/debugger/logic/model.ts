// Pure UI state updates of the debugger window: zone layout.
// No React and no texts, so they can be checked standalone (model.check.ts).
import type { Layout, ZoneId, ZoneSide } from "../state/types";

/** Moves a zone above/below another zone, or into a new column next to it. An emptied column disappears. */
export function moveZone(layout: Layout, zone: ZoneId, target: ZoneId, side: ZoneSide): Layout {
	if (zone === target) return layout;
	const without = layout.columns.map((c) => c.filter((z) => z !== zone));
	let widths = layout.widths.filter((_, i) => without[i].length > 0);
	let columns = without.filter((c) => c.length > 0);

	const col = columns.findIndex((c) => c.includes(target));
	if (side === "left" || side === "right") {
		const at = side === "left" ? col : col + 1;
		columns = columns.toSpliced(at, 0, [zone]);
		widths = widths.toSpliced(at, 0, 1);
	} else {
		const row = columns[col].indexOf(target) + (side === "after" ? 1 : 0);
		columns = columns.with(col, columns[col].toSpliced(row, 0, zone));
	}
	return { ...layout, columns, widths };
}
