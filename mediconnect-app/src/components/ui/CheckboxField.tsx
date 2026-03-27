import type { InputHTMLAttributes } from 'react';

type Props = {
  label: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>;

export function CheckboxField({ label, checked, onChange, ...rest }: Props) {
  return (
    <label className="checkbox">
      <input type="checkbox" checked={checked} onChange={onChange} {...rest} />
      <span className="checkbox__label">{label}</span>
    </label>
  );
}

