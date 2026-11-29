import { useEffect, useRef } from "react";
import * as Blockly from "blockly/core";
import { sedidTheme, toolbox } from "./blocks";
import { generateScript } from "./generator";
import s from "./BlocklyWorkspace.module.css";

type BlocklyWorkspaceProps = {
	/** Called with the generated sed script after every change of the blocks ("" when the workspace is empty). */
	onChange?: (script: string) => void;
};

/** Blockly workspace with the sed block flyout on the left; fills its parent. */
export function BlocklyWorkspace({ onChange }: BlocklyWorkspaceProps) {
	const host = useRef<HTMLDivElement>(null);
	// The workspace is injected once; the latest callback is read through a ref.
	const onChangeRef = useRef(onChange);
	useEffect(() => {
		onChangeRef.current = onChange;
	});

	useEffect(() => {
		if (!host.current) return;
		const workspace = Blockly.inject(host.current, {
			toolbox,
			theme: sedidTheme(),
			renderer: "thrasos",
			trashcan: true,
			sounds: false,
			move: { scrollbars: true, drag: true, wheel: true },
			zoom: { controls: true, startScale: 1.1 },
		});
		workspace.addChangeListener((event) => {
			if (event.isUiEvent) return;
			onChangeRef.current?.(generateScript(workspace));
		});
		return () => workspace.dispose();
	}, []);

	return <div ref={host} className={s.workspace} />;
}
