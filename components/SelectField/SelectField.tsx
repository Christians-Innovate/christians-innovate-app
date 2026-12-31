import React from 'react';
import FieldLayout, { fieldClasses } from '../FieldLayout/FieldLayout';

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: React.ReactNode;
  /** Keeps the label for screen readers only, e.g. for a filter. */
  labelHidden?: boolean;
  hint?: React.ReactNode;
  error?: string | null;
}

/** One choice from a list. Pass `<option>`s as children. Uses the phone's own picker. */
const SelectField = ({ label, labelHidden, hint, error, className = '', id, children, ...select }: SelectFieldProps) => (
  <FieldLayout
    label={label}
    labelHidden={labelHidden}
    hint={hint}
    error={error}
    inputId={id}
    renderInput={({ id: fieldId, 'aria-invalid': invalid, 'aria-describedby': describedBy }) => (
      <select
        {...select}
        id={fieldId}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className={`${fieldClasses} ${className}`}
      >
        {children}
      </select>
    )}
  />
);

export default SelectField;
