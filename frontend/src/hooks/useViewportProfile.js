import { useEffect, useState } from 'react';

function subscribe(selector, onChange) {
  const mq = window.matchMedia(selector);
  const handler = (event) => onChange(event.matches);
  mq.addEventListener('change', handler);
  onChange(mq.matches);
  return () => mq.removeEventListener('change', handler);
}

export function useMediaQuery(selector) {
  const [matches, setMatches] = useState(false);

  useEffect(() => subscribe(selector, setMatches), [selector]);

  return matches;
}

export function usePrefersReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/**
 * Coarse quality tiers drive asset counts, shadows and particle density.
 * Desktop stays the primary target; small screens shed the most expensive work.
 */
export function useViewportTier() {
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1279px)');

  if (isMobile) return 'mobile';
  if (isTablet) return 'tablet';
  return 'desktop';
}

export function useWebGLSupport() {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setSupported(Boolean(gl && typeof gl.getParameter === 'function'));
    } catch {
      setSupported(false);
    }
  }, []);

  return supported;
}
