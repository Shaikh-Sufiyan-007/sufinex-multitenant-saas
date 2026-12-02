import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCENES } from '../config/scenes';

gsap.registerPlugin(ScrollTrigger);

/**
 * Owns the single pinned GSAP ScrollTrigger master timeline (scrub: 1).
 * Drives a shared plain-JS progress object with labeled scenes (scene03..scene09)
 * so Three.js reads continuous progress without per-frame React re-renders.
 */
export default function useMasterTimeline({
  enabled,
  pinWrapperRef,
  stickyTargetSelector,
  onProgress,
}) {
  const timelineRef = useRef(null);
  const triggerRef = useRef(null);
  const stateRef = useRef({ progress: 0 });
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    if (!enabled || !pinWrapperRef.current) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
      });

      // Register labeled scene segments across normalized 0..1 duration
      SCENES.forEach((scene, idx) => {
        const sceneLabel = `scene${String(idx + 3).padStart(2, '0')}`;
        tl.addLabel(sceneLabel, scene.start);
      });

      tl.to(stateRef.current, {
        progress: 1,
        duration: 1,
        ease: 'none',
      }, 0);

      timelineRef.current = tl;

      triggerRef.current = ScrollTrigger.create({
        trigger: pinWrapperRef.current,
        start: 'top top',
        end: 'bottom bottom',
        pin: stickyTargetSelector,
        scrub: 1,
        animation: tl,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          stateRef.current.progress = self.progress;
          onProgressRef.current?.(self.progress);
        },
      });
    }, pinWrapperRef);

    return () => {
      ctx.revert();
      timelineRef.current = null;
      triggerRef.current = null;
    };
  }, [enabled, pinWrapperRef, stickyTargetSelector]);

  return { timelineRef, triggerRef, stateRef };
}

