import React, { useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * Minimal transparent top navigation bar.
 * Full visibility on hero (Scene 03), fades softly during cinematic scroll scenes,
 * and reappears cleanly when hovering near the top edge.
 * Also includes a muted-by-default ambient sound toggle and "Skip to platform" link.
 */
export default function TopNav({
  progress = 0,
  isAuthenticated = false,
  soundEnabled = false,
  onToggleSound,
  onSkipToPlatform,
}) {
  const [hovered, setHovered] = useState(false);
  const inCinematic = progress > 0.05;
  const visible = !inCinematic || hovered;

  return (
    <>
      <header
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`fixed inset-x-0 top-0 z-30 flex h-16 sm:h-[72px] items-center justify-between border-b border-white/10 bg-midnight/70 px-4 sm:px-10 backdrop-blur-md transition-opacity duration-300 ${
          visible ? 'opacity-100 pointer-events-auto' : 'opacity-15 hover:opacity-100 pointer-events-auto'
        }`}
      >
        <a
          href="#top"
          className="flex items-center gap-2.5 font-sfDisplay text-xs sm:text-sm font-semibold tracking-[0.36em] text-snow focus:outline-none focus:ring-2 focus:ring-ice rounded"
        >
          <span className="inline-block h-3 w-3 rounded-[2px] bg-electric" aria-hidden="true" />
          SUFI<span className="text-ice">NEX</span>
        </a>

        <nav className="flex items-center gap-3 sm:gap-5" aria-label="Primary Navigation">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute ambient audio' : 'Enable ambient audio'}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-silver transition hover:border-ice/40 hover:text-snow focus:outline-none focus:ring-2 focus:ring-ice"
          >
            <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
            <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <button
            type="button"
            onClick={onSkipToPlatform}
            className="hidden md:inline-block text-xs font-medium text-silver transition hover:text-snow focus:outline-none focus:ring-2 focus:ring-ice rounded px-2 py-1"
          >
            Skip to platform
          </button>

          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="text-xs sm:text-sm font-medium text-silver transition hover:text-snow focus:outline-none focus:ring-2 focus:ring-ice rounded px-2 py-1"
          >
            {isAuthenticated ? 'Dashboard' : 'Login'}
          </Link>

          <Link
            to="/register"
            className="rounded-full border border-ice/40 bg-electric/90 px-4 py-1.5 sm:px-5 sm:py-2 text-xs sm:text-sm font-semibold text-snow shadow-sm transition hover:bg-electric focus:outline-none focus:ring-2 focus:ring-ice"
          >
            Get Started
          </Link>
        </nav>
      </header>

      {/* Persistent floating "Get Started" pill kept reachable after Scene 05 */}
      {progress > 0.2 && progress < 0.92 && (
        <div className="fixed bottom-5 right-4 sm:right-10 z-20">
          <Link
            to={isAuthenticated ? '/dashboard' : '/register'}
            className="inline-flex items-center gap-2 rounded-full border border-ice/45 bg-midnight/85 px-4 py-2 text-xs font-semibold text-snow shadow-sfCard backdrop-blur-md transition hover:border-ice hover:bg-electric focus:outline-none focus:ring-2 focus:ring-ice"
          >
            <span>{isAuthenticated ? 'Open Workspace' : 'Get Started'}</span>
            <span aria-hidden="true">↗</span>
          </Link>
        </div>
      )}
    </>
  );
}

