import * as Blockly from "blockly/core";
import * as csMsg from "blockly/msg/cs";
import * as enMsg from "blockly/msg/en";
import type { Texts } from "../cs";
import { texts, type Lang } from "../shared/lang";
import { loadFiles } from "../shared/session";
import { commandExplain, commandName, groups, palette, type Command, type Group } from "../shared/sed/commands";
import { blockType, BODY_INPUT, type BlockSpec, type ParamSpec } from "./blockSpec";
import { extraSpecs, blockSpecs, type ExtraKind } from "./blockSpecs";
import { menuOptions } from "./fieldMenus";
import type { PuzzleOptions } from "./sedCommand";
import { FLAGS_FIELD } from "./FlagsField";

/** Blockly's own texts (context menu, trash can) by UI language. */
const BLOCKLY_MSG: Record<Lang, unknown> = { cs: csMsg, en: enMsg };

/** CSS class of the command code label on a block; styled in BlocklyWorkspace.module.css. */
const CODE_CLASS = "sedCode";

/** CSS class of the command name label on a block, set apart from the param labels after it. */
const NAME_CLASS = "sedName";

/** Label field that sets the command code at the start of a block apart from the command name. */
const SEPARATOR = { type: "field_label", text: "│", class: "sedSeparator" };

/** Palette group of the extra blocks (addresses hold other blocks like { }, custom code is script structure): its color and place. */
const EXTRA_GROUP: Group = "struct";

/** One puzzle block: a sed command or an extra block (address, custom code), with its spec and what the block says about itself. */
type Entry = {
	/** Command or address kind; the block type is sed_<key>. */
	key: string;
	spec: BlockSpec;
	group: Group;
	name: (t: Texts) => string;
	explain: (t: Texts) => string;
};

/** Label field showing command code on a block. */
const codeLabel = (text: string) => ({ type: "field_label", text, class: CODE_CLASS });

/** Field of the `:` block that holds its label (blockSpecs). */
const LABEL_NAME = "name";

/**
 * Dropdown that keeps any text value, also one missing from its menu: Blockly loads a stack (undo, paste, duplicate)
 * from the top, so `b end` gets its value before the `:end` block below it exists.
 */
class MenuField extends Blockly.FieldDropdown {
	protected override doClassValidation_(value?: unknown) {
		return typeof value === "string" ? value : null;
	}

	// The menu is rebuilt with the new value in it (menuOptions keeps the current one), so the block shows its text.
	protected override doValueUpdate_(value: string) {
		this.value_ = value;
		this.getOptions(false);
		super.doValueUpdate_(value);
	}
}

/** Field type of MenuField in block JSON. */
const MENU_FIELD = "field_sed_menu";
// Overriding allowed: Vite's hot reload runs this module again.
Blockly.registry.register(Blockly.registry.Type.FIELD, MENU_FIELD, MenuField, true);

/** Blockly field JSON of one param: a text input, the flags popup, a menu (labels, files) or a checkbox. */
function paramField(name: string, p: ParamSpec, t: Texts) {
	switch (p.field) {
		case "check":
			return { type: "field_checkbox", name, checked: p.initial ?? "FALSE" };
		case "flags":
		case "addressFlags":
			return {
				type: FLAGS_FIELD,
				name,
				value: p.initial ?? "",
				texts: t.puzzle.flags,
				address: p.field === "addressFlags",
			};
		case "label":
			// Read on every opening: the labels of the `:` blocks on the block's canvas, the current one kept.
			return {
				type: MENU_FIELD,
				name,
				options(this: Blockly.FieldDropdown) {
					const labels = (this.getSourceBlock()?.workspace.getBlocksByType(blockType(":")) ?? []).map(
						(b) => b.getFieldValue(LABEL_NAME) as string,
					);
					return [[t.puzzle.jumpToEnd, ""], ...menuOptions(labels, this.getValue() ?? "")];
				},
			};
		case "file":
			// The debugger's tabs (its start files when there are none), the current one kept.
			return {
				type: MENU_FIELD,
				name,
				options(this: Blockly.FieldDropdown) {
					const saved = loadFiles();
					const files = saved?.length ? saved : t.startFiles;
					return menuOptions(
						files.map((f) => f.name),
						this.getValue() ?? "",
					);
				},
			};
		default:
			return { type: "field_input", name, text: p.initial ?? "", spellcheck: false };
	}
}

