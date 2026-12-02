import { useEffect, useState } from 'react';

function subscribeMedia(query, onChange) {
  const mq = window.matchMedia(query);
  const handler = (event) => onChange(event.matches);
  mq.addEventListener('change', handler);
  onChange(mq.matches);
  return () => mq.removeEventListener('change', handler);
}

/**
 * Detects device tier ('desktop' | 'tablet' | 'mobile'), reduced-motion preference,
 * and WebGL support so the 3D experience adapts quality or renders FallbackLanding.
 */
export default function useDeviceProfile(initialTier, initialReducedMotion) {
  const [isMobile, setIsMobile] = useState(initialTier === 'mobile');
  const [isTablet, setIsTablet] = useState(initialTier === 'tablet');
  const [reducedMotion, setReducedMotion] = useState(Boolean(initialReducedMotion));
  const [webGLSupported, setWebGLSupported] = useState(true);
  const [qualityTier, setQualityTier] = useState('high');

  useEffect(() => {
    const unsubMobile = subscribeMedia('(max-width: 767px)', setIsMobile);
    const unsubTablet = subscribeMedia('(min-width: 768px) and (max-width: 1279px)', setIsTablet);
    const unsubMotion = subscribeMedia('(prefers-reduced-motion: reduce)', setReducedMotion);

    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setWebGLSupported(Boolean(gl && typeof gl.getParameter === 'function'));
    } catch {
      setWebGLSupported(false);
    }

    return () => {
      unsubMobile();
      unsubTablet();
      unsubMotion();
    };
  }, []);

  const deviceTier = isMobile ? 'mobile' : isTablet ? 'tablet' : 'desktop';

  return {
    deviceTier,
    reducedMotion,
    webGLSupported,
    qualityTier,
    setQualityTier,
    canRun3D: webGLSupported && !reducedMotion,
  };
}

