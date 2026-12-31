import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'danger';
/** `sm` is still thumb sized on phones. */
export type ButtonSize = 'sm' | 'md';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'border border-rule-strong bg-surface text-ink hover:bg-page',
  quiet: 'text-accent hover:bg-accent-wash',
  danger: 'bg-danger text-white hover:opacity-90',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-3 text-sm sm:min-h-9',
  md: 'min-h-11 px-5 text-base',
};

/** Button styling on its own, for a Next.js <Link> that should look like a button. */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md') {
  return `inline-flex items-center justify-center gap-2 rounded-control text-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${SIZES[size]} ${VARIANTS[variant]}`;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Disables the button and shows this text while work is in progress. */
  pendingLabel?: string | false;
}

const Button = ({
  variant,
  size,
  pendingLabel,
  className = '',
  type = 'button',
  disabled,
  children,
  ...rest
}: ButtonProps) => (
  <button
    {...rest}
    type={type}
    disabled={disabled || !!pendingLabel}
    aria-busy={pendingLabel ? true : undefined}
    className={`${buttonClasses(variant, size)} ${className}`}
  >
    {pendingLabel || children}
  </button>
);

export default Button;
