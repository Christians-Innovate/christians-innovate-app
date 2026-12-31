import React from 'react';
import CheckboxRow from '../CheckboxRow/CheckboxRow';
import FieldLayout from '../FieldLayout/FieldLayout';

interface CheckboxOption {
  label: string;
  value: string;
  description?: string;
}

interface CheckboxGroupProps {
  label: string;
  options: CheckboxOption[];
  value: string[];
  onChange: (newValue: string[]) => void;
  error?: string | null;
}

/**
 * @function CheckboxGroup
 * @description Manages a group of checkboxes with optional descriptions.
 *              Uses FieldLayout with isGroup={true} for semantic fieldset/legend.
 */
const CheckboxGroup: React.FC<CheckboxGroupProps> = ({ label, options, value, onChange, error }) => {
  const handleToggle = (optionValue: string) => {
    const newValue = value.includes(optionValue)
      ? value.filter((v) => v !== optionValue)
      : [...value, optionValue];
    onChange(newValue);
  };

  return (
    <FieldLayout
      label={label}
      error={error}
      isGroup={true} // Pillar: A11y - Triggers fieldset/legend rendering for groups
      renderInput={() => (
        <div className="flex flex-col">
          {options.map((option) => (
            <CheckboxRow
              key={option.value}
              id={option.value}
              label={option.label}
              description={option.description}
              checked={value.includes(option.value)}
              onChange={() => handleToggle(option.value)}
            />
          ))}
        </div>
      )}
    />
  );
};

export default CheckboxGroup;
