import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { LANDING_COPY, TERMINAL_COMMANDS } from '../config/scenes';

/**
 * Clean, WCAG AA accessible fallback landing page rendered ONLY when WebGL is
 * unavailable, WebGL context fails, or the user prefers reduced motion.
 * Features bespoke architectural & team SVG illustrations with subtle Motion reveals.
 */
export default function FallbackLanding({ isAuthenticated = false, reducedMotion = false }) {
  return (
    <div className="min-h-screen bg-midnight text-snow font-sfBody">
      {/* Minimal Top Navigation */}
      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-midnight/85 px-6 sm:px-12 backdrop-blur-md">
        <span className="flex items-center gap-2.5 font-sfDisplay text-sm font-semibold tracking-[0.36em]">
          <span className="h-3 w-3 rounded-[2px] bg-electric" />
          SUFI<span className="text-ice">NEX</span>
        </span>
        <div className="flex items-center gap-4">
          <Link to={isAuthenticated ? '/dashboard' : '/login'} className="text-sm font-medium text-silver hover:text-snow">
            {isAuthenticated ? 'Dashboard' : 'Login'}
          </Link>
          <Link
            to="/register"
            className="rounded-full bg-electric px-5 py-2 text-sm font-semibold text-snow hover:bg-brand-500"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Split Hero with Architectural Minecraft Tower Illustration */}
      <main className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-ice/30 bg-electric/15 px-3 py-1 font-sfDisplay text-xs font-semibold uppercase tracking-[0.2em] text-ice">
              {LANDING_COPY.eyebrow}
            </span>
            <h1 className="mt-5 font-sfDisplay text-4xl sm:text-5xl font-semibold leading-[1.06] tracking-tight">
              {LANDING_COPY.headline}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-silver">
              {LANDING_COPY.description}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="rounded-full bg-electric px-6 py-3 text-sm font-semibold text-snow shadow-sfGlow hover:bg-brand-500"
              >
                Get Started ↗
              </Link>
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="rounded-full border border-white/20 bg-midnight-deep px-6 py-3 text-sm font-semibold text-snow hover:border-ice/40"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Sign In'}
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs text-silver">
              {LANDING_COPY.trustPoints.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-[2px] bg-ice" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Pre-rendered Minecraft Corporate Building Illustration */}
          <div className="flex justify-center" aria-hidden="true">
            <svg viewBox="0 0 360 400" className="w-full max-w-[360px] drop-shadow-2xl">
              <rect x="20" y="340" width="320" height="24" rx="4" fill="#2d6b45" />
              <rect x="70" y="70" width="220" height="270" fill="#273549" stroke="#d8e3ef" strokeWidth="4" />
              <rect x="105" y="42" width="150" height="28" fill="#32435b" stroke="#d8e3ef" strokeWidth="3" />
              <rect x="176" y="10" width="8" height="32" fill="#b9c7d9" />
              <rect x="172" y="4" width="16" height="10" fill="#43b9ff" />
              <rect x="128" y="48" width="104" height="16" rx="2" fill="#0c1728" stroke="#43b9ff" strokeWidth="2" />
              {[0, 1, 2, 3, 4].map((row) =>
                [0, 1, 2, 3].map((col) => (
                  <rect
                    key={`${row}-${col}`}
                    x={94 + col * 48}
                    y={92 + row * 44}
                    width="30"
                    height="28"
                    rx="2"
                    fill={row === 0 ? '#43b9ff' : '#ffb347'}
                    opacity={row === 0 ? 0.85 : 0.72}
                  />
                ))
              )}
              <rect x="145" y="302" width="70" height="38" fill="#89d4f7" opacity="0.45" />
            </svg>
          </div>
        </div>

        {/* Verified Platform Capabilities Grid */}
        <section className="mt-20 border-t border-white/10 pt-14" aria-label="Platform Capabilities">
          <h2 className="font-sfDisplay text-2xl sm:text-3xl font-semibold">
            Everything your organization needs in one workspace
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {TERMINAL_COMMANDS.map((item) => (
              <article
                key={item.cmd}
                className="rounded-2xl border border-white/10 bg-midnight-panel p-5"
              >
                <span className="font-mono text-[11px] font-semibold text-ice">
                  $ {item.cmd.split(' ')[1]}
                </span>
                <h3 className="mt-2 font-sfDisplay text-base font-semibold text-snow">{item.title}</h3>
                <ul className="mt-2 space-y-1.5 text-xs text-silver">
                  {item.points.map((pt) => (
                    <li key={pt}>✓ {pt}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

