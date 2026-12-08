import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

const HEADLINE = 'One Platform. Every Team. Infinite Possibilities.';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 22, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
  },
};

const HeroContent = ({ reducedMotion = false }) => {
  const words = HEADLINE.split(' ');
  // Two visual lines: "One Platform. Every Team." / "Infinite Possibilities."
  const splitAt = 6;
  const lineOne = words.slice(0, splitAt);
  const lineTwo = words.slice(splitAt);

  return (
    <motion.div
      variants={container}
      initial={reducedMotion ? 'show' : 'hidden'}
      animate="show"
      className="pointer-events-auto flex w-full flex-col items-start gap-6"
    >
      <motion.div variants={item} className="flex items-center gap-3">
        <span className="h-px w-9 bg-[var(--mwd-ice)]/70" />
        <span className="sf-eyebrow">Enterprise Multi-Tenant SaaS</span>
      </motion.div>

      <motion.h1
        variants={item}
        className="sf-display text-[2.55rem] leading-[1.03] font-semibold text-[var(--mwd-white)] sm:text-[3.4rem] lg:text-[3.05rem] xl:text-[4rem]"
      >
        <span className="block">
          {lineOne.map((word) => (
            <span key={word} className="inline-block">
              {word}
              {'\u00A0'}
            </span>
          ))}
        </span>
        <span className="sf-text-gradient block">
          {lineTwo.map((word) => (
            <span key={word} className="inline-block">
              {word}
              {'\u00A0'}
            </span>
          ))}
        </span>
      </motion.h1>

      <motion.p
        variants={item}
        className="max-w-[30rem] text-[0.98rem] leading-[1.72] text-[var(--mwd-silver)] sm:text-[1.04rem]"
      >
        Manage your organization, teams, projects, and everyday work through one
        secure and intelligent multi-tenant workspace.
      </motion.p>

      <motion.div variants={item} className="mt-1 flex flex-wrap items-center gap-3.5">
        <a
          href="#tour"
          className="sf-display group inline-flex items-center gap-2.5 rounded-full bg-[var(--mwd-electric)] px-7 py-3.5 text-[0.88rem] font-medium tracking-[0.03em] text-white shadow-[0_22px_50px_-22px_rgba(23,107,255,0.95)] transition-colors hover:bg-[#2f7bff]"
        >
          Explore Sufinex
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="transition-transform duration-300 group-hover:translate-y-0.5">
            <path d="M8 2.5v11M3.5 9.5L8 14l4.5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
        <Link
          to="/register"
          className="sf-display inline-flex items-center rounded-full border border-[var(--mwd-hairline-strong)] px-7 py-3.5 text-[0.88rem] tracking-[0.03em] text-[var(--mwd-white)] transition-colors hover:border-[var(--mwd-ice)] hover:text-[var(--mwd-ice)]"
        >
          Get Started
        </Link>
      </motion.div>

      <motion.div variants={item} className="mt-6 flex items-center gap-4 text-[var(--mwd-silver)]/75">
        <span className="sf-display text-[0.66rem] tracking-[0.3em] uppercase">
          Scroll to enter
        </span>
        <span className="relative h-9 w-px overflow-hidden bg-[var(--mwd-hairline)]">
          <span className="sf-scroll-cue absolute inset-x-0 top-0 h-4 bg-[var(--mwd-ice)]" />
        </span>
      </motion.div>
    </motion.div>
  );
};

export default HeroContent;
