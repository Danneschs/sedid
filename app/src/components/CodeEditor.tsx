import type { Ref } from 'react'
import s from './CodeEditor.module.css'

type CodeEditorProps = {
  label: string
  value: string
  onChange?: (value: string) => void
  errorLine?: number
  placeholder?: string
  /** Fill the rest of the parent's (zone's) height. */
  grow?: boolean
  ref?: Ref<HTMLTextAreaElement>
}

/** Editor: line numbers in a margin without a divider, error line in red, field on a sunken surface. */
export function CodeEditor({ label, value, onChange, errorLine, placeholder, grow, ref }: CodeEditorProps) {
  const count = value.split('\n').length
  return (
    <div className={`${s.editor} ${grow ? s.grow : ''}`}>
      <div className={s.gutter} aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={i + 1 === errorLine ? s.error : undefined}>{i + 1}</span>
        ))}
      </div>
      <textarea
        ref={ref}
        className={s.area}
        aria-label={label}
        aria-invalid={errorLine ? true : undefined}
        value={value}
        readOnly={!onChange}
        onChange={e => onChange?.(e.target.value)}
        placeholder={placeholder}
        rows={Math.max(count, 4)}
        spellCheck={false}
      />
    </div>
  )
}
