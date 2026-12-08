import React, { useEffect, useRef } from 'react';
import HeroContent from './HeroContent';
import ProductDashboard from './showcases/ProductDashboard';
import TeamProjectShowcase from './showcases/TeamProjectShowcase';
import TaskInboxShowcase from './showcases/TaskInboxShowcase';

const DESIGN = { width: 1440, height: 900 };

/**
 * Lays a viewport-sized interface into a narrower frame without reflowing it,
 * so the same components that grow out of the laptop screen are still legible
 * when WebGL is unavailable.
 */
const ScaledFrame = ({ children, label }) => {
  const box = useRef(null);
  const inner = useRef(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const k = entry.contentRect.width / DESIGN.width;
      if (inner.current) inner.current.style.transform = `scale(${k})`;
      el.style.height = `${DESIGN.height * k}px`;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={box}
      className="sf-surface relative w-full overflow-hidden rounded-[1.4rem]"
      role="img"
      aria-label={label}
    >
      <div
        ref={inner}
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: DESIGN.width, height: DESIGN.height }}
      >
        {children}
      </div>
    </div>
  );
};

const PANELS = [
  {
    title: 'Tenant workspace',
    copy: 'The organization home: profile, members, activity and tenant-scoped metrics, behind the same JWT session the real app issues.',
    Comp: ProductDashboard,
  },
  {
    title: 'Teams, projects and boards',
    copy: 'Manager and member views over teams, project lifecycles and the To Do / In Progress / Completed board.',
    Comp: TeamProjectShowcase,
  },
  {
    title: 'Personal task inbox',
    copy: 'Every task assigned to you, across projects, with status and priority carried through in one list.',
    Comp: TaskInboxShowcase,
  },
];

/**
 * The no-WebGL presentation. It is the same content in the same order, minus
 * the camera: nothing is hidden behind a failed context, and nothing is faked.
 */
const LandingFallback = ({ reducedMotion = false }) => (
  <div className="sf-stage relative">
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center px-5 pt-24 pb-16 sm:px-8">
      <div className="mx-auto grid w-full max-w-[1400px] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
        <HeroContent reducedMotion={reducedMotion} />
        <div className="sf-surface sf-glass-edge hidden rounded-[1.6rem] p-8 lg:block">
          <p className="sf-display text-[0.7rem] tracking-[0.3em] text-[var(--mwd-ice)] uppercase">
            Guided tour
          </p>
          <p className="mt-4 text-[0.92rem] leading-[1.8] text-[var(--mwd-silver)]">
            WebGL is unavailable in this browser, so the architectural flythrough
            is presented as the three product surfaces it walks through instead.
          </p>
        </div>
      </div>
    </section>

    {PANELS.map(({ title, copy, Comp }) => (
      <section key={title} className="mx-auto w-full max-w-[1400px] px-5 py-10 sm:px-8">
        <div className="mb-6 flex flex-col gap-3">
          <h2 className="sf-display text-[1.5rem] font-semibold text-[var(--mwd-white)]">{title}</h2>
          <p className="max-w-[46rem] text-[0.92rem] leading-[1.7] text-[var(--mwd-silver)]">{copy}</p>
        </div>
        <ScaledFrame label={title}>
          <Comp progress={1} />
        </ScaledFrame>
      </section>
    ))}
  </div>
);

export default LandingFallback;
