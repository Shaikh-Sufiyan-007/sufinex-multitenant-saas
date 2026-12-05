import React from 'react';
import { motion } from 'motion/react';

const SEGMENTS = 20;

/**
 * Scene 01 — Full-screen cinematic loading screen.
 * Displays real asset-loading progress (tabular-nums 1..100%), stage text,
 * segmented Minecraft-style block bar, and smoothly shifts toward Scene 02 sky blue.
 */
export default function LoadingScreen({ progress = 1, stageLabel = 'Loading world', exiting = false }) {
  const clamped = Math.max(1, Math.min(100, Math.round(progress)));
  const filledSegments = Math.round((clamped / 100) * SEGMENTS);
  const skyShift = Math.max(0, Math.min(1, (clamped - 60) / 40));

  return (
    <motion.div
      initial={{ opacity: 1, scale: 1 }}
      animate={{
        opacity: exiting ? 0 : 1,
        scale: exiting ? 1.04 : 1,
      }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: `linear-gradient(180deg,
          color-mix(in srgb, #080F1E ${Math.round((1 - skyShift) * 100)}%, #7ABBE8 ${Math.round(skyShift * 100)}%) 0%,
          color-mix(in srgb, #101D33 ${Math.round((1 - skyShift) * 100)}%, #B9E1FA ${Math.round(skyShift * 100)}%) 100%)`,
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 select-none"
      role="status"
      aria-label={`Loading ${clamped}% — ${stageLabel}`}
    >
      {/* Small brand wordmark */}
      <div className="absolute top-7 left-6 sm:left-12 flex items-center gap-2.5">
        <span className="inline-block h-3.5 w-3.5 rounded-[3px] bg-electric shadow-[0_0_16px_rgba(23,107,255,0.75)]" />
        <span className="font-sfDisplay text-xs font-semibold tracking-[0.38em] text-snow">
          SUFI<span className="text-ice">NEX</span>
        </span>
      </div>

      {/* Large tabular-nums counter */}
      <div className="flex flex-col items-center text-center">
        <div
          className={`font-sfDisplay text-[clamp(4.75rem,15vw,10.5rem)] font-semibold leading-none tracking-[-0.06em] tabular-nums transition-colors duration-300 ${
            skyShift > 0.65 ? 'text-midnight' : 'text-snow'
          }`}
        >
          {clamped}
          <span className="ml-1 text-[0.26em] font-medium text-electric align-top">%</span>
        </div>

        {/* Segmented voxel-inspired progress bar */}
        <div
          className="mt-7 flex w-[min(420px,78vw)] gap-1.5 rounded-md border border-white/15 bg-midnight/40 p-1.5 backdrop-blur-md"
          aria-hidden="true"
        >
          {Array.from({ length: SEGMENTS }, (_, idx) => {
            const active = idx < filledSegments;
            return (
              <div
                key={idx}
                className={`h-2.5 flex-1 rounded-[2px] transition-all duration-150 ${
                  active
                    ? 'bg-gradient-to-t from-electric to-ice shadow-[0_0_10px_rgba(67,185,255,0.55)]'
                    : 'bg-white/10'
                }`}
              />
            );
          })}
        </div>

        {/* Dynamic loading stage text */}
        <p
          className={`mt-4 font-sfBody text-xs font-medium uppercase tracking-[0.24em] transition-colors duration-300 ${
            skyShift > 0.65 ? 'text-midnight/80' : 'text-silver'
          }`}
        >
          {stageLabel}
        </p>
      </div>
    </motion.div>
  );
}

