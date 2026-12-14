// Figma components "Input" (Default / Focus / Filled / Error / Disabled), "Dropdown", "Radio", "Checkbox".
import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface FieldProps { label?: string; error?: string; helper?: string; }

export function TextField({ label, error, helper, className = '', ...rest }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      {label && <label className="label" htmlFor={id}>{label}</label>}
      <input id={id} className="input" aria-invalid={!!error} {...rest} />
      {(error || helper) && <span className="helper" role={error ? 'alert' : undefined}>{error || helper}</span>}
    </div>
  );
}

export function TextArea({ label, error, helper, ...rest }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      {label && <label className="label" htmlFor={id}>{label}</label>}
      <textarea id={id} className="textarea" aria-invalid={!!error} {...rest} />
      {(error || helper) && <span className="helper">{error || helper}</span>}
    </div>
  );
}

export function SelectField({ label, options, ...rest }: FieldProps & SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[] }) {
  const id = useId();
  return (
    <div className="field">
      {label && <label className="label" htmlFor={id}>{label}</label>}
      <select id={id} className="select" {...rest}>
        {options.map(o => typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export function RadioGroup<T extends string>({ label, name, value, options, onChange }: { label: string; name: string; value: T; options: T[]; onChange: (v: T) => void }) {
  return (
    <div className="field">
      <span className="label">{label}</span>
      <div className="radios" role="radiogroup" aria-label={label}>
        {options.map(o => (
          <label key={o} className="radio">
            <input type="radio" name={name} value={o} checked={value === o} onChange={() => onChange(o)} /> {o}
          </label>
        ))}
      </div>
    </div>
  );
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className={`checkbox ${checked ? 'done' : ''}`}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>{children}</span>
    </label>
  );
}
