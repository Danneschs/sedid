import * as Blockly from "blockly/core";
import * as csMsg from "blockly/msg/cs";
import { commandExplain, commandName, groupOf, groups, palette, type Command } from "../shared/sed/commands";
import type { BlockSpec } from "./blockSpec";
import { blockSpecs } from "./blockSpecs";

// Blockly's own texts (context menu, trash can) in Czech.
Blockly.setLocale(csMsg as unknown as Record<string, string>);

/** CSS class of the command code label on a block; styled in BlocklyWorkspace.module.css. */
const CODE_CLASS = "sedCode";

/** Name of the statement input that holds the inner blocks of a `body` block. */
const BODY_INPUT = "BODY";

/** Blockly block type of a sed command. */
const blockType = (command: Command) => `sed_${command}`;

/** Label field showing command code on a block. */
const codeLabel = (text: string) => ({ type: "field_label", text, class: CODE_CLASS });

/** The only place that talks to Blockly: registers a block and its code for every spec. */
export class SedBlocks {
	/** Flyout with every registered block, in palette order. */
	readonly toolbox: Blockly.utils.toolbox.ToolboxInfo;
	private readonly commands: Command[];
	private readonly generator = new Blockly.CodeGenerator("sed");
	private cachedTheme?: Blockly.Theme;

	constructor(specs: Partial<Record<Command, BlockSpec>>) {
		this.commands = groups.flatMap((g): readonly Command[] => palette[g]).filter((cmd) => specs[cmd]);
		for (const cmd of this.commands) this.register(cmd, specs[cmd]!);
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
		const css = getComputedStyle(document.documentElement);
		const token = (name: string) => css.getPropertyValue(name).trim();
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

	/** sed script built from the workspace: stacks on separate lines, "" for an empty workspace. */
	script(workspace: Blockly.Workspace) {
		return this.generator.workspaceToCode(workspace).trim();
	}

	/** Defines the Blockly block of a command (fields named by param keys) and its code. */
	private register(command: Command, spec: BlockSpec) {
		const type = blockType(command);
		const params = Object.entries(spec.params);
		// %1 is the command code, the fields follow from %2.
		const json = {
			message0: [commandName(command), "%1", ...params.map(([, p], i) => `${p.label} %${i + 2}`)].join(" "),
			args0: [
				codeLabel(command),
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
			tooltip: `${command}: ${commandExplain(command)}`,
		};
		Blockly.Blocks[type] = {
			init(this: Blockly.Block) {
				this.jsonInit(json);
				for (const [key, p] of params) {
					if (p.validate) (this.getField(key) as Blockly.FieldTextInput).setValidator(p.validate);
				}
			},
		};
		this.generator.forBlock[type] = (block) => {
			const values = Object.fromEntries(params.map(([key]) => [key, block.getFieldValue(key) as string]));
			const body = spec.body ? this.generator.statementToCode(block, BODY_INPUT) : "";
			return spec.code(values, body) + (spec.endsLine ? "\n" : "");
		};
	}
}

/** Blocks of every command in blockSpecs. */
export const sedBlocks = new SedBlocks(blockSpecs);

/** Shell command running the script, with the script in single quotes (an inner ' becomes '\''). */
export const shellCommand = (script: string) => `sed '${script.replaceAll("'", "'\\''")}'`;
