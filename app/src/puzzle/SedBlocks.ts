import * as Blockly from "blockly/core";
import * as csMsg from "blockly/msg/cs";
import * as enMsg from "blockly/msg/en";
import { texts, type Lang } from "../shared/lang";
import { commandExplain, commandName, groupOf, groups, palette, type Command } from "../shared/sed/commands";
import type { BlockSpec } from "./blockSpec";
import { blockSpecs } from "./blockSpecs";

/** Blockly's own texts (context menu, trash can) by UI language. */
const BLOCKLY_MSG: Record<Lang, unknown> = { cs: csMsg, en: enMsg };

/** CSS class of the command code label on a block; styled in BlocklyWorkspace.module.css. */
const CODE_CLASS = "sedCode";

/** CSS class of the command name label on a block, set apart from the param labels after it. */
const NAME_CLASS = "sedName";

/** Label field that sets the command code at the start of a block apart from the command name. */
const SEPARATOR = { type: "field_label", text: "│", class: "sedSeparator" };

/** Name of the statement input that holds the inner blocks of a `body` block. */
const BODY_INPUT = "BODY";

/** Blockly block type of a sed command. */
const blockType = (command: Command) => `sed_${command}`;

/** Label field showing command code on a block. */
const codeLabel = (text: string) => ({ type: "field_label", text, class: CODE_CLASS });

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
	private readonly commands: Command[];
	private readonly specs: Partial<Record<Command, BlockSpec>>;
	private lang?: Lang;
	private readonly generator = new Blockly.CodeGenerator("sed");
	private cachedTheme?: Blockly.Theme;

	constructor(specs: Partial<Record<Command, BlockSpec>>) {
		this.specs = specs;
		this.commands = groups.flatMap((g): readonly Command[] => palette[g]).filter((cmd) => specs[cmd]);
		for (const cmd of this.commands) this.registerCode(cmd, specs[cmd]!);
		this.toolbox = {
			kind: "flyoutToolbox",
			contents: this.commands.map((cmd) => ({ kind: "block", type: blockType(cmd) })),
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

	/** Blockly theme from the design tokens; read on first use, when theme.css is loaded. */
	theme() {
		if (this.cachedTheme) return this.cachedTheme;
		// Only groups that have blocks: Blockly rejects an empty color, and --g-* exists only for those.
		const usedGroups = [...new Set(this.commands.map(groupOf))];
		this.cachedTheme = Blockly.Theme.defineTheme("sedid", {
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
		return this.cachedTheme;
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

	/** sed script built from the workspace: stacks on separate lines, "" for an empty workspace. */
	script(workspace: Blockly.Workspace) {
		return this.generator.workspaceToCode(workspace).trim();
	}

	/** Sets Blockly's texts and (re)defines every block with the texts of `lang`; does nothing when it is current. */
	setLanguage(lang: Lang) {
		if (lang === this.lang) return;
		this.lang = lang;
		Blockly.setLocale(BLOCKLY_MSG[lang] as Record<string, string>);
		for (const cmd of this.commands) this.defineBlock(cmd, this.specs[cmd]!, lang);
	}

	/** Defines the Blockly block of a command (fields named by param keys) with the texts of `lang`. */
	private defineBlock(command: Command, spec: BlockSpec, lang: Lang) {
		const t = texts[lang];
		const type = blockType(command);
		const params = Object.entries(spec.params);
		// Code (%1), separator (%2) and name (%3) come first, so codes line up in the block box; fields follow from %4.
		const json = {
			message0: ["%1 %2 %3", ...params.map(([, p], i) => `${p.label(t)} %${i + 4}`)].join(" "),
			args0: [
				codeLabel(command),
				SEPARATOR,
				{ type: "field_label", text: commandName(command, t), class: NAME_CLASS },
				...params.map(([key, p]) => ({
					type: "field_input",
					name: key,
					text: p.initial ?? "",
					spellcheck: false,
				})),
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
			style: groupOf(command),
			tooltip: `${command}: ${commandExplain(command, t)}`,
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

	/** Registers the sed code of a command's block; texts do not matter here. */
	private registerCode(command: Command, spec: BlockSpec) {
		const type = blockType(command);
		const params = Object.keys(spec.params);
		this.generator.forBlock[type] = (block) => {
			const values = Object.fromEntries(params.map((key) => [key, block.getFieldValue(key) as string]));
			const body = spec.body ? this.generator.statementToCode(block, BODY_INPUT) : "";
			return spec.code(values, body) + (spec.endsLine ? "\n" : "");
		};
	}
}

/** Blocks of every command in blockSpecs. */
export const sedBlocks = new SedBlocks(blockSpecs);

/** Shell command running the script, with the script in single quotes (an inner ' becomes '\''). */
export const shellCommand = (script: string) => `sed '${script.replaceAll("'", "'\\''")}'`;