/** Zoom of the block box (flyout) and the starting zoom of the canvas. */
export const BLOCK_SCALE = 1.1;

/** Block box (flyout) with a fixed zoom and an optional width set by the user. */
class PaletteFlyout extends Blockly.VerticalFlyout {
	/** Width in px chosen by the user; undefined = Blockly's width (fits the widest block). */
	fixedWidth?: number;

	// Zooming the canvas must not resize the box with the blocks.
	override getFlyoutScale() {
		return BLOCK_SCALE;
	}

	// Blockly sets the width to fit the widest block on every reflow; a user width replaces it afterwards.
	protected override reflowInternal_() {
		super.reflowInternal_();
		if (this.fixedWidth === undefined || this.width_ === this.fixedWidth) return;
		this.width_ = this.fixedWidth;
		this.position();
		this.targetWorkspace.resizeContents();
		this.targetWorkspace.recordDragTargets();
	}
}

/** The block box of a workspace injected with `sedBlocks.plugins`. */
const paletteOf = (workspace: Blockly.WorkspaceSvg) => workspace.getFlyout() as PaletteFlyout;

/** Current value of a design token from theme.css. */
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * The only place that talks to Blockly: registers a block and its code for every spec.
 * Blocks carry texts, so they are defined by setLanguage, which must run before a workspace is injected.
 */
export class SedBlocks {
	/** Flyout with every registered block, in palette order. */
	readonly toolbox: Blockly.utils.toolbox.ToolboxInfo;
	/** Inject plugins: the block box with a fixed zoom. */
	readonly plugins = { flyoutsVerticalToolbox: PaletteFlyout };
	/** Every block in palette order; the extra blocks come first in their group. */
	private readonly blocks: Entry[];
	private lang?: Lang;
	private readonly generator = new Blockly.CodeGenerator("sed");

	constructor(specs: Partial<Record<Command, BlockSpec>>, extras: Partial<Record<ExtraKind, BlockSpec>> = {}) {
		const extraBlocks = Object.entries(extras).map(([kind, spec]): Entry => ({
			key: kind,
			spec,
			group: EXTRA_GROUP,
			name: (t) => t.puzzle.extras[kind as ExtraKind].name,
			explain: (t) => t.puzzle.extras[kind as ExtraKind].explain,
		}));
		this.blocks = groups.flatMap((g) => [
			...(g === EXTRA_GROUP ? extraBlocks : []),
			...palette[g]
				.filter((cmd) => specs[cmd])
				.map((cmd): Entry => ({
					key: cmd,
					spec: specs[cmd]!,
					group: g,
					name: (t) => commandName(cmd, t),
					explain: (t) => commandExplain(cmd, t),
				})),
		]);
		for (const entry of this.blocks) this.registerCode(entry);
		this.toolbox = {
			kind: "flyoutToolbox",
			contents: this.blocks.map((b) => ({ kind: "block", type: blockType(b.key) })),
		};
		// Stacked blocks are joined by ';', except after a command that ends its line (its code already ends with \n).
		this.generator.scrub_ = (block, code, thisOnly) => {
			const next = block.nextConnection?.targetBlock();
			if (!next || thisOnly) return code;
			return `${code}${code.endsWith("\n") ? "" : ";"}${this.generator.blockToCode(next)}`;
		};
		// Inner blocks of { } are not indented: the script stays one line where sed allows it.
		this.generator.INDENT = "";
	}

	/**
	 * Blockly theme from the design tokens as they are now: read for every new workspace, so it follows the color
	 * scheme (the navbar switch is unreachable while the puzzle modal is open).
	 */
	theme() {
		// Only groups that have blocks: Blockly rejects an empty color, and --g-* exists only for those.
		const usedGroups = [...new Set(this.blocks.map((b) => b.group))];
		return Blockly.Theme.defineTheme("sedid", {
			name: "sedid",
			blockStyles: Object.fromEntries(usedGroups.map((g) => [g, { colourPrimary: token(`--g-${g}`) }])),
			componentStyles: {
				workspaceBackgroundColour: token("--surface"),
				flyoutBackgroundColour: token("--sunken"),
				flyoutOpacity: 1,
				scrollbarColour: token("--rule-strong"),
			},
			fontStyle: { family: token("--font-ui"), weight: "500", size: 11 },
		});
	}

