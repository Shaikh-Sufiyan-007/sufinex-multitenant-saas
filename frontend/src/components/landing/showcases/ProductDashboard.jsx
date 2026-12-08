import React from 'react';
import {
  LayoutDashboard,
  Users,
  Folder,
  ClipboardList,
  UserCog,
  Building,
  Building2,
  Search,
  UserPlus,
  Moon,
  Lock,
  KeyRound,
  Hash,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  CircleDot,
} from 'lucide-react';

/* ==========================================================================
   ProductDashboard — Scene 03 hero mock (Tenant Admin + User Management)
   A PURE function of `progress` (0..1) driven by an external GSAP timeline.
   No scroll listeners, no rAF, no timers, no state: staged visibility is
   derived by simple threshold comparisons; CSS transitions interpolate the
   crossing so tiny progress deltas still animate smoothly.
   ========================================================================== */

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/* ------------------------------------------------------------------ sample */

const SAMPLE_DATA = {
  org: {
    name: 'Northwind Logistics',
    slug: 'northwind-logistics',
    tenantId: '#4821',
    status: 'ACTIVE',
    registeredOn: 'Mar 12, 2024',
  },
  admin: { name: 'Aarav Mehta', role: 'TENANT_ADMIN', initials: 'AM' },
  nav: [
    { label: 'Dashboard', icon: LayoutDashboard, active: true },
    { label: 'Teams', icon: Users },
    { label: 'Projects', icon: Folder },
    { label: 'My Tasks', icon: ClipboardList },
    { label: 'Users', icon: UserCog, adminOnly: true },
    { label: 'Tenant', icon: Building2, adminOnly: true },
  ],
  metrics: [
    { key: 'total', label: 'Total Tenant Users', value: 42, accent: 'ice' },
    { key: 'active', label: 'Active Users', value: 38, accent: 'emerald' },
    { key: 'inactive', label: 'Inactive Users', value: 4, accent: 'rose' },
  ],
  chart: [
    { label: 'Active', value: 38, tone: 'emerald' },
    { label: 'Inactive', value: 4, tone: 'rose' },
  ],
  // Mirrors the real getTenantUsers DTO: name · email · role · status.
  users: [
    { name: 'Aarav Mehta', email: 'aarav.mehta@northwindlogistics.co.in', role: 'TENANT_ADMIN', status: 'ACTIVE' },
    { name: 'Priya Nair', email: 'priya.nair@northwindlogistics.co.in', role: 'TENANT_ADMIN', status: 'ACTIVE' },
    { name: 'Rohan Verma', email: 'rohan.verma@northwindlogistics.co.in', role: 'USER', status: 'ACTIVE' },
    { name: 'Ishita Rao', email: 'ishita.rao@northwindlogistics.co.in', role: 'USER', status: 'INACTIVE' },
    { name: 'Kabir Shah', email: 'kabir.shah@northwindlogistics.co.in', role: 'USER', status: 'ACTIVE' },
  ],
  security: [
    {
      icon: KeyRound,
      title: 'JWT Bearer Session',
      body: 'Every request authenticates with a Bearer token in the Authorization header.',
    },
    {
      icon: Hash,
      title: 'BCrypt Password Hashing',
      body: 'Credentials are stored as BCrypt hashes — plaintext is never persisted.',
    },
    {
      icon: ShieldCheck,
      title: 'Active-User Validation',
      body: 'A deactivated member is denied authentication immediately, on the next request.',
    },
  ],
  isolation: {
    home: { name: 'Northwind Logistics', id: '#4821' },
    other: { name: 'Meridian Textiles', id: '#4822' },
  },
};

/* ------------------------------------------------------- reveal primitive */

/**
 * Discrete staged-reveal wrapper. `show` flips once when progress crosses a
 * threshold; the CSS transition then interpolates the entrance (and exits on
 * scroll back up). Continuous progress is never needed for smoothness here.
 */
