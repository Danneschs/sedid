import * as Blockly from "blockly/core";
import * as csMsg from "blockly/msg/cs";
import { commandArgs, commandExplain, commandName } from "../shared/sed/commands";

// Blockly's own texts (context menu, trash can) in Czech.
Blockly.setLocale(csMsg as unknown as Record<string, string>);

/** Flags the s command accepts in the puzzle (the w flag needs a file name, so it is left out). */
const sFlags = /[^gpiImMe0-9]/g;

const [patternLabel, replacementLabel, flagsLabel] = commandArgs("s");

Blockly.common.defineBlocksWithJsonArray([
	{
		type: "sed_s",
		message0: `${commandName("s")} %1 ${patternLabel} %2 ${replacementLabel} %3 ${flagsLabel} %4`,
		args0: [
			{ type: "field_label", text: "s", class: "sedCode" },
			{ type: "field_input", name: "PATTERN", text: "", spellcheck: false },
			{ type: "field_input", name: "REPLACEMENT", text: "", spellcheck: false },
			{ type: "field_input", name: "FLAGS", text: "", spellcheck: false },
		],
		previousStatement: null,
		nextStatement: null,
		style: "edit",
		tooltip: `s: ${commandExplain("s")}`,
		extensions: ["sed_s_flags"],
	},
]);

// Guarded: Vite hot reload runs this module again and Blockly throws on a second registration.
if (!Blockly.Extensions.isRegistered("sed_s_flags")) {
	Blockly.Extensions.register("sed_s_flags", function (this: Blockly.Block) {
		const field = this.getField("FLAGS") as Blockly.FieldTextInput;
		field.setValidator((value) => value.replace(sFlags, ""));
	});
}

/** Toolbox of the puzzle: a flyout with every block the generator knows. */
export const toolbox: Blockly.utils.toolbox.ToolboxDefinition = {
	kind: "flyoutToolbox",
	contents: [{ kind: "block", type: "sed_s" }],
};

let theme: Blockly.Theme | undefined;

/** Blockly theme built from the design tokens in theme.css; read on first use, when the stylesheet is loaded. */
export function sedidTheme() {
	if (theme) return theme;
	const css = getComputedStyle(document.documentElement);
	const token = (name: string) => css.getPropertyValue(name).trim();
	theme = Blockly.Theme.defineTheme("sedid", {
		name: "sedid",
		blockStyles: { edit: { colourPrimary: token("--g-edit") } },
		componentStyles: {
			workspaceBackgroundColour: token("--surface"),
			flyoutBackgroundColour: token("--sunken"),
			flyoutOpacity: 1,
			scrollbarColour: token("--rule-strong"),
		},
		fontStyle: { family: token("--font-ui"), weight: "500", size: 11 },
	});
	return theme;
}
