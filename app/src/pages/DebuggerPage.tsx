import { DebuggerView } from '../debugger/DebuggerView'
import type { ViewProps } from '../debugger/types'

/** Debugger section. State comes from App, so it survives switching sections. */
export default function DebuggerPage({ state, actions }: ViewProps) {
  return <DebuggerView state={state} actions={actions} />
}
