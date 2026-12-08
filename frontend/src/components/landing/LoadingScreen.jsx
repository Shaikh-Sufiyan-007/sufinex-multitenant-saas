import React from 'react';
import { AnimatePresence, motion } from 'motion/react';

const Wordmark = () => (
  <div className="sf-display flex items-baseline gap-[0.14em] text-[1.05rem] font-semibold tracking-[0.5em] text-[var(--mwd-white)]">
    SUFI
    <span className="text-[var(--mwd-ice)]">NEX</span>
  </div>
);

/**
 * Gate for the cinematic reveal. `progress` is driven by real readiness
 * signals (WebGL context, first rendered frame), never by a pretend timer —
 * the only delay is the short minimum display so the bar cannot flash.
 */
const LoadingScreen = ({ progress = 0, ready = false, failed = false }) => {
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);

  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          key="sf-loading"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[var(--mwd-navy)]"
          role="status"
          aria-live="polite"
        >
          <div className="relative flex flex-col items-center gap-7 px-8">
            <div className="relative">
              <Wordmark />
              <span className="sf-edge-travel pointer-events-none absolute -bottom-2 left-0 right-0 h-px opacity-70" />
            </div>

            <div className="h-[2px] w-52 overflow-hidden rounded-full bg-[var(--mwd-hairline)]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[var(--mwd-electric)] to-[var(--mwd-ice)] transition-[width] duration-300 ease-out"
                style={{ width: `${pct}%` }}
              />
            </div>

            <p className="text-[0.72rem] tracking-[0.2em] text-[var(--mwd-silver)] uppercase">
              {failed
                ? 'Preparing a simplified workspace…'
                : 'Preparing your workspace…'}
            </p>
            <span className="sf-sr-only">{pct}% loaded</span>
          </div>

          <div className="pointer-events-none absolute inset-0 opacity-[0.5]">
            <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(23,107,255,0.16),transparent_62%)]" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default LoadingScreen;