	/** Grid of small crosses on the canvas (not drawn in the block box), colored from the design tokens. */
	grid() {
		return { spacing: 24, length: 3, colour: token("--rule-strong"), snap: false };
	}

	/** Current width of the block box in px. */
	paletteWidth(workspace: Blockly.WorkspaceSvg) {
		return paletteOf(workspace).getWidth();
	}

	/** Sets the width of the block box in px; wider blocks are cut off at its edge. */
	setPaletteWidth(workspace: Blockly.WorkspaceSvg, width: number) {
		const palette = paletteOf(workspace);
		palette.fixedWidth = width;
		palette.reflow();
	}

	/**
	 * sed script built from the workspace: stacks on separate lines, "" for an empty workspace. Not workspaceToCode:
	 * it drops blanks before newlines, which can belong to a text (`a foo  `) or end it (`a foo\ `, else it goes on).
	 */
	script(workspace: Blockly.Workspace) {
		this.generator.init(workspace);
		const stacks = workspace.getTopBlocks(true).map((b) => this.generator.blockToCode(b) as string);
		// Only the newline a command that ends its line adds; one before it belongs to the text.
		return stacks.join("\n").replace(/\n$/, "");
	}

	/** Sets Blockly's texts and (re)defines every block with the texts of `lang`; does nothing when it is current. */
	setLanguage(lang: Lang) {
		if (lang === this.lang) return;
		this.lang = lang;
		Blockly.setLocale(BLOCKLY_MSG[lang] as Record<string, string>);
		for (const entry of this.blocks) this.defineBlock(entry, lang);
	}

	/** Defines the Blockly block of an entry (fields named by param keys) with the texts of `lang`. */
	private defineBlock({ key, spec, group, name, explain }: Entry, lang: Lang) {
		const t = texts[lang];
		const type = blockType(key);
		const code = spec.codeLabel ?? key;
		const params = Object.entries(spec.params);
		// Code (%1), separator (%2) and name (%3) come first, so codes line up in the block box; fields follow from %4.
		const json = {
			message0: ["%1 %2 %3", ...params.map(([, p], i) => `${p.label(t)} %${i + 4}`)].join(" "),
			args0: [
				codeLabel(code),
				SEPARATOR,
				{ type: "field_label", text: name(t), class: NAME_CLASS },
				...params.map(([key, p]) => paramField(key, p, t)),
			],
			// A body block gets a slot for inner blocks and a closing } row.
			...(spec.body && {
				message1: "%1",
				args1: [{ type: "input_statement", name: BODY_INPUT }],
				message2: "%1",
				args2: [codeLabel("}")],
			}),
			previousStatement: null,
			nextStatement: null,
			style: group,
			tooltip: `${code}: ${explain(t)}`,
		};
		Blockly.Blocks[type] = {
			init(this: Blockly.Block) {
				this.jsonInit(json);
				for (const [key, p] of params) {
					if (p.validate) (this.getField(key) as Blockly.FieldTextInput).setValidator(p.validate);
				}
			},
		};
	}

	/** Registers the sed code of an entry's block; texts do not matter here. */
	private registerCode({ key, spec }: Entry) {
		const type = blockType(key);
		const params = Object.keys(spec.params);
		this.generator.forBlock[type] = (block) => {
			const values = Object.fromEntries(params.map((key) => [key, block.getFieldValue(key) as string]));
			const body = spec.body ? this.generator.statementToCode(block, BODY_INPUT) : "";
			return spec.code(values, body) + (spec.endsLine ? "\n" : "");
		};
	}
}

/** Blocks of every command in blockSpecs and every extra block in extraSpecs. */
export const sedBlocks = new SedBlocks(blockSpecs, extraSpecs);

/** Shell command running the script with the puzzle's options, the script in single quotes (an inner ' becomes '\''). */
export const shellCommand = (script: string, options?: PuzzleOptions) =>
	`sed ${options?.quiet ? "-n " : ""}${options?.extended ? "-E " : ""}'${script.replaceAll("'", "'\\''")}'`;
