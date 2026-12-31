import React from 'react';

interface CheckboxRowProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: React.ReactNode;
  description?: React.ReactNode;
}

/** A checkbox you can switch by pressing anywhere on its row. */
const CheckboxRow = ({ label, description, id, className = '', ...input }: CheckboxRowProps) => {
  const generatedId = React.useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  return (
    <label
      htmlFor={inputId}
      className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-control py-2.5 has-disabled:cursor-not-allowed has-disabled:text-ink-muted ${className}`}
    >
      <input
        {...input}
        id={inputId}
        type="checkbox"
        aria-describedby={description ? descriptionId : undefined}
        aria-labelledby={`${inputId}-label`}
        className="mt-0.5 h-5 w-5 shrink-0 accent-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <span className="min-w-0">
        <span id={`${inputId}-label`} className="block font-semibold">
          {label}
        </span>
        {description && (
          <span id={descriptionId} className="block text-ink-muted">
            {description}
          </span>
        )}
      </span>
    </label>
  );
};

export default CheckboxRow;
