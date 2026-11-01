# src/pages/DebuggerPage.tsx

Debugger section, route `/debugger` (default; [../App.md](../App.md)).

- `export default function DebuggerPage({ state, actions }: ViewProps)`: renders `<DebuggerView state actions />` ([../debugger/DebuggerView.md](../debugger/DebuggerView.md)). `state`/`actions` come from `useDebugger()` in `App`, so debugger state survives switching sections.
