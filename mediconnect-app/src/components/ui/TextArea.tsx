import type { TextareaHTMLAttributes } from 'react';

type Props = {
  label?: string;
  rows?: number;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;

export function TextArea({ label, id, className, rows = 4, ...rest }: Props) {
  const textareaId = id ?? rest.name;
  return (
    <label className={`field ${className ?? ''}`}>
      {label ? <span className="field__label">{label}</span> : null}
      <textarea id={textareaId} className="field__textarea" rows={rows} {...rest} />
    </label>
  );
}

