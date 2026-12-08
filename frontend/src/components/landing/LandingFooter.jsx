import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Only destinations that resolve today. `/users` is tenant-admin guarded, but
 * the route exists — signing in is the gate, not a dead link. No Privacy or
 * Terms entries, because this project has no such pages.
 */
const NAVIGATION = [
  { label: 'Home', to: '/' },
  { label: 'Features', href: '#features' },
  { label: 'About', href: '#about' },
  { label: 'Sign In', to: '/login' },
  { label: 'Get Started', to: '/register' },
];

const PRODUCT = [
  { label: 'Tenant Workspace', to: '/dashboard' },
  { label: 'User Management', to: '/users' },
  { label: 'Team Management', to: '/teams' },
  { label: 'Project Management', to: '/projects' },
  { label: 'Task Management', to: '/my-tasks' },
];

const FooterLink = ({ item }) =>
  item.to ? (
    <Link
      to={item.to}
      className="text-[0.85rem] text-[var(--mwd-silver)]/80 transition-colors hover:text-[var(--mwd-ice)]"
    >
      {item.label}
    </Link>
  ) : (
    <a
      href={item.href}
      className="text-[0.85rem] text-[var(--mwd-silver)]/80 transition-colors hover:text-[var(--mwd-ice)]"
    >
      {item.label}
    </a>
  );

const LandingFooter = () => (
  <footer className="sf-stage relative border-t border-[var(--mwd-hairline)] bg-[var(--mwd-navy-deep)]/70">
    <div className="mx-auto grid w-full max-w-[1400px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-8 lg:py-20">
      <div className="flex flex-col gap-4">
        <div className="sf-display flex items-baseline gap-[0.12em] text-[1rem] font-semibold tracking-[0.42em]">
          <span className="text-[var(--mwd-white)]">SUFI</span>
          <span className="text-[var(--mwd-ice)]">NEX</span>
        </div>
        <p className="max-w-[26rem] text-[0.9rem] leading-[1.75] text-[var(--mwd-silver)]/85">
          One platform to manage your organization, teams, and projects.
        </p>
      </div>

      <nav aria-label="Footer navigation">
        <h2 className="sf-display mb-5 text-[0.68rem] tracking-[0.28em] text-[var(--mwd-white)] uppercase">
          Navigation
        </h2>
        <ul className="flex flex-col gap-3">
          {NAVIGATION.map((item) => (
            <li key={item.label}>
              <FooterLink item={item} />
            </li>
          ))}
        </ul>
      </nav>

      <nav aria-label="Product">
        <h2 className="sf-display mb-5 text-[0.68rem] tracking-[0.28em] text-[var(--mwd-white)] uppercase">
          Product
        </h2>
        <ul className="flex flex-col gap-3">
          {PRODUCT.map((item) => (
            <li key={item.label}>
              <FooterLink item={item} />
            </li>
          ))}
        </ul>
      </nav>
    </div>

    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-3 border-t border-[var(--mwd-hairline)] px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p className="text-[0.78rem] text-[var(--mwd-silver)]/65">
        © {new Date().getFullYear()} Sufinex. All rights reserved.
      </p>
      <p className="sf-display text-[0.68rem] tracking-[0.22em] text-[var(--mwd-silver)]/50 uppercase">
        Multi-tenant · Tenant-isolated by design
      </p>
    </div>
  </footer>
);

export default LandingFooter;
