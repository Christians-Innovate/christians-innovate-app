import React from 'react';

interface WelcomeStepProps {
  onNext: () => void;
}

/**
 * @function WelcomeStep
 * @description The first step of the onboarding flow.
 */
const WelcomeStep: React.FC<WelcomeStepProps> = ({ onNext }) => {
  return (
    <div className="flex flex-col items-center text-center space-y-6 py-4">
      <h1 className="font-title text-4xl tracking-tighter font-extrabold text-ink">Welcome to Christians Innovate!</h1>
      <p className="text-lg text-ink-muted max-w-md">
        Let's get to know you better! We'll ask a few questions to help tailor your experience.
      </p>
      <button
        onClick={onNext}
        className="mt-4 w-full px-8 py-3 bg-accent text-white font-semibold rounded-control hover:bg-accent-hover transition-colors focus:ring-4 focus:ring-accent"
      >
        Get Started
      </button>
    </div>
  );
};

export default WelcomeStep;