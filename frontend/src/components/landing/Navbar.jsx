import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Product Tour', href: '#tour' },
  { label: 'Features', href: '#features' },
  { label: 'About', href: '#about' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!sheetOpen) return undefined;
    const onKey = (event) => event.key === 'Escape' && setSheetOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sheetOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
        scrolled || sheetOpen ? 'sf-surface border-b border-[var(--mwd-hairline)]' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[1600px] items-center justify-between px-5 sm:px-8 lg:h-[74px]" aria-label="Primary">
        <a href="#top" className="sf-display flex items-baseline gap-[0.12em] text-[0.95rem] font-semibold tracking-[0.42em] sm:text-[1.02rem]">
          <span className="text-[var(--mwd-white)]">SUFI</span>
          <span className="text-[var(--mwd-ice)]">NEX</span>
        </a>

        <div className="hidden items-center gap-9 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="sf-display text-[0.79rem] tracking-[0.13em] text-[var(--mwd-silver)] uppercase transition-colors hover:text-[var(--mwd-white)]"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className="sf-display rounded-full border border-[var(--mwd-hairline-strong)] px-5 py-2.5 text-[0.8rem] tracking-[0.06em] text-[var(--mwd-white)] transition-colors hover:border-[var(--mwd-ice)] hover:text-[var(--mwd-ice)]"
          >
            Sign In
          </Link>
          <Link
            to="/register"
            className="sf-display rounded-full bg-[var(--mwd-electric)] px-5 py-2.5 text-[0.8rem] font-medium tracking-[0.06em] text-white shadow-[0_16px_38px_-18px_rgba(23,107,255,0.85)] transition-colors hover:bg-[#2f7bff]"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setSheetOpen((open) => !open)}
          className="grid h-10 w-10 place-items-center rounded-full border border-[var(--mwd-hairline-strong)] text-[var(--mwd-silver)] lg:hidden"
          aria-expanded={sheetOpen}
          aria-controls="sf-mobile-nav"
          aria-label={sheetOpen ? 'Close navigation' : 'Open navigation'}
        >
          {sheetOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </nav>

      <AnimatePresence>
        {sheetOpen && (
          <motion.div
            id="sf-mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--mwd-hairline)] bg-[var(--mwd-navy)]/95 lg:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setSheetOpen(false)}
                  className="sf-display rounded-xl px-4 py-3 text-[0.9rem] tracking-[0.08em] text-[var(--mwd-silver)] hover:bg-white/5 hover:text-[var(--mwd-white)]"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  className="sf-display rounded-full border border-[var(--mwd-hairline-strong)] px-4 py-3 text-center text-[0.85rem] text-[var(--mwd-white)]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="sf-display rounded-full bg-[var(--mwd-electric)] px-4 py-3 text-center text-[0.85rem] font-medium text-white"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
