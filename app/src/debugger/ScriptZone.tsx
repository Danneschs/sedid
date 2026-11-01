import { useRef, type RefObject } from 'react'
import { CodeEditor } from '../components/CodeEditor'
import { Button, IconButton, Tabs } from '../components/Controls'
import { Stack } from '../components/Layout'
import { EmptyNote, ItemList } from '../components/List'
import { Message } from '../components/Message'
import { Panel } from '../components/Panel'
import { cs } from '../cs'
import { choices } from './choices'
import type { ViewProps, ZoneProps } from './types'

const modes = choices(cs.scriptModes)

/** Script zone: text, entry to the puzzle, recipes and saved scripts. */
export function ScriptZone({ state, actions, headProps }: ZoneProps) {
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const error = state.scriptError
  const editorShown = state.scriptMode === 'text' || state.scriptMode === 'blocks'

  return (
    <Panel
      title={cs.zones.script}
      collapsed={state.layout.collapsed.script}
      onToggle={() => actions.toggleZone('script')}
      headProps={headProps}
      dragHint={cs.layout.dragZone}
      extras={<Tabs label={cs.scriptModeLabel} options={modes} value={state.scriptMode} onChange={actions.setScriptMode} />}
    >
      <Stack gap={12} grow>
        {error && (
          <Message
            kind="error"
            action={editorShown && <Button onClick={() => focusLine(editorRef, error.line)}>{cs.script.gotoLine}</Button>}
          >
            {cs.script.errorAt(error.line, error.message)}
          </Message>
        )}
        <ScriptBody state={state} actions={actions} editorRef={editorRef} />
      </Stack>
    </Panel>
  )
}

function ScriptBody({ state, actions, editorRef }: ViewProps & { editorRef: RefObject<HTMLTextAreaElement | null> }) {
  const editor = (
    <CodeEditor
      ref={editorRef}
      label={cs.zones.script}
      value={state.script}
      onChange={actions.setScript}
      errorLine={state.scriptError?.line}
      placeholder={cs.script.placeholder}
      grow
    />
  )

  switch (state.scriptMode) {
    case 'text':
      return editor
    case 'blocks':
      // The script text stays visible so the user learns the syntax.
      return (
        <>
          <div>
            <Button variant="primary" icon="puzzle" onClick={actions.openPuzzle}>{cs.script.openPuzzle}</Button>
          </div>
          {editor}
        </>
      )
    case 'recipes':
      return state.recipes.length ? (
        <ItemList
          items={state.recipes.map(r => ({ id: r.id, title: r.title, detail: r.script }))}
          action={item => (
            <Button aria-label={`${cs.script.insertRecipe}: ${item.title}`} onClick={() => actions.insertRecipe(item.id)}>
              {cs.script.insertRecipe}
            </Button>
          )}
        />
      ) : (
        <EmptyNote>{cs.script.noRecipes}</EmptyNote>
      )
    case 'library':
      return (
        <>
          <div>
            <Button icon="save" onClick={actions.saveScript}>{cs.script.saveScript}</Button>
          </div>
          {state.library.length ? (
            <ItemList
              items={state.library.map(l => ({ id: l.id, title: l.title, detail: l.script }))}
              action={item => (
                <>
                  <Button aria-label={`${cs.script.loadScript}: ${item.title}`} onClick={() => actions.loadScript(item.id)}>
                    {cs.script.loadScript}
                  </Button>
                  <IconButton icon="trash" label={`${cs.script.removeScript}: ${item.title}`} onClick={() => actions.removeScript(item.id)} />
                </>
              )}
            />
          ) : (
            <EmptyNote>{cs.script.emptyLibrary}</EmptyNote>
          )}
        </>
      )
  }
}

/** Moves the editor caret to the start of a line (numbered from 1). Purely a view concern, the logic doesn't know about it. */
function focusLine(ref: RefObject<HTMLTextAreaElement | null>, line: number) {
  const area = ref.current
  if (!area) return
  const before = area.value.split('\n').slice(0, line - 1)
  const offset = before.join('\n').length + (before.length ? 1 : 0)
  area.focus()
  area.setSelectionRange(offset, offset)
}
