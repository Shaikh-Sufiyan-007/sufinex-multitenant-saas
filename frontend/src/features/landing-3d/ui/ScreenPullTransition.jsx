import React, { forwardRef } from 'react';

/**
 * Scene 02 signature exit helper.
 * Driven imperatively via ref every frame from the projected 3D hand bone coordinates
 * so there are zero React re-renders during the pull animation.
 * Draws the subtle fabric edge shadow & wave where the sky-blue curtain separates from Scene 03.
 */
const ScreenPullTransition = forwardRef(function ScreenPullTransition(_, ref) {
  return (
    <svg
      ref={ref}
      className="pointer-events-none fixed inset-0 z-30 h-full w-full opacity-0"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sfCurtainEdgeShadow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(8,15,30,0.34)" />
          <stop offset="100%" stopColor="rgba(8,15,30,0)" />
        </linearGradient>
      </defs>
      <path data-shadow-path fill="url(#sfCurtainEdgeShadow)" d="" />
    </svg>
  );
});

export default ScreenPullTransition;

