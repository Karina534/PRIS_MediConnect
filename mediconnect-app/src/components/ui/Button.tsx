import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Props = {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
} & ButtonHTMLAttributes<HTMLButtonElement>;

export function Button({ children, variant = 'primary', className, ...rest }: Props) {
  return (
    <button
      {...rest}
      className={`btn btn--${variant}${className ? ` ${className}` : ''}`}
      type={rest.type ?? 'button'}
    >
      {children}
    </button>
  );
}

