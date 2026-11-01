import { DebuggerView } from './debugger/DebuggerView'
import { useDebugger } from './debugger/useDebugger'

/**
 * Root component: UI state and actions. The sed run is a demo for now (demoEngine in useDebugger);
 * connecting sed.wasm replaces only that part, the UI does not change.
 */
export default function App() {
  const { state, actions } = useDebugger()
  return <DebuggerView state={state} actions={actions} />
}
