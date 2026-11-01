# src/App.tsx

Root component of the app.

- `export default function App()`: calls `useDebugger()` ([debugger/useDebugger.md](debugger/useDebugger.md)) and renders `<DebuggerView state={state} actions={actions} />` ([debugger/DebuggerView.md](debugger/DebuggerView.md)).
- Comment: sed run is a demo (`demoEngine` inside `useDebugger`); connecting sed.wasm replaces only that part, the UI does not change.
- Used by [main.md](main.md).
