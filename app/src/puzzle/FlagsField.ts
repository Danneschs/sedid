import * as Blockly from "blockly/core";
import type { Texts } from "../cs";
import { FLAGS, formatFlags, parseFlags } from "./fieldMenus";
import s from "./FlagsField.module.css";

/** Texts of the flags popup, by flag (+ nth for the occurrence number). */
export type FlagTexts = Texts["puzzle"]["flags"];

/** Field type of FlagsField in block JSON (`{ type: FLAGS_FIELD, name, value, texts }`). */
export const FLAGS_FIELD = "field_sed_flags";

/** Shown on the block when no flag is chosen. */
const NO_FLAGS = "—";

/**
 * s flags field: shows the chosen flags (e.g. "gp2"), a click opens a popup with a checkbox per flag and the
 * occurrence number. The value is the flags text sed takes after s///.
 */
export class FlagsField extends Blockly.Field<string> {
	// Copying or duplicating a block keeps the flags.
	override SERIALIZABLE = true;
	private readonly texts: FlagTexts;

	constructor(value: string, texts: FlagTexts) {
		super(value);
		this.texts = texts;
	}

	/** Builds the field from block JSON; `texts` are the popup texts of the block's language. */
	static override fromJson(options: Blockly.FieldConfig & { value?: string; texts: FlagTexts }) {
		return new FlagsField(options.value ?? "", options.texts);
	}

	protected override doClassValidation_(value?: unknown) {
		if (typeof value !== "string") return null;
		const { flags, nth } = parseFlags(value);
		return formatFlags(flags, nth);
	}

	protected override getText_() {
		return this.getValue() || NO_FLAGS;
	}

	protected override showEditor_() {
		Blockly.DropDownDiv.getContentDiv().replaceChildren(this.popup());
		// Inline styles, so the tokens follow the color scheme.
		Blockly.DropDownDiv.setColour("var(--surface)", "var(--rule-strong)");
		Blockly.DropDownDiv.showPositionedByField<string>(this);
	}

	/** Popup content: a checkbox per flag, then the occurrence number; every change sets the value at once. */
	private popup() {
		const { flags, nth } = parseFlags(this.getValue() ?? "");
		const box = document.createElement("div");
		box.className = s.popup;
		const checks = FLAGS.map((flag) => {
			const check = Object.assign(document.createElement("input"), {
				type: "checkbox",
				checked: flags.includes(flag),
			});
			box.append(row(check, flag, this.texts[flag]));
			return check;
		});
		const number = Object.assign(document.createElement("input"), { type: "number", min: "1", value: nth });
		number.className = s.number;
		box.append(document.createElement("hr"), row(number, "N", this.texts.nth));
		box.addEventListener("input", () => {
			this.setValue(
				formatFlags(
					FLAGS.filter((_, i) => checks[i].checked),
					number.value,
				),
			);
			// The box shows the number as kept: 0 and leading zeros are dropped.
			number.value = parseFlags(this.getValue() ?? "").nth;
		});
		return box;
	}
}

/** One popup row: the control, the flag letter in code font and its meaning. */
function row(control: HTMLInputElement, code: string, text: string) {
	const label = document.createElement("label");
	label.className = s.row;
	const letter = Object.assign(document.createElement("code"), { textContent: code });
	label.append(control, letter, text);
	return label;
}

// Overriding allowed: Vite's hot reload runs this module again.
Blockly.registry.register(Blockly.registry.Type.FIELD, FLAGS_FIELD, FlagsField, true);
