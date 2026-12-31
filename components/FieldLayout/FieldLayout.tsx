import React from 'react';

/**
 * Props injected into the renderInput function.
 * @interface InjectedInputProps
 */
export interface InjectedInputProps {
  id: string;
  'aria-invalid': boolean;
  'aria-describedby'?: string;
  /** Tailwind classes to apply when the field is in an error state */
  errorClassName: string;
}

/** The look shared by every text box, select and date field. Errors show through `aria-invalid`. */
export const fieldClasses =
  'min-h-11 w-full min-w-0 rounded-control border border-rule-strong bg-surface px-3 py-2.5 text-base text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-page disabled:text-ink-muted aria-invalid:border-danger';

/**
 * @interface FieldLayoutProps
 * @property {(props: InjectedInputProps) => React.ReactNode} renderInput - A function that returns the input element, receiving accessibility and styling props.
 * @property {React.ReactNode} [children] - Additional content to render within the field's visual grouping (e.g., selected tags for a TagInput).
 * @property {string} [label] - The label text for the input field.
 * @property {string} [inputId] - The ID of the input element, used to link with the label.
 * @property {string | null | undefined} [error] - An error message to display for the field.
 * @property {boolean} [isGroup] - If true, renders as a fieldset/legend for accessibility (e.g., checkbox groups).
 */
interface FieldLayoutProps {
  renderInput: (props: InjectedInputProps) => React.ReactNode;
  children?: React.ReactNode;
  label?: React.ReactNode;
  /** Keeps the label for screen readers only, e.g. for a search box. */
  labelHidden?: boolean;
  /** Help shown below the field until there is an error. */
  hint?: React.ReactNode;
  inputId?: string;
  error?: string | null;
  isGroup?: boolean;
}

/**
 * @function FieldLayout
 * @description A reusable layout component for form fields, providing consistent
 *              labeling, error display, and accessibility attributes.
 * @param {FieldLayoutProps} props - The properties for the FieldLayout component.
 */
const FieldLayout: React.FC<FieldLayoutProps> = ({
  children,
  label,
  labelHidden,
  hint,
  inputId,
  error,
  renderInput,
  isGroup = false,
}) => {
  const generatedId = React.useId();
  const finalId = inputId || generatedId;
  const messageId = `${finalId}-message`;
  const describedBy = error || hint ? messageId : undefined;

  const errorClassName = error ? 'border-danger focus:border-danger focus:ring-danger' : '';

  // Pillar: Maintenance/Type Safety - Polymorphic constants for semantic HTML switching.
  // Capitalizing these allows React to recognize them as components in JSX.
  const Wrapper = (isGroup ? 'fieldset' : 'div') as keyof React.JSX.IntrinsicElements;
  const LabelElement = (isGroup ? 'legend' : 'label') as keyof React.JSX.IntrinsicElements;

  return (
    <Wrapper
      className="flex min-w-0 flex-col gap-1.5"
      {...(isGroup ? {
        'aria-invalid': !!error,
        'aria-describedby': describedBy
      } : {})}
    >
      {label && (
        <LabelElement
          {...(!isGroup ? { htmlFor: finalId } : {})}
          className={labelHidden ? 'sr-only' : 'block text-sm font-semibold text-ink'}
        >
          {label}
        </LabelElement>
      )}
      <div className="relative">
        {renderInput({
          id: finalId,
          'aria-invalid': !!error,
          'aria-describedby': describedBy,
          errorClassName,
        })}
      </div>
      {children}
      {(error || hint) && (
        <p
          id={messageId}
          role={error ? 'alert' : undefined}
          className={`text-sm ${error ? 'font-medium text-danger' : 'text-ink-muted'}`}
        >
          {error || hint}
        </p>
      )}
    </Wrapper>
  );
};

export default FieldLayout;
