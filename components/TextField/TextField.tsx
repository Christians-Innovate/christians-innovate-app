import React from 'react';
import FieldLayout, { fieldClasses } from '../FieldLayout/FieldLayout';

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'onKeyDown' | 'onFocus' | 'onBlur'> {
  label: React.ReactNode;
  /** Keeps the label for screen readers only, e.g. for a search box. */
  labelHidden?: boolean;
  hint?: React.ReactNode;
  error?: string | null;
  /** Renders a textarea instead of a single-line input. */
  multiline?: boolean;
  rows?: number;
  onChange?: (event: React.ChangeEvent<FieldElement>) => void;
  onKeyDown?: (event: React.KeyboardEvent<FieldElement>) => void;
}

/** Any field you type into, including dates and searches. */
const TextField = ({ label, labelHidden, hint, error, multiline, rows = 3, className = '', id, ...input }: TextFieldProps) => (
  <FieldLayout
    label={label}
    labelHidden={labelHidden}
    hint={hint}
    error={error}
    inputId={id}
    renderInput={({ id: fieldId, 'aria-invalid': invalid, 'aria-describedby': describedBy }) => {
      const shared = {
        id: fieldId,
        'aria-invalid': invalid,
        'aria-describedby': describedBy,
        className: `${fieldClasses} ${className}`,
      };
      return multiline ? (
        <textarea rows={rows} {...(input as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} {...shared} />
      ) : (
        <input type="text" {...input} {...shared} />
      );
    }}
  />
);

export default TextField;
