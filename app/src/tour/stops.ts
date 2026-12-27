// What the tour of the app shows: the stops in order, which page each needs and which element it points at.

/** A part of the app with its own tour. */
export type TourPart = "debugger" | "puzzle" | "guide";

/** The parts in the order the tour of the whole app takes them. */
export const TOUR_PARTS: TourPart[] = ["debugger", "puzzle", "guide"];

/** What a tour goes through: one part, or the whole app. */
export type TourScope = "all" | TourPart;

/** All tours, in the order the choice modal lists them. */
export const TOUR_SCOPES: TourScope[] = ["all", ...TOUR_PARTS];

/**
 * The tour a link starts: `#/debugger?tour` the whole app, `?tour=puzzle` one part; null for any other route query.
 * An unknown part gives the whole app.
 */
export function linkedTour(search: string): TourScope | null {
	const value = new URLSearchParams(search).get("tour");
	return value === null ? null : (TOUR_SCOPES.find((scope) => scope === value) ?? "all");
}

/** What must be on the screen for a stop: the debugger before and after the example ran, the puzzle, a lesson, the reference. */
export type Scene = "debugger" | "run" | "puzzle" | "lesson" | "reference";

/** Names a stop: its texts (tour.stops in cs.ts / en.ts) and mostly its data-tour mark. */
export type StopId =
	| "sections"
	| `${TourPart}Intro`
	| "terminal"
	| "files"
	| "controls"
	| "timeline"
	| "step"
	| "program"
	| "steps"
	| "blocks"
	| "canvas"
	| "import"
	| "result"
	| "lessons"
	| "example"
	| "reference"
	| "tools";

/** One stop; its texts are tour.stops[id] in cs.ts / en.ts. */
export type Stop = {
	id: StopId;
	scene: Scene;
	/** Selector of the element to point at (its first match); null = the intro of a part, a card in the middle. */
	target: string | null;
	/** The part the stop belongs to, only in the tour of the whole app: the bubble shows where the tour is. */
	part?: TourPart;
};

/** A stop at the element marked data-tour="<id>", unless `target` says otherwise. */
const stop = (id: StopId, scene: Scene, target: string | null = `[data-tour="${id}"]`): Stop => ({ id, scene, target });

const parts: Record<TourPart, Stop[]> = {
	debugger: [
		stop("terminal", "debugger"),
		stop("files", "debugger"),
		stop("controls", "run"),
		stop("timeline", "run"),
		stop("step", "run"),
		stop("program", "run"),
		stop("steps", "run"),
	],
	puzzle: [
		// Blockly draws the block box and the blocks itself, so its own classes are the only marks there
		stop("blocks", "puzzle", ".blocklyFlyout"),
		stop("canvas", "puzzle", ".blocklySvg .blocklyBlockCanvas"),
		stop("import", "puzzle"),
		stop("result", "puzzle"),
	],
	guide: [
		stop("lessons", "lesson"),
		stop("example", "lesson"),
		// the anchor of the command s in the command reference
		stop("reference", "reference", "#cmd-s"),
	],
};

/** The stops of one part in the tour of the whole app: an intro first, so it is clear that another section came. */
const chapter = (part: TourPart): Stop[] =>
	[stop(`${part}Intro`, parts[part][0].scene, null), ...parts[part]].map((s) => ({ ...s, part }));

/** The stops of a tour in order; the one of the whole app adds the intros and the navbar at both ends. */
export function stopsOf(scope: TourScope): Stop[] {
	if (scope !== "all") return parts[scope];
	return [stop("sections", "debugger"), ...TOUR_PARTS.flatMap(chapter), stop("tools", "reference")];
}

/** The step the debugger shows in the tour, from 1: the substitution of tour.command, where both spaces have a text. */
export const TOUR_STEP = 4;
