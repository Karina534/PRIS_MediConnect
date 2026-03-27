import type { InputHTMLAttributes } from 'react';

type Props = {
  label?: string;
} & InputHTMLAttributes<HTMLInputElement>;

export function TextInput({ label, id, className, ...rest }: Props) {
  const inputId = id ?? rest.name;
  return (
    <label className={`field ${className ?? ''}`}>
      {label ? <span className="field__label">{label}</span> : null}
      <input id={inputId} className="field__input" {...rest} />
    </label>
  );
}

