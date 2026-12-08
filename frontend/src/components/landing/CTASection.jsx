import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

/**
 * Abstract storey outline rather than a second WebGL context — the tour's
 * canvas is the only one the page owns.
 */
const TowerAccent = () => (
  <svg
    viewBox="0 0 220 260"
    className="h-full w-full"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="sf-tower-edge" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#43B9FF" stopOpacity="0.85" />
        <stop offset="60%" stopColor="#176BFF" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#B9C7D9" stopOpacity="0.12" />
      </linearGradient>
    </defs>
    <g stroke="url(#sf-tower-edge)" strokeWidth="1" strokeLinejoin="round">
      <path d="M62 246V92l58-34 58 34v154" />
      <path d="M62 92l58 32 58-32" />
      {Array.from({ length: 7 }).map((_, row) => (
        <g key={row}>
          <path d={`M62 ${114 + row * 19}h116`} opacity={0.32} />
          {Array.from({ length: 5 }).map((__, col) => (
            <rect
              key={col}
              x={71 + col * 21}
              y={108 + row * 19}
              width="12"
              height="11"
              fill="#176BFF"
              fillOpacity={0.06 + ((row * 5 + col) % 4) * 0.05}
              stroke="none"
            />
          ))}
        </g>
      ))}
    </g>
    <path d="M120 58V26" stroke="#43B9FF" strokeOpacity="0.55" strokeWidth="1" />
    <circle cx="120" cy="22" r="3" fill="#43B9FF" className="sf-scroll-cue" />
  </svg>
);

const CTASection = () => (
  <>
    {/* The nav's About anchor needs a real destination, so the only honest
            summary of the product lives here rather than in a stub page. */}
    <section
      id="about"
      className="sf-stage relative mx-auto w-full max-w-[1400px] px-5 pb-6 sm:px-8"
      aria-labelledby="sf-about-title"
    >
      <div className="sf-surface sf-glass-edge rounded-[1.6rem] px-6 py-9 sm:px-10">
        <div className="grid gap-7 lg:grid-cols-[13rem_1fr] lg:gap-14">
          <h2
            id="sf-about-title"
            className="sf-display text-[0.72rem] tracking-[0.3em] text-[var(--mwd-ice)] uppercase"
          >
            About Sufinex
          </h2>
          <p className="max-w-[54rem] text-[0.95rem] leading-[1.8] text-[var(--mwd-silver)]">
            Sufinex is a multi-tenant SaaS platform: one deployment, many
            completely separate organizations. Each tenant signs in through JWT
            authentication, administers its own members and roles, and works
            inside teams, projects and task boards that are scoped to that
            tenant alone — so an organization's data never crosses into another
            one's workspace. This landing page is a guided tour of that product,
            built on the same routes you reach after signing in.
          </p>
        </div>
      </div>
    </section>

    <section
      className="sf-stage relative mx-auto flex w-full max-w-[1400px] flex-col items-center gap-12 px-5 py-28 sm:px-8 lg:flex-row lg:justify-between lg:py-36"
      aria-labelledby="sf-cta-title"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[linear-gradient(90deg,transparent,var(--mwd-hairline-strong),transparent)]"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.45 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col items-start gap-7"
      >
        <span className="sf-eyebrow">Ready when you are</span>
        <h2
          id="sf-cta-title"
          className="max-w-[22ch] text-[2.05rem] leading-[1.12] font-semibold text-[var(--mwd-white)] sm:text-[2.6rem] lg:text-[3rem]"
        >
          Your Workspace. <span className="sf-text-gradient">Your Teams.</span> One Powerful Platform.
        </h2>
        <p className="max-w-[34rem] text-[1rem] leading-[1.75] text-[var(--mwd-silver)]">
          Bring your organization, projects, and people together with Sufinex.
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-3.5">
          <Link
            to="/register"
            className="sf-display inline-flex items-center gap-2.5 rounded-full bg-[var(--mwd-electric)] px-8 py-4 text-[0.9rem] font-medium tracking-[0.03em] text-white shadow-[0_24px_54px_-24px_rgba(23,107,255,0.95)] transition-colors hover:bg-[#2f7bff]"
          >
            Get Started
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M2.5 8h11M9.5 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link
            to="/login"
            className="sf-display inline-flex items-center rounded-full border border-[var(--mwd-hairline-strong)] px-8 py-4 text-[0.9rem] tracking-[0.03em] text-[var(--mwd-white)] transition-colors hover:border-[var(--mwd-ice)] hover:text-[var(--mwd-ice)]"
          >
            Sign In
          </Link>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        className="relative hidden h-[19rem] w-[16rem] shrink-0 lg:block"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_50%,rgba(23,107,255,0.18),transparent_70%)]" />
        <TowerAccent />
      </motion.div>
    </section>
  </>
);

export default CTASection;