const Reveal = ({
  show,
  as: Tag = 'div',
  y = 16,
  x = 0,
  scale = 0.98,
  blur = 6,
  duration = 680,
  delay = 0,
  className = '',
  style,
  children,
}) => (
  <Tag
    className={className}
    style={{
      opacity: show ? 1 : 0,
      transform: show
        ? 'translate3d(0,0,0) scale(1)'
        : `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
      filter: show ? 'blur(0px)' : `blur(${blur}px)`,
      transition: `opacity ${duration}ms ${EASE} ${delay}ms, transform ${duration}ms ${EASE} ${delay}ms, filter ${duration}ms ${EASE} ${delay}ms`,
      willChange: 'opacity, transform',
      ...style,
    }}
  >
    {children}
  </Tag>
);

/* ------------------------------------------------------------ submodules */

const NavItem = ({ item, show, delay = 0 }) => {
  const Icon = item.icon;
  const active = item.active;
  return (
    <Reveal
      show={show}
      x={-12}
      y={0}
      duration={560}
      delay={delay}
      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.78rem] leading-none"
      style={{
        color: active ? 'var(--mwd-white)' : 'rgba(185,199,217,0.72)',
        background: active ? 'rgba(23,107,255,0.16)' : 'transparent',
        boxShadow: active ? 'inset 0 0 0 1px rgba(23,107,255,0.42)' : 'none',
      }}
    >
      <Icon
        size={15}
        strokeWidth={1.9}
        style={{ color: active ? 'var(--mwd-ice)' : 'rgba(185,199,217,0.6)', flexShrink: 0 }}
      />
      <span className="flex-1 truncate font-medium">{item.label}</span>
      {item.adminOnly && (
        <span
          title="Tenant Admin only"
          className="flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.5rem] font-semibold uppercase tracking-[0.14em]"
          style={{ color: 'var(--mwd-ice)', background: 'rgba(67,185,255,0.12)' }}
        >
          <Lock size={9} strokeWidth={2.2} />
          Admin
        </span>
      )}
    </Reveal>
  );
};

const MetricCard = ({ metric, show, highlight, delay }) => {
  const accent =
    metric.accent === 'emerald'
      ? { text: '#5BE3B0', bg: 'rgba(91,227,176,0.12)', ring: 'rgba(91,227,176,0.34)' }
      : metric.accent === 'rose'
        ? { text: '#FF8CA3', bg: 'rgba(255,140,163,0.12)', ring: 'rgba(255,140,163,0.32)' }
        : { text: 'var(--mwd-ice)', bg: 'rgba(67,185,255,0.12)', ring: 'rgba(67,185,255,0.34)' };
  return (
    <Reveal
      show={show}
      delay={delay}
      className="flex min-w-0 flex-col gap-1 rounded-xl p-3.5"
      style={{
        background: 'rgba(12,23,40,0.72)',
        border: '1px solid var(--mwd-hairline)',
        boxShadow: highlight ? `inset 0 0 0 1px ${accent.ring}` : 'none',
        transition: `opacity 680ms ${EASE} ${delay}ms, transform 680ms ${EASE} ${delay}ms, filter 680ms ${EASE} ${delay}ms, box-shadow 700ms ${EASE} 0ms`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[0.64rem] uppercase tracking-[0.12em] text-[var(--mwd-silver)]/75">
          {metric.label}
        </span>
        <span
          className="h-1.5 w-1.5 shrink-0 rounded-full"
          style={{ background: accent.text, boxShadow: `0 0 8px ${accent.text}` }}
        />
      </div>
      <span className="sf-display text-[1.55rem] font-semibold leading-none" style={{ color: accent.text }}>
        {metric.value}
      </span>
    </Reveal>
  );
};

const ChartBars = ({ show }) => {
  const max = 38;
  const plotHeight = 96;
  return (
    <div className="flex items-end gap-6" style={{ height: plotHeight }}>
      {SAMPLE_DATA.chart.map((bar, i) => {
        const h = Math.max(6, Math.round((bar.value / max) * plotHeight));
        const tone =
          bar.tone === 'rose'
            ? 'linear-gradient(180deg,#FF8CA3,rgba(255,140,163,0.35))'
            : 'linear-gradient(180deg,#5BE3B0,rgba(91,227,176,0.35))';
        return (
          <div key={bar.label} className="flex flex-col items-center justify-end gap-1.5" style={{ height: '100%' }}>
            <span
              className="sf-display text-[0.68rem] font-semibold text-[var(--mwd-white)]"
              style={{ opacity: show ? 1 : 0, transition: `opacity 500ms ${EASE} ${360 + i * 90}ms` }}
            >
              {bar.value}
            </span>
            <div
              style={{
                width: 30,
                height: show ? h : 0,
                borderRadius: '6px 6px 2px 2px',
                background: tone,
                transition: `height 760ms ${EASE} ${i * 120}ms`,
              }}
            />
            <span className="text-[0.6rem] tracking-wide text-[var(--mwd-silver)]/70">{bar.label}</span>
          </div>
        );
      })}
    </div>
  );
};

const RoleBadge = ({ role, highlight }) => {
  const admin = role === 'TENANT_ADMIN';
  const tone = admin
    ? { color: 'var(--mwd-ice)', bg: 'rgba(23,107,255,0.14)', ring: 'rgba(67,185,255,0.5)' }
    : { color: 'rgba(185,199,217,0.85)', bg: 'rgba(185,199,217,0.10)', ring: 'rgba(185,199,217,0.32)' };
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.1em]"
      style={{
        color: tone.color,
        background: tone.bg,
        boxShadow: highlight ? `inset 0 0 0 1px ${tone.ring}, 0 0 14px ${admin ? 'rgba(67,185,255,0.28)' : 'transparent'}` : `inset 0 0 0 1px ${tone.ring}`,
        transition: `box-shadow 720ms ${EASE}`,
      }}
    >
      {role}
    </span>
  );
};

const StatusPill = ({ status, highlight }) => {
  const active = status === 'ACTIVE';
  const color = active ? '#5BE3B0' : '#FF8CA3';
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.08em]"
      style={{
        color,
        background: active ? 'rgba(91,227,176,0.12)' : 'rgba(255,140,163,0.12)',
        transition: `box-shadow 720ms ${EASE}`,
        boxShadow: highlight ? `0 0 12px ${color}55` : 'none',
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: color, boxShadow: highlight ? `0 0 8px ${color}` : 'none', transition: `box-shadow 720ms ${EASE}` }}
      />
      {status}
    </span>
  );
};

const OrgRow = ({ label, children, last }) => (
  <div
    className="flex items-center justify-between gap-4 py-2.5"
    style={{ borderBottom: last ? 'none' : '1px solid var(--mwd-hairline)' }}
  >
    <span className="text-[0.66rem] uppercase tracking-[0.1em] text-[var(--mwd-silver)]/65">{label}</span>
    <span className="text-right text-[0.78rem] font-medium text-[var(--mwd-white)]">{children}</span>
  </div>
);

const SecurityItem = ({ item, show, delay }) => {
  const Icon = item.icon;
  return (
    <Reveal show={show} delay={delay} y={12} className="flex items-start gap-3">
      <span
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
        style={{ background: 'rgba(23,107,255,0.14)', boxShadow: 'inset 0 0 0 1px rgba(67,185,255,0.32)' }}
      >
        <Icon size={15} strokeWidth={1.9} style={{ color: 'var(--mwd-ice)' }} />
      </span>
      <div className="min-w-0">
        <p className="text-[0.78rem] font-semibold leading-tight text-[var(--mwd-white)]">{item.title}</p>
        <p className="mt-0.5 text-[0.68rem] leading-snug text-[var(--mwd-silver)]/72">{item.body}</p>
      </div>
    </Reveal>
  );
};

/* ------------------------------------------------------------ main mock */

const ProductDashboard = ({ progress = 0 }) => {
  const p = clamp(Number(progress) || 0);

  // --- continuous entrance ramp (no transition: tracks scroll every frame) ---
  const enter = clamp(p / 0.06);

  // --- discrete stage gates (each threshold flips once, CSS interpolates) ---
  const stageChrome = p >= 0.05;
  const stageMetrics = p >= 0.1;
  const stageProfile = p >= 0.18;
  const stageTable = p >= 0.32;
  const stageChart = p >= 0.46;
  const stageHighlight = p >= 0.55;
  const stageSecurity = p >= 0.68;
  const stageIsolation = p >= 0.82;

  const { org, admin, nav, metrics, users, security, isolation } = SAMPLE_DATA;

  return (
    <div className="absolute inset-0 overflow-hidden bg-[var(--mwd-navy)] text-[var(--mwd-white)]">
      {/* ambient glow, ramps in with the mock */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 78% -8%, rgba(23,107,255,0.14), transparent 55%), radial-gradient(90% 70% at 8% 110%, rgba(67,185,255,0.08), transparent 60%)',
          opacity: enter,
        }}
        aria-hidden="true"
      />

      <div
        className="flex h-full w-full"
        style={{
          opacity: enter,
          transform: `scale(${0.986 + 0.014 * enter})`,
          transformOrigin: 'center',
        }}
      >
        {/* ============================ SIDEBAR ============================ */}
        <Reveal
          show={stageChrome}
          x={-26}
          y={0}
          duration={720}
          as="aside"
          className="relative z-10 hidden w-[15rem] shrink-0 flex-col md:flex"
          style={{ background: 'var(--mwd-navy-deep)', borderRight: '1px solid var(--mwd-hairline)' }}
        >
          {/* workspace identity */}
          <div className="px-4 py-4" style={{ borderBottom: '1px solid var(--mwd-hairline)' }}>
            <div className="flex items-center gap-2.5">
              <span
                className="sf-display flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[0.95rem] font-bold text-white"
                style={{ background: 'var(--mwd-electric)', boxShadow: '0 10px 22px -12px rgba(23,107,255,0.9)' }}
              >
                N
              </span>
              <div className="min-w-0">
                <p className="truncate text-[0.86rem] font-semibold leading-tight text-[var(--mwd-white)]">
                  {org.name}
                </p>
                <span
                  className="mt-1 inline-flex items-center rounded-md px-1.5 py-0.5 font-mono text-[0.58rem] text-[var(--mwd-ice)]"
                  style={{ background: 'rgba(67,185,255,0.1)' }}
                >
                  {org.slug}
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-[0.68rem] text-[var(--mwd-silver)]/75">
              <CircleDot size={12} style={{ color: 'var(--mwd-electric)' }} />
              <span className="truncate">
                {admin.name}
                <span className="mx-1 opacity-50">·</span>
                <span className="font-mono tracking-tight text-[var(--mwd-white)]/85">{admin.role}</span>
              </span>
            </div>
          </div>

          {/* nav */}
          <nav className="flex-1 space-y-0.5 overflow-hidden px-2.5 py-3">
            {nav.map((item, i) => (
              <NavItem key={item.label} item={item} show={stageChrome} delay={120 + i * 60} />
            ))}
          </nav>

          {/* footer hint */}
          <div className="px-4 py-3 text-[0.6rem] tracking-[0.14em] text-[var(--mwd-silver)]/40 uppercase" style={{ borderTop: '1px solid var(--mwd-hairline)' }}>
            Sufinex · Multi-Tenant
          </div>
        </Reveal>

        {/* ============================= MAIN ============================= */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* ---- topbar ---- */}
          <Reveal
            show={stageChrome}
            y={-20}
            x={0}
            duration={720}
            as="header"
            className="relative z-10 flex items-center justify-between gap-4 px-5 py-3"
            style={{ background: 'rgba(16,29,51,0.6)', borderBottom: '1px solid var(--mwd-hairline)' }}
          >
            <h1 className="sf-display truncate text-[1.02rem] font-semibold text-[var(--mwd-white)]">
              Tenant Admin Dashboard
            </h1>
            <div className="flex items-center gap-3">
              <span
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--mwd-silver)]/70"
                style={{ border: '1px solid var(--mwd-hairline)', background: 'rgba(12,23,40,0.6)' }}
                title="Theme"
                aria-hidden="true"
              >
                <Moon size={15} strokeWidth={1.9} />
              </span>
              <span
                className="sf-display flex h-8 w-8 items-center justify-center rounded-full text-[0.72rem] font-bold text-white"
                style={{ background: 'var(--mwd-electric)', boxShadow: '0 8px 18px -10px rgba(23,107,255,0.95)' }}
              >
                {admin.initials}
              </span>
            </div>
          </Reveal>

          {/* ---- scrollable-free content region ---- */}
          <main className="relative z-10 flex min-h-0 flex-1 flex-col gap-4 px-5 py-4">
            {/* metric row */}
            <div className="grid shrink-0 grid-cols-3 gap-3">
              {metrics.map((m, i) => (
                <MetricCard key={m.key} metric={m} show={stageMetrics} highlight={stageHighlight} delay={i * 90} />
              ))}
            </div>

            {/* two columns */}
            <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
              {/* LEFT — profile + security */}
              <div className="flex min-w-0 flex-col gap-4">
                <Reveal
                  show={stageProfile}
                  y={20}
                  className="sf-surface sf-glass-edge rounded-2xl p-4"
                >
                  <div className="flex items-center gap-2.5 pb-3" style={{ borderBottom: '1px solid var(--mwd-hairline)' }}>
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-lg"
                      style={{ background: 'rgba(23,107,255,0.14)', boxShadow: 'inset 0 0 0 1px rgba(67,185,255,0.3)' }}
                    >
                      <Building2 size={16} style={{ color: 'var(--mwd-ice)' }} />
                    </span>
                    <div>
                      <p className="sf-display text-[0.9rem] font-semibold leading-tight text-[var(--mwd-white)]">
                        Organization Profile
                      </p>
                      <p className="text-[0.62rem] text-[var(--mwd-silver)]/60">Tenant isolation metadata</p>
                    </div>
                  </div>

                  <div className="mt-1">
                    <OrgRow label="Organization Name">{org.name}</OrgRow>
                    <OrgRow label="Organization Slug (Subdomain identifier)">
                      <span className="flex items-center justify-end gap-2">
                        <span className="font-mono text-[var(--mwd-ice)]">{org.slug}</span>
                        <span
                          className="sf-badge inline-flex items-center gap-1"
                          style={{ color: 'rgba(185,199,217,0.7)', padding: '0.2rem 0.4rem' }}
                          title="Locked — cannot be changed"
                        >
                          <Lock size={9} strokeWidth={2.2} />
                          Immutable in Phase 2
                        </span>
                      </span>
                    </OrgRow>
                    <OrgRow label="Unique Tenant ID">
                      <span className="font-mono">{org.tenantId}</span>
                    </OrgRow>
                    <OrgRow label="Tenant Status">
                      <StatusPill status={org.status} highlight={stageHighlight} />
                    </OrgRow>
                    <OrgRow label="Registered On" last>
                      {org.registeredOn}
                    </OrgRow>
                  </div>
                </Reveal>

                <Reveal
                  show={stageSecurity}
                  y={20}
                  className="sf-surface rounded-2xl p-4"
                >
                  <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid var(--mwd-hairline)' }}>
                    <div className="flex items-center gap-2">
                      <ShieldCheck size={16} style={{ color: 'var(--mwd-ice)' }} />
                      <p className="sf-display text-[0.9rem] font-semibold leading-tight text-[var(--mwd-white)]">
                        Authentication &amp; Security
                      </p>
                    </div>
                    <span className="sf-eyebrow text-[0.55rem]">Enforced</span>
                  </div>
                  <div className="mt-3 space-y-3">
                    {security.map((s, i) => (
                      <SecurityItem key={s.title} item={s} show={stageSecurity} delay={140 + i * 110} />
                    ))}
                  </div>
                  <p className="mt-3 text-[0.6rem] leading-snug text-[var(--mwd-silver)]/45">
                    Stateless JWT · revalidated against account status on every request.
                  </p>
                </Reveal>
              </div>

              {/* RIGHT — users table + chart */}
              <div className="flex min-w-0 flex-1 flex-col gap-4">
                {/* table */}
                <Reveal
                  show={stageTable}
                  y={20}
                  className="sf-surface flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl"
                >
                  {/* toolbar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 p-4 pb-3">
                    <div>
                      <p className="sf-display text-[0.95rem] font-semibold text-[var(--mwd-white)]">User Management</p>
                      <p className="text-[0.62rem] text-[var(--mwd-silver)]/60">Members &amp; permissions for {org.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.68rem] text-[var(--mwd-silver)]/60"
                        style={{ border: '1px solid var(--mwd-hairline)', background: 'rgba(8,15,30,0.5)' }}
                      >
                        <Search size={13} strokeWidth={2} />
                        Search members
                      </span>
                      <span
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.68rem] font-semibold text-white"
                        style={{ background: 'var(--mwd-electric)', boxShadow: '0 10px 20px -12px rgba(23,107,255,0.95)' }}
                      >
                        <UserPlus size={13} strokeWidth={2} />
                        Add New Member
                      </span>
                    </div>
                  </div>

                  {/* header row */}
                  <Reveal
                    show={stageTable}
                    duration={520}
                    y={0}
                    className="grid grid-cols-[1.3fr_1.7fr_1.1fr_1fr_0.7fr] items-center gap-2 px-4 py-2.5 text-[0.58rem] font-semibold uppercase tracking-[0.12em]"
                    style={{
                      color: 'rgba(185,199,217,0.6)',
                      borderTop: '1px solid var(--mwd-hairline)',
                      borderBottom: '1px solid var(--mwd-hairline)',
                      background: 'rgba(16,29,51,0.4)',
                    }}
                  >
                    <span>Name</span>
                    <span>Email</span>
                    <span>Role</span>
                    <span>Status</span>
                    <span className="text-right">Actions</span>
                  </Reveal>

                  {/* body rows */}
                  <div className="min-h-0 flex-1 overflow-hidden">
                    {users.map((u, i) => (
                      <Reveal
                        key={u.email}
                        show={p >= 0.42 + i * 0.035}
                        y={14}
                        duration={560}
                        className="grid grid-cols-[1.3fr_1.7fr_1.1fr_1fr_0.7fr] items-center gap-2 px-4 py-3 text-[0.75rem]"
                        style={{ borderBottom: '1px solid var(--mwd-hairline)' }}
                      >
                        <span className="flex items-center gap-2 truncate font-medium text-[var(--mwd-white)]">
                          <span
                            className="sf-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.55rem] font-bold"
                            style={{ background: 'rgba(185,199,217,0.12)', color: 'var(--mwd-silver)' }}
                          >
                            {u.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                          </span>
                          <span className="truncate">{u.name}</span>
                        </span>
                        <span className="truncate font-mono text-[0.68rem] text-[var(--mwd-silver)]/72">{u.email}</span>
                        <span>
                          <RoleBadge role={u.role} highlight={stageHighlight} />
                        </span>
                        <span>
                          <StatusPill status={u.status} highlight={stageHighlight} />
                        </span>
                        <span className="flex items-center justify-end gap-1.5">
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-md"
                            style={{ border: '1px solid var(--mwd-hairline)', color: 'rgba(185,199,217,0.6)' }}
                            title="Edit"
                          >
                            <UserCog size={13} strokeWidth={1.9} />
                          </span>
                          <span
                            className="flex h-6 w-6 items-center justify-center rounded-md"
                            style={{
                              border: `1px solid ${u.status === 'ACTIVE' ? 'rgba(255,140,163,0.4)' : 'rgba(91,227,176,0.4)'}`,
                              color: u.status === 'ACTIVE' ? '#FF8CA3' : '#5BE3B0',
                            }}
                            title={u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                          >
                            <CircleDot size={13} strokeWidth={1.9} />
                          </span>
                        </span>
                      </Reveal>
                    ))}
                  </div>

                  {/* pagination */}
                  <div
                    className="flex items-center justify-between px-4 py-2.5 text-[0.62rem] text-[var(--mwd-silver)]/60"
                    style={{ borderTop: '1px solid var(--mwd-hairline)', background: 'rgba(16,29,51,0.4)' }}
                  >
                    <span>Showing 1–5 of 42 members</span>
                    <span className="flex items-center gap-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded" style={{ border: '1px solid var(--mwd-hairline)', opacity: 0.5 }}>
                        <ChevronLeft size={12} />
                      </span>
                      <span className="rounded px-1.5 py-0.5 font-semibold text-[var(--mwd-ice)]" style={{ background: 'rgba(23,107,255,0.14)' }}>1</span>
                      <span className="px-1.5">2</span>
                      <span className="px-1.5">3</span>
                      <span className="flex h-5 w-5 items-center justify-center rounded" style={{ border: '1px solid var(--mwd-hairline)' }}>
                        <ChevronRight size={12} />
                      </span>
                    </span>
                  </div>
                </Reveal>

                {/* chart */}
                <Reveal
                  show={stageChart}
                  y={18}
                  className="sf-surface shrink-0 rounded-2xl p-4"
                >
                  <div className="flex items-baseline justify-between">
                    <p className="sf-display text-[0.82rem] font-semibold text-[var(--mwd-white)]">
                      User Account Breakdown
                    </p>
                    <span className="text-[0.58rem] tracking-[0.12em] text-[var(--mwd-silver)]/50 uppercase">
                      Active vs Inactive
                    </span>
                  </div>
                  <div className="mt-3 flex items-end gap-6" style={{ borderTop: '1px solid var(--mwd-hairline)', paddingTop: 10 }}>
                    <ChartBars show={stageChart} />
                    <div className="ml-auto flex flex-col gap-1.5 text-[0.62rem] text-[var(--mwd-silver)]/70">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm" style={{ background: '#5BE3B0' }} /> Active accounts
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-sm" style={{ background: '#FF8CA3' }} /> Inactive accounts
                      </span>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>

            {/* ---- tenant data-isolation visual ---- */}
            <Reveal
              show={stageIsolation}
              y={22}
              duration={760}
              className="sf-surface shrink-0 rounded-2xl p-3.5"
            >
              <div className="mb-2.5 flex items-center justify-between">
                <p className="sf-display text-[0.78rem] font-semibold text-[var(--mwd-white)]">Tenant Data Isolation</p>
                <span className="sf-eyebrow text-[0.52rem]">Enforced at query level</span>
              </div>
              <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-3">
                {/* your workspace */}
                <div
                  className="rounded-xl p-3"
                  style={{ background: 'rgba(23,107,255,0.08)', boxShadow: 'inset 0 0 0 1px rgba(67,185,255,0.42)' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[0.72rem] font-semibold text-[var(--mwd-white)]">
                      <Building2 size={13} style={{ color: 'var(--mwd-ice)' }} />
                      {isolation.home.name}
                    </span>
                    <span className="font-mono text-[0.6rem] text-[var(--mwd-ice)]">{isolation.home.id}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {users.slice(0, 3).map((u) => (
                      <span key={u.email} className="rounded-full px-2 py-0.5 text-[0.56rem] text-[var(--mwd-silver)]" style={{ background: 'rgba(185,199,217,0.1)' }}>
                        {u.name}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[0.58rem] text-[var(--mwd-silver)]/60">Your tenant · fully visible</p>
                </div>

                {/* divider / boundary */}
                <div className="flex flex-col items-center justify-center px-1">
                  <span className="h-full w-px" style={{ background: 'repeating-linear-gradient(180deg, var(--mwd-hairline-strong) 0 6px, transparent 6px 12px)' }} />
                  <span
                    className="my-1.5 flex h-7 w-7 items-center justify-center rounded-full"
                    style={{ background: 'var(--mwd-navy-deep)', boxShadow: 'inset 0 0 0 1px rgba(67,185,255,0.4)' }}
                    title="Isolation boundary"
                  >
                    <Lock size={13} style={{ color: 'var(--mwd-ice)' }} />
                  </span>
                  <span className="h-full w-px" style={{ background: 'repeating-linear-gradient(180deg, var(--mwd-hairline-strong) 0 6px, transparent 6px 12px)' }} />
                </div>

                {/* other tenant — outside the boundary */}
                <div className="rounded-xl p-3" style={{ background: 'rgba(12,23,40,0.5)', boxShadow: 'inset 0 0 0 1px var(--mwd-hairline)' }}>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[0.72rem] font-semibold text-[var(--mwd-silver)]/45">
                      <Building size={13} style={{ color: 'rgba(185,199,217,0.4)' }} />
                      {isolation.other.name}
                    </span>
                    <span className="font-mono text-[0.6rem] text-[var(--mwd-silver)]/40">{isolation.other.id}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {['•••••', '•••••', '••••'].map((dot, i) => (
                      <span key={i} className="rounded-full px-2 py-0.5 text-[0.56rem] tracking-widest text-[var(--mwd-silver)]/30" style={{ background: 'rgba(185,199,217,0.06)' }}>
                        {dot}
                      </span>
                    ))}
                  </div>
                  <p className="mt-2 text-[0.58rem] text-[var(--mwd-silver)]/40">Another tenant · outside your boundary · not accessible</p>
                </div>
              </div>
            </Reveal>
          </main>

          {/* honest caption */}
          <div
            className="relative z-10 flex items-center justify-end gap-2 px-5 py-1.5 text-[0.55rem] uppercase tracking-[0.18em] text-[var(--mwd-silver)]/35"
            style={{ borderTop: '1px solid var(--mwd-hairline)' }}
          >
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--mwd-silver)', opacity: 0.4 }} />
              Illustrative preview · sample data
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDashboard;
