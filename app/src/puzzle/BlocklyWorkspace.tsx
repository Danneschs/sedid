import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import * as Blockly from "blockly/core";
import type { Lang } from "../shared/lang";
import type { WorkspaceState } from "./fromScript";
import { BLOCK_SCALE, sedBlocks } from "./SedBlocks";
import s from "./BlocklyWorkspace.module.css";

type BlocklyWorkspaceProps = {
	/** Language of the block texts and Blockly's menus; a change builds a new, empty workspace. */
	lang: Lang;
	/** Called with the generated sed script after every change of the blocks ("" when the workspace is empty). */
	onChange?: (script: string) => void;
	/** Accessible label of the divider that resizes the block box. */
	resizeLabel: string;
	/** Blocks that replace the canvas whenever a new state object comes (fromScript); null keeps the canvas. */
	load?: WorkspaceState | null;
};

/** Narrowest block box and narrowest canvas left beside it, in px. */
const MIN_PALETTE = 120;
const MIN_CANVAS = 200;
/** Arrow key step of the divider in px. */
const KEY_STEP = 16;

/** Blockly workspace with the sed block box on the left and a divider that resizes it; fills its parent. */
export function BlocklyWorkspace({ lang, onChange, resizeLabel, load }: BlocklyWorkspaceProps) {
	const host = useRef<HTMLDivElement>(null);
	const workspaceRef = useRef<Blockly.WorkspaceSvg>(null);
	/** Width of the block box in px (where the divider is drawn); 0 until the workspace exists. */
	const [paletteWidth, setPaletteWidth] = useState(0);
	// The workspace is injected once per language; the latest callback is read through a ref.
	const onChangeRef = useRef(onChange);
	useEffect(() => {
		onChangeRef.current = onChange;
	});

	useEffect(() => {
		const div = host.current;
		if (!div) return;
		sedBlocks.setLanguage(lang);
		const workspace = Blockly.inject(div, {
			toolbox: sedBlocks.toolbox,
			plugins: sedBlocks.plugins,
			grid: sedBlocks.grid(),
			theme: sedBlocks.theme(),
			renderer: "thrasos",
			trashcan: true,
			sounds: false,
			// Blockly allows dragging the canvas only with scrollbars on; they are hidden in the CSS.
			// The wheel zooms (with wheel scrolling on, Blockly would zoom only with Ctrl).
			move: { scrollbars: true, drag: true, wheel: false },
			zoom: { controls: true, wheel: true, startScale: BLOCK_SCALE },
		});
		workspace.addChangeListener((event) => {
			if (event.isUiEvent) return;
			onChangeRef.current?.(sedBlocks.script(workspace));
		});
		workspaceRef.current = workspace;
		setPaletteWidth(sedBlocks.paletteWidth(workspace));
		// Blockly sizes its SVG at inject and afterwards only on window resize. Inject runs before the parent Sheet
		// opens its <dialog> (child effects run first), so the host is still display:none and the workspace would stay
		// unsized until the window is resized; the observer resizes it as soon as the host gets (or changes) its size.
		const observer = new ResizeObserver(() => Blockly.svgResize(workspace));
		observer.observe(div);
		return () => {
			observer.disconnect();
			workspaceRef.current = null;
			workspace.dispose();
		};
	}, [lang]);

	// Declared after the injecting effect, so on the first render the workspace already exists when it runs.
	useEffect(() => {
		const workspace = workspaceRef.current;
		if (!workspace || !load) return;
		// load() clears the canvas first; the change events then report the new script through onChange
		Blockly.serialization.workspaces.load(load, workspace);
	}, [load]);

	/** Moves the divider to `width` px from the left edge, kept between the minimum box and canvas widths. */
	const resize = (width: number) => {
		const workspace = workspaceRef.current;
		if (!workspace || !host.current) return;
		const max = Math.max(MIN_PALETTE, host.current.clientWidth - MIN_CANVAS);
		const clamped = Math.round(Math.min(Math.max(width, MIN_PALETTE), max));
		sedBlocks.setPaletteWidth(workspace, clamped);
		setPaletteWidth(clamped);
	};

	const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
		if (!e.currentTarget.hasPointerCapture(e.pointerId) || !host.current) return;
		resize(e.clientX - host.current.getBoundingClientRect().left);
	};
	const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
		const step = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP }[e.key];
		if (step === undefined) return;
		e.preventDefault();
		resize(paletteWidth + step);
	};

	return (
		<div className={s.root}>
			<div ref={host} className={s.workspace} />
			{paletteWidth > 0 && (
				<div
					className={s.divider}
					style={{ left: paletteWidth }}
					role="separator"
					aria-orientation="vertical"
					aria-label={resizeLabel}
					aria-valuenow={paletteWidth}
					tabIndex={0}
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onKeyDown={onKeyDown}
				/>
			)}
		</div>
	);
}
