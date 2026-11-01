import { useRef } from "react";
import { CodeEditor } from "../components/CodeEditor";
import { Button, IconButton, Tabs } from "../../shared/components/Controls";
import { Stack } from "../components/Layout";
import { EmptyNote, ItemList } from "../../shared/components/List";
import { Panel } from "../components/Panel";
import { cs } from "../../cs";
import { choices } from "../../shared/components/choices";
import type { ViewProps, ZoneProps } from "../state/types";

const modes = choices(cs.inputModes);

/** Input zone: text for sed, or virtual files. */
export function InputZone({ state, actions, headProps }: ZoneProps) {
	return (
		<Panel
			title={cs.zones.input}
			collapsed={state.layout.collapsed.input}
			onToggle={() => actions.toggleZone("input")}
			headProps={headProps}
			dragHint={cs.layout.dragZone}
			extras={
				<Tabs
					label={cs.inputModeLabel}
					options={modes}
					value={state.inputMode}
					onChange={actions.setInputMode}
				/>
			}>
			{state.inputMode === "text" ? (
				<CodeEditor
					label={cs.zones.input}
					value={state.input}
					onChange={actions.setInput}
					placeholder={cs.input.placeholder}
					grow
				/>
			) : (
				<Files state={state} actions={actions} />
			)}
		</Panel>
	);
}

function Files({ state, actions }: ViewProps) {
	const pickerRef = useRef<HTMLInputElement>(null);
	const addFile = (
		<>
			<Button icon="plus" onClick={() => pickerRef.current?.click()}>
				{cs.input.addFile}
			</Button>
			<input
				ref={pickerRef}
				type="file"
				multiple
				hidden
				onChange={(e) => {
					actions.addFiles([...(e.target.files ?? [])]);
					e.target.value = ""; // so the same file can be picked again
				}}
			/>
		</>
	);

	if (!state.files.length) return <EmptyNote action={addFile}>{cs.input.noFiles}</EmptyNote>;
	return (
		<Stack gap={12}>
			<ItemList
				items={state.files.map((f) => ({ id: f.id, title: f.name, detail: cs.input.size(f.size) }))}
				action={(item) => (
					<IconButton
						icon="trash"
						label={`${cs.input.removeFile}: ${item.title}`}
						onClick={() => actions.removeFile(item.id)}
					/>
				)}
			/>
			<div>{addFile}</div>
		</Stack>
	);
}
