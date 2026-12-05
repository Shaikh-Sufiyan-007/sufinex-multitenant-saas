import React from 'react';
import { motion } from 'motion/react';

/**
 * Scene 02 — Centered typewriter greeting above the Minecraft character.
 * Replaces "Hello...." in the exact same spot with "Welcome to our platform"
 * and provides an accessible Skip Intro button.
 */
export default function IntroGreeting({ text, showCursor, announcement, visible, onSkip }) {
  if (!visible) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-between py-12 px-6">
      {/* Centered greeting pill positioned cleanly above the character's head */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.35 }}
        className="mt-4 sm:mt-8 flex min-h-[54px] items-center justify-center rounded-2xl border border-white/45 bg-white/65 px-6 py-3 shadow-[0_12px_36px_-16px_rgba(8,15,30,0.28)] backdrop-blur-md"
      >
        <p className="font-sfDisplay text-lg sm:text-2xl font-semibold tracking-tight text-midnight">
          <span>{text}</span>
          {showCursor && (
            <span
              className="ml-1 inline-block h-[1.05em] w-[2.5px] translate-y-[2px] bg-electric animate-pulse"
              aria-hidden="true"
            />
          )}
        </p>
      </motion.div>

      {/* Screen-reader live announcement once per complete phrase */}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>

      {/* Bottom corner Skip Intro button */}
      <div className="pointer-events-auto flex w-full max-w-6xl justify-end">
        <button
          type="button"
          onClick={onSkip}
          className="rounded-full border border-midnight/20 bg-white/75 px-4 py-2 font-sfBody text-xs font-semibold tracking-wide text-midnight shadow-sm backdrop-blur-md transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-electric"
        >
          Skip intro →
        </button>
      </div>
    </div>
  );
}

