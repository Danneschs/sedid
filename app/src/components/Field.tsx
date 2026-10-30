import { useId } from 'react'
import type { ChoiceProps } from './Controls'
import s from './Field.module.css'

type FieldProps = {
  label: string
  value: string
  onChange?: (value: string) => void
  mono?: boolean
  hint?: string
}

/** Pole s viditelným popiskem nad sebou (nikdy jen placeholder). */
export function Field({ label, value, onChange, mono, hint }: FieldProps) {
  const id = useId()
  return (
    <div className={s.field}>
      <label htmlFor={id} className={s.label}>{label}</label>
      <input
        id={id}
        className={`${s.input} ${mono ? s.mono : ''}`}
        value={value}
        readOnly={!onChange}
        onChange={e => onChange?.(e.target.value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        spellCheck={false}
      />
      {hint && <p id={`${id}-hint`} className={s.hint}>{hint}</p>}
    </div>
  )
}

/** Volba jedné z možností jako pilulky (aktivní tmavá). Skutečné radio inputy. */
export function ChoicePills<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  const name = useId()
  return (
    <fieldset className={s.choice}>
      <legend className={s.label}>{label}</legend>
      <div className={s.pills}>
        {options.map(o => (
          <label key={o.value} className={s.pill}>
            <input
              type="radio"
              name={name}
              checked={o.value === value}
              readOnly={!onChange}
              onChange={() => onChange?.(o.value)}
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
