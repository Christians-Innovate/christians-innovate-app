'use client';

import { useState, type ChangeEvent, type ReactNode } from 'react';
import { Check, Circle, Eye, EyeOff } from 'lucide-react';
import FieldLayout, { fieldClasses } from '../FieldLayout/FieldLayout';
import { PASSWORD_RULES } from '@/utils/password-rules';

interface PasswordFieldProps {
  label: string;
  name?: string;
  hint?: ReactNode;
  error?: string | null;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Lets password managers fill in or suggest the right password. */
  autoComplete: 'current-password' | 'new-password';
  required?: boolean;
  /** Lists what a new password needs, ticking each off as it is met. Needs `value`. */
  showRules?: boolean;
}

const PasswordField = ({ label, hint, error, showRules, value, ...input }: PasswordFieldProps) => {
  const [visible, setVisible] = useState(false);
  const [touched, setTouched] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <FieldLayout
      label={label}
      hint={hint}
      error={error}
      renderInput={({ id, 'aria-invalid': invalid, 'aria-describedby': describedBy }) => (
        <>
          <input
            {...input}
            value={value}
            id={id}
            type={visible ? 'text' : 'password'}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            onFocus={() => setTouched(true)}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            className={`${fieldClasses} pr-12`}
          />
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
            className="absolute top-1/2 right-0 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-control text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          >
            <Icon aria-hidden="true" className="h-5 w-5" />
          </button>
        </>
      )}
    >
      {showRules && (touched || value) && (
        <ul className="space-y-1 rounded-control bg-page p-3 text-sm">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(value ?? '');
            const RuleIcon = met ? Check : Circle;
            return (
              <li key={rule.label} className={`flex items-center gap-2 ${met ? 'font-semibold text-success' : 'text-ink-muted'}`}>
                <RuleIcon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                {rule.label}
                {met && <span className="sr-only">, done</span>}
              </li>
            );
          })}
        </ul>
      )}
    </FieldLayout>
  );
};

export default PasswordField;
