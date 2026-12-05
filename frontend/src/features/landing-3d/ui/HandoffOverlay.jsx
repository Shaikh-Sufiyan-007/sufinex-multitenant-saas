import React from 'react';
import { motion } from 'motion/react';

/**
 * Scene 09 FLIP-style handoff overlay.
 * Starts at the exact 2D projected rectangle of the Developer's 3D laptop screen,
 * matches the application dark surface (#080F1E), and expands smoothly to 100% viewport
 * before navigating to the real /dashboard or /login route.
 */
export default function HandoffOverlay({ active, startRect, onComplete }) {
  if (!active || !startRect) return null;

  return (
    <motion.div
      initial={{
        left: startRect.left,
        top: startRect.top,
        width: startRect.width,
        height: startRect.height,
        borderRadius: 10,
        opacity: 0.92,
      }}
      animate={{
        left: 0,
        top: 0,
        width: '100vw',
        height: '100vh',
        borderRadius: 0,
        opacity: 1,
      }}
      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={onComplete}
      className="fixed z-50 flex flex-col items-center justify-center bg-midnight border border-ice/40 shadow-[0_0_60px_rgba(23,107,255,0.45)] overflow-hidden"
      aria-hidden="true"
    >
      <div className="flex items-center gap-3">
        <span className="h-5 w-5 rounded-[4px] bg-electric shadow-[0_0_24px_rgba(67,185,255,0.85)]" />
        <span className="font-sfDisplay text-lg sm:text-2xl font-semibold tracking-[0.38em] text-snow">
          SUFI<span className="text-ice">NEX</span>
        </span>
      </div>
      <p className="mt-3 font-sfBody text-xs uppercase tracking-[0.22em] text-ice">
        Entering workspace
      </p>
    </motion.div>
  );
}

