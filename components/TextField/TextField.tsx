import React from 'react';

interface TextFieldProps {
  label: string;
  hint?: string;
  error?: string | null;
  /** Renders a textarea instead of a single-line input. */
  multiline?: boolean;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number';
  value?: string;
  defaultValue?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
  placeholder?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

const TextField = ({ label, hint, error, multiline, type = 'text', ...input }: TextFieldProps) => {
  const id = React.useId();
  const messageId = `${id}-message`;
  const message = error || hint;

  const shared = {
    ...input,
    id,
    'aria-invalid': !!error,
    'aria-describedby': message ? messageId : undefined,
    className: `w-full rounded-control border bg-surface px-3 py-2.5 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${
      error ? 'border-danger' : 'border-rule-strong'
    }`,
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {multiline ? <textarea rows={3} {...shared} /> : <input type={type} {...shared} />}
      {message && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={`text-sm ${error ? 'font-medium text-danger' : 'text-ink-muted'}`}
        >
          {message}
        </p>
      )}
    </div>
  );
};

export default TextField;
