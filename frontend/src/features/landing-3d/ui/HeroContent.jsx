import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { LANDING_COPY } from '../config/scenes';

/**
 * Scene 03 right-side hero content (stacked/bottom-anchored cleanly on mobile).
 * Entry uses Motion stagger; scroll-out in Scene 04 fades and disables pointer-events
 * synchronously with progress.
 */
export default function HeroContent({ progress = 0, revealed = true, onExplore, reducedMotion = false }) {
  // Smooth scroll-linked fade out across 0..0.065
  const fadeT = Math.max(0, Math.min(1, progress / 0.062));
  const opacity = 1 - fadeT;
  const translateY = -fadeT * 36;
  const interactive = revealed && opacity > 0.12;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: reducedMotion ? 0 : 0.08,
        delayChildren: reducedMotion ? 0 : 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: reducedMotion ? 0 : 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reducedMotion ? 0.01 : 0.55, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <>
      <section
        aria-label="Platform Overview"
        style={{
          opacity: revealed ? opacity : 0,
          transform: `translate3d(0, ${translateY}px, 0)`,
          pointerEvents: interactive ? 'auto' : 'none',
        }}
        className="fixed z-20 right-4 left-4 bottom-12 md:bottom-auto md:top-1/2 md:left-auto md:right-[clamp(24px,6vw,108px)] md:w-[min(540px,46vw)] md:-translate-y-1/2 rounded-3xl border border-white/10 bg-midnight/60 p-6 sm:p-8 backdrop-blur-xl shadow-sfCard transition-none"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={revealed ? 'visible' : 'hidden'}
        >
          <motion.span
            variants={itemVariants}
            className="inline-flex items-center gap-2 rounded-full border border-ice/30 bg-electric/15 px-3 py-1 font-sfDisplay text-[11px] font-semibold uppercase tracking-[0.2em] text-ice"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-ice" />
            {LANDING_COPY.eyebrow}
          </motion.span>

          <motion.h1
            variants={itemVariants}
            className="mt-4 font-sfDisplay text-3xl sm:text-4xl lg:text-[2.95rem] font-semibold leading-[1.06] tracking-[-0.035em] text-snow"
          >
            {LANDING_COPY.headline}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-4 font-sfBody text-sm sm:text-[15.5px] leading-relaxed text-silver"
          >
            {LANDING_COPY.description}
          </motion.p>

          <motion.div variants={itemVariants} className="mt-6 flex flex-wrap items-center gap-3">
            <motion.div whileHover={reducedMotion ? undefined : { y: -1 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-full bg-electric px-6 py-3 font-sfBody text-sm font-semibold text-snow shadow-sfGlow transition hover:bg-brand-500 focus:outline-none focus:ring-2 focus:ring-ice focus:ring-offset-2 focus:ring-offset-midnight"
              >
                Get Started
                <span aria-hidden="true">↗</span>
              </Link>
            </motion.div>

            <motion.button
              type="button"
              onClick={onExplore}
              whileHover={reducedMotion ? undefined : { y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-midnight-deep/75 px-6 py-3 font-sfBody text-sm font-semibold text-snow transition hover:border-ice/50 hover:bg-midnight-deep focus:outline-none focus:ring-2 focus:ring-ice focus:ring-offset-2 focus:ring-offset-midnight"
            >
              Explore Platform
              <span aria-hidden="true">↓</span>
            </motion.button>
          </motion.div>

          <motion.ul
            variants={itemVariants}
            className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-xs font-medium text-silver"
          >
            {LANDING_COPY.trustPoints.map((point) => (
              <li key={point} className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-[2px] bg-ice" aria-hidden="true" />
                {point}
              </li>
            ))}
          </motion.ul>
        </motion.div>
      </section>

      {/* Subtle Scroll to explore hint — fades away on first scroll */}
      <div
        style={{ opacity: revealed ? Math.max(0, 1 - progress * 45) : 0 }}
        className="pointer-events-none fixed bottom-6 left-1/2 z-20 -translate-x-1/2 hidden md:flex items-center gap-2 rounded-full border border-white/15 bg-midnight/70 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-silver backdrop-blur-md"
        aria-hidden="true"
      >
        <span>Scroll to explore</span>
        <span className="animate-bounce text-ice">↓</span>
      </div>
    </>
  );
}

