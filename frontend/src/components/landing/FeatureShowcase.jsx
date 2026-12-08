import React from 'react';
import { motion } from 'motion/react';
import {
  BarChart3,
  Columns3,
  FolderKanban,
  Inbox,
  KeyRound,
  ShieldCheck,
  UserCog,
  Users,
  UsersRound,
} from 'lucide-react';

/**
 * Every entry is a shipped backend capability. Nothing here is aspirational:
 * no billing, no super-admin console, no AI layer, no realtime presence.
 */
const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Secure Multi-Tenancy',
    body: "Keep every organization's data isolated with secure tenant-aware access.",
  },
  {
    icon: KeyRound,
    title: 'Authentication & Security',
    body: 'JWT-based authentication, BCrypt password hashing, and active-user validation.',
  },
  {
    icon: Users,
    title: 'User Management',
    body: 'Manage members, profiles, and account activation within your organization.',
  },
  {
    icon: UserCog,
    title: 'Role-Based Access',
    body: 'Control organization-level and project-level permissions.',
  },
  {
    icon: UsersRound,
    title: 'Team Collaboration',
    body: 'Create teams, organize members, and collaborate efficiently.',
  },
  {
    icon: FolderKanban,
    title: 'Project Management',
    body: 'Manage project lifecycles, managers, members, priorities, and progress.',
  },
  {
    icon: Columns3,
    title: 'Kanban Workflow',
    body: 'Organize tasks through To Do, In Progress, and Completed workflows.',
    accent: 'kanban',
  },
  {
    icon: Inbox,
    title: 'Personal Task Inbox',
    body: 'Track all tasks assigned to you across different projects.',
  },
  {
    icon: BarChart3,
    title: 'Dashboard Analytics',
    body: 'Understand project and task performance through useful metrics.',
  },
];

/* A single pointer handler per card writes the transform directly; React never
   re-renders during a hover. */
const TILT = 7;

const tiltHandlers = () => {
  const onMove = (event) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(760px) rotateX(${-y * TILT}deg) rotateY(${x * TILT}deg) translateZ(0)`;
  };
  const onLeave = (event) => {
    event.currentTarget.style.transform = '';
  };
  return { onPointerMove: onMove, onPointerLeave: onLeave };
};

const FeatureCard = ({ feature, index }) => {
  const tilt = tiltHandlers();
  const Icon = feature.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{ duration: 0.7, delay: (index % 3) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="sf-feature-card sf-surface group relative flex flex-col gap-4 rounded-[1.35rem] p-6 sm:p-7"
      {...tilt}
    >
      <span
        className="pointer-events-none absolute inset-0 rounded-[1.35rem] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(120% 80% at 18% 0%, rgba(67,185,255,0.13), transparent 58%)',
        }}
        aria-hidden="true"
      />

      <span className="relative flex h-11 w-11 items-center justify-center rounded-[0.85rem] border border-[var(--mwd-hairline-strong)] bg-[rgba(23,107,255,0.12)]">
        <Icon
          size={19}
          strokeWidth={1.6}
          className="text-[var(--mwd-ice)] transition-transform duration-500 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
        {feature.accent === 'kanban' ? (
          <span className="absolute -bottom-1 left-2 right-2 flex gap-[3px]" aria-hidden="true">
            {[0, 1, 2].map((column) => (
              <span
                key={column}
                className="h-[3px] flex-1 rounded-full bg-[var(--mwd-electric)]/70 transition-transform duration-500 group-hover:translate-y-[2px]"
                style={{ transitionDelay: `${column * 70}ms` }}
              />
            ))}
          </span>
        ) : null}
      </span>

      <div className="relative flex flex-col gap-2.5">
        <h3 className="sf-display text-[1.06rem] font-semibold tracking-[-0.01em] text-[var(--mwd-white)]">
          {feature.title}
        </h3>
        <p className="text-[0.87rem] leading-[1.65] text-[var(--mwd-silver)]/85">{feature.body}</p>
      </div>

      <span
        className="relative mt-auto h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[var(--mwd-electric)] to-[var(--mwd-ice)] transition-transform duration-500 group-hover:scale-x-100"
        aria-hidden="true"
      />
    </motion.article>
  );
};

const FeatureShowcase = () => (
  <section
    id="features"
    className="sf-stage relative mx-auto w-full max-w-[1400px] px-5 py-24 sm:px-8 lg:py-32"
    aria-labelledby="sf-features-title"
  >
    <div className="mb-12 flex flex-col gap-5 lg:mb-16">
      <motion.span
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="sf-eyebrow"
      >
        What Sufinex does
      </motion.span>
      <motion.h2
        id="sf-features-title"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-[34rem] text-[1.85rem] leading-[1.16] font-semibold text-[var(--mwd-white)] sm:text-[2.35rem] lg:text-[2.7rem]"
      >
        One tenant. Every layer of your organization.
      </motion.h2>
      <motion.p
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-[38rem] text-[0.95rem] leading-[1.75] text-[var(--mwd-silver)]"
      >
        Each capability below is wired into the same tenant-scoped API the tour
        just moved through — the screens above are the product, not a mood board.
      </motion.p>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
      {FEATURES.map((feature, index) => (
        <FeatureCard key={feature.title} feature={feature} index={index} />
      ))}
    </div>
  </section>
);

export default FeatureShowcase;
