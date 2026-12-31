'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import Button from '../Button/Button';

interface SubmitButtonProps {
  children: ReactNode;
  pendingLabel: string;
  className?: string;
}

/** Sends the `<form action={…}>` around it, and shows that it is working. */
const SubmitButton = ({ children, pendingLabel, className }: SubmitButtonProps) => {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" pendingLabel={pending && pendingLabel} className={className}>
      {children}
    </Button>
  );
};

export default SubmitButton;
