import React from 'react';
import Button from '@/components/Button/Button';

interface WelcomeStepProps {
  onNext: () => void;
}

/**
 * @function WelcomeStep
 * @description The first step of the onboarding flow.
 */
const WelcomeStep: React.FC<WelcomeStepProps> = ({ onNext }) => {
  return (
    <div className="flex flex-col items-center text-center space-y-6 sm:py-4">
      <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink">Welcome to Christians Innovate</h1>
      <p className="text-lg text-ink-muted max-w-md">
        A few short questions will help other members get to know you.
      </p>
      <Button onClick={onNext} className="w-full">
        Get started
      </Button>
    </div>
  );
};

export default WelcomeStep;