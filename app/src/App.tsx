import { DebuggerView } from './debugger/DebuggerView'
import { useDebugger } from './debugger/useDebugger'

// Stav a akce rozhraní. Běh sedu je zatím ukázkový (demoEngine v useDebugger);
// napojení sed.wasm nahradí jen tu část, rozhraní se nemění.
export default function App() {
  const { state, actions } = useDebugger()
  return <DebuggerView state={state} actions={actions} />
}
