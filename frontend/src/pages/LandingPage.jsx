import React, { Suspense, lazy } from 'react';
import { usePrefersReducedMotion, useViewportTier } from '../hooks/useViewportProfile';

const LandingExperience = lazy(() => import('../features/landing-3d/LandingExperience'));

export default function LandingPage() {
  const tier = useViewportTier();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <Suspense fallback={<div className="min-h-screen bg-midnight" aria-busy="true" />}>
      <LandingExperience tier={tier} reducedMotion={reducedMotion} />
    </Suspense>
  );
}
