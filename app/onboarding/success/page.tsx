'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/Card/Card';
import Cookies from 'js-cookie';
import confetti from 'canvas-confetti';

/**
 * @function SuccessPage
 * @description Dedicated completion page for the onboarding flow.
 * Implements a client-side guardrail based on localStorage to ensure 
 * the user has just completed the onboarding sequence.
 */
export default function SuccessPage() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const status = localStorage.getItem('onboarding_status');
    
    if (status !== 'complete') {
      // Security Guardrail: Bounce back to start if not complete
      router.replace('/onboarding?step=1');
    } else {
      // Pillar: Reliability - Keep tokens until explicit exit to prevent redirect loops
      setIsAuthorized(true);
      // Focus management for A11y
      document.title = "Onboarding Complete - Christians Innovate";

      // Trigger Celebration
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReducedMotion) {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#1f45e0', '#ffb524', '#f08fbd', '#3fa7e8'], // The window glass
          disableForReducedMotion: true
        });
      }
    }
  }, [router]);

  if (!isAuthorized) return null;

  const handleGoToDashboard = () => {
    // Pillar: Security - Final cleanup happens only on explicit exit
    Cookies.remove('sb_success_auth');
    localStorage.removeItem('onboarding_status');

    // Pillar: UX - Replace history entry so user cannot go "Back" to success
    router.replace('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-page p-4">
      <div className="max-w-md w-full">
        <Card>
          <div className="flex flex-col items-center text-center space-y-6 py-6">
            <h1 tabIndex={-1} className="font-title text-4xl tracking-tighter font-extrabold text-ink outline-none">
              Welcome in
            </h1>
            <p className="text-ink-muted">
              Your profile is ready. Start with today&apos;s reading.
            </p>
            <button
              onClick={handleGoToDashboard}
              className="w-full py-3 bg-accent text-white rounded-control font-semibold hover:bg-accent-hover transition-colors"
            >
              Go to today
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}