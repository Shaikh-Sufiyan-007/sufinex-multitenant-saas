import React from 'react';
import {
  Search,
  RotateCcw,
  Play,
  Check,
  RotateCw,
  Folder,
  CalendarDays,
  LayoutDashboard,
  Users,
  FolderKanban,
  ListChecks,
  UserCog,
  Building2,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from 'lucide-react';

/* ==========================================================================
   TaskInboxShowcase — Scene 06 full-screen mock of the real "My Assigned
   Tasks" (MyTasks) screen for a single USER.

   CONTRACT: a PURE function of `progress` (0..1 from the GSAP timeline).
   No scroll listeners, no rAF, no timers, no window handlers, no network,
   no auth, no storage. Staged visibility is derived from threshold
   comparisons; CSS transitions tween between those discrete states.
   ========================================================================== */

// Midnght Corporate palette — references the existing --mwd-* custom
// properties on the .sf-landing ancestor; never redefined here.
const C = {
  white: 'var(--mwd-white)',
  silver: 'var(--mwd-silver)',
  ice: 'var(--mwd-ice)',
  electric: 'var(--mwd-electric)',
  panel: 'var(--mwd-panel)',
  navyDeep: 'var(--mwd-navy-deep)',
  hairline: 'var(--mwd-hairline)',
  hairlineStrong: 'var(--mwd-hairline-strong)',
};

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

// Enum display maps — statuses/priorities are the ONLY ones the real app has.
const STATUS_LABEL = { TODO: 'To Do', IN_PROGRESS: 'In Progress', COMPLETED: 'Completed' };
const STATUS_COLOR = { TODO: C.silver, IN_PROGRESS: C.electric, COMPLETED: C.ice };
const PRIORITY_LABEL = { HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low' };

const TASK_COMPLETION_AT = 0.66; // the key moment: this IN_PROGRESS task flips
const KEY_TASK_ID = 't-migrate';

// ------------------------------------------------------------------- sample
const SAMPLE_DATA = {
  tenant: { name: 'Northwind Logistics', slug: 'northwind-logistics' },
  user: { assignedToName: 'Sana Iqbal', userName: 'sana.iqbal', email: 'sana@northwind-logistics.example', role: 'USER' },
  nav: [
    { label: 'Dashboard', icon: LayoutDashboard },
    { label: 'Teams', icon: Users },
    { label: 'Projects', icon: FolderKanban },
    { label: 'My Tasks', icon: ListChecks, active: true },
    { label: 'Users', icon: UserCog },
    { label: 'Tenant', icon: Building2 },
  ],
  tasks: [
    {
      id: 't-freight',
      title: 'Draft Q4 freight reconciliation report',
      description: 'Cross-check carrier invoices against dispatch logs and flag the variance rows before review.',
      status: 'TODO',
      priority: 'HIGH',
      projectName: 'Finance Close — Q4',
      projectId: 'p-fin-q4',
      dueLabel: 'Due: Nov 3, 2026',
      overdue: true,
      createdByName: 'Bilal Ahmed',
    },
    {
      id: 't-ratecard',
      title: 'Review carrier rate card changes',
      description: 'Compare the updated regional rate cards with current lane pricing and note the deltas.',
      status: 'TODO',
      priority: 'MEDIUM',
      projectName: 'Procurement',
      projectId: 'p-proc',
      dueLabel: 'Due: Nov 12, 2026',
      overdue: false,
      createdByName: 'Elena Marsh',
    },
    {
      id: 't-labeling',
      title: 'Update warehouse labeling spec',
      description: 'Refresh the barcode labeling spec to match the new pallet sizes for the hub.',
      status: 'TODO',
      priority: 'LOW',
      projectName: 'Warehouse Ops',
      projectId: 'p-wh',
      dueLabel: 'Due: Nov 18, 2026',
      overdue: false,
      createdByName: 'Kwame Otieno',
    },
    {
      id: 't-triage',
      title: 'Triage support ticket backlog',
      description: 'Sort the open Route Planner tickets by severity and tag the ones needing a follow-up.',
      status: 'TODO',
      priority: 'MEDIUM',
      projectName: 'Route Planner',
      projectId: 'p-route',
      dueLabel: 'Due: Nov 20, 2026',
      overdue: false,
      createdByName: 'Elena Marsh',
    },
    {
      id: KEY_TASK_ID,
      title: 'Migrate legacy shipment export job',
      description: 'Move the nightly CSV export to the streaming endpoint and validate record counts.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      projectName: 'Drivers Service',
      projectId: 'p-drivers',
      dueLabel: 'Due: Nov 9, 2026',
      overdue: false,
      createdByName: 'Bilal Ahmed',
    },
    {
      id: 't-isolation',
      title: 'Validate tenant isolation test suite',
      description: 'Run the cross-tenant isolation specs against the staging schema and record failures.',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      projectName: 'Platform QA',
      projectId: 'p-qa',
      dueLabel: 'Due: Nov 14, 2026',
      overdue: false,
      createdByName: 'Priya Nair',
    },
    {
      id: 't-onboard',
      title: 'Onboard regional dispatch team',
      description: 'Provision accounts and assign the dispatch cohort to their regional project spaces.',
      status: 'COMPLETED',
      priority: 'HIGH',
      projectName: 'Onboarding',
      projectId: 'p-onboard',
      dueLabel: 'Due: Oct 27, 2026',
      overdue: false,
      createdByName: 'Kwame Otieno',
    },
    {
      id: 't-apicontract',
      title: 'Publish API contract v2 for Drivers service',
      description: 'Release the v2 OpenAPI contract and notify dependent consumer teams.',
      status: 'COMPLETED',
      priority: 'MEDIUM',
      projectName: 'Drivers Service',
      projectId: 'p-drivers',
      dueLabel: 'Due: Oct 30, 2026',
      overdue: false,
      createdByName: 'Priya Nair',
    },
  ],
};

// -------------------------------------------------------------- primitives
// fade-in helper for discrete stages (CSS transition smooths the flip).
const stageStyle = (on, { y = 10, x = 0, dur = 520 } = {}) => ({
  opacity: on ? 1 : 0,
  transform: on ? 'none' : `translate3d(${x}px, ${y}px, 0)`,
  transition: `opacity ${dur}ms ${EASE}, transform ${dur}ms ${EASE}`,
  willChange: 'opacity, transform',
});

const StatusBadge = ({ status }) => (
  <span className="sf-badge" style={{ color: STATUS_COLOR[status] }}>
    {STATUS_LABEL[status]}
  </span>
);

const PriorityBadge = ({ priority, highlight }) => {
  const weight = { HIGH: 1, MEDIUM: 0.82, LOW: 0.62 }[priority] ?? 0.7;
  const tone = highlight ? C.ice : C.silver;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2 py-[0.16rem]"
      style={{
        borderColor: 'var(--mwd-hairline-strong)',
        opacity: weight,
        transition: `opacity 420ms ${EASE}`,
      }}
    >
      <span
        style={{
          width: '0.34rem',
          height: '0.34rem',
          borderRadius: '999px',
          background: tone,
          boxShadow: highlight ? `0 0 8px ${tone}` : 'none',
          transition: `background 420ms ${EASE}, box-shadow 420ms ${EASE}`,
        }}
      />
      <span
        className="sf-display uppercase"
        style={{ fontSize: '0.58rem', letterSpacing: '0.14em', color: tone, transition: `color 420ms ${EASE}` }}
      >
        {PRIORITY_LABEL[priority]}
      </span>
    </span>
  );
};

const ActionButton = ({ icon: Icon, label, emphasis }) => (
  <button
    type="button"
    tabIndex={-1}
    aria-hidden="true"
    className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5"
    style={{
      borderColor: emphasis ? 'var(--mwd-hairline-strong)' : 'var(--mwd-hairline)',
      color: emphasis ? C.electric : C.silver,
      background: emphasis ? 'rgba(23, 107, 255, 0.10)' : 'transparent',
      transition: `all 380ms ${EASE}`,
      cursor: 'default',
    }}
  >
    <Icon size={13} strokeWidth={2.2} />
    <span className="sf-display" style={{ fontSize: '0.72rem', letterSpacing: '0.01em' }}>
      {label}
    </span>
  </button>
);

// ------------------------------------------------------------------- row
const TaskRow = ({ task, visible, appearing, hiding, highlight, justCompleted }) => {
  const effStatus = task.id === KEY_TASK_ID && justCompleted ? 'COMPLETED' : task.status;

  const maxHeight = !visible ? '18rem' : hiding ? '0rem' : '18rem';
  const opacity = !appearing ? 0 : hiding ? 0 : 1;
  const transform = !appearing ? 'translateY(10px)' : hiding ? 'translateY(-2px)' : 'none';

  const isDone = effStatus === 'COMPLETED';

  return (
    <div
      style={{
        overflow: 'hidden',
        maxHeight,
        opacity,
        transform,
        transition: `max-height 440ms ${EASE}, opacity 460ms ${EASE}, transform 460ms ${EASE}`,
      }}
    >
      <div
        className="flex flex-col gap-3 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6"
        style={{
          borderBottom: '1px solid var(--mwd-hairline)',
          boxShadow: justCompleted ? 'inset 2px 0 0 var(--mwd-electric)' : 'inset 2px 0 0 transparent',
          background: justCompleted ? 'rgba(23, 107, 255, 0.045)' : 'transparent',
          transition: `box-shadow 620ms ${EASE}, background 620ms ${EASE}`,
        }}
      >
        {/* left: content */}
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center justify-center"
              style={{
                width: '1.05rem',
                height: '1.05rem',
                borderRadius: '999px',
                border: `1px solid ${isDone ? C.electric : 'var(--mwd-hairline-strong)'}`,
                color: C.electric,
                opacity: isDone ? 1 : 0.25,
                transition: `all 520ms ${EASE}`,
              }}
            >
              {isDone ? <Check size={12} strokeWidth={3} /> : null}
            </span>
            <h3
              className="sf-display truncate"
              style={{
                fontSize: '0.95rem',
                color: C.white,
                textDecoration: isDone ? 'line-through' : 'none',
                textDecorationColor: 'var(--mwd-hairline-strong)',
                textDecorationThickness: '1px',
                opacity: isDone ? 0.72 : 1,
                transition: `opacity 520ms ${EASE}, text-decoration-color 520ms ${EASE}`,
              }}
            >
              {task.title}
            </h3>
            <StatusBadge status={effStatus} />
            <PriorityBadge priority={task.priority} highlight={highlight} />
          </div>

          <p
            className="line-clamp-1"
            style={{ fontSize: '0.75rem', color: 'var(--mwd-silver)', opacity: 0.66 }}
          >
            {task.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5" style={{ fontSize: '0.72rem' }}>
            <a
              href="#preview"
              onClick={(e) => e.preventDefault()}
              tabIndex={-1}
              aria-hidden="true"
              className="inline-flex items-center gap-1.5"
              style={{
                color: highlight ? C.electric : C.silver,
                fontWeight: 600,
                opacity: highlight ? 1 : 0.78,
                transition: `color 460ms ${EASE}, opacity 460ms ${EASE}`,
                cursor: 'default',
              }}
            >
              <Folder size={13} strokeWidth={2.2} />
              <span>{task.projectName}</span>
            </a>
            <span
              className="inline-flex items-center gap-1.5"
              style={{
                color: task.overdue && !isDone ? C.electric : 'var(--mwd-silver)',
                opacity: task.overdue && !isDone ? 0.95 : 0.6,
                fontWeight: task.overdue && !isDone ? 600 : 400,
              }}
            >
              <CalendarDays size={13} strokeWidth={2} />
              <span>
                {task.dueLabel}
                {task.overdue && !isDone ? ' (Overdue)' : ''}
              </span>
            </span>
            <span style={{ color: 'var(--mwd-silver)', opacity: 0.55 }}>Assigned by {task.createdByName}</span>
          </div>
        </div>

        {/* right: quick actions (only Start / Mark Done / Reopen exist) */}
        <div className="flex shrink-0 items-center gap-2">
          {effStatus === 'TODO' && <ActionButton icon={Play} label="Start" />}
          {effStatus === 'IN_PROGRESS' && <ActionButton icon={Check} label="Mark Done" emphasis />}
          {effStatus === 'COMPLETED' && <ActionButton icon={RotateCw} label="Reopen" />}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ chrome
const NavItem = ({ item, on }) => {
  const Icon = item.icon;
  return (
    <div
      className="flex items-center gap-3 rounded-xl px-3 py-2.5"
      style={{
        opacity: on ? 1 : 0,
        transform: on ? 'none' : 'translateX(-6px)',
        background: item.active ? 'rgba(23, 107, 255, 0.12)' : 'transparent',
        transition: `all 460ms ${EASE}`,
      }}
    >
      <Icon size={17} strokeWidth={2} style={{ color: item.active ? C.electric : 'var(--mwd-silver)', opacity: item.active ? 1 : 0.62 }} />
      <span
        className="sf-display"
        style={{ fontSize: '0.83rem', color: item.active ? C.electric : 'var(--mwd-silver)', fontWeight: item.active ? 600 : 400, opacity: item.active ? 1 : 0.78 }}
      >
        {item.label}
      </span>
    </div>
  );
};

const Sidebar = ({ on }) => (
  <aside
    className="hidden shrink-0 flex-col border-r lg:flex"
    style={{ width: '15rem', borderColor: 'var(--mwd-hairline)', background: 'rgba(8, 15, 30, 0.55)', ...stageStyle(on, { y: 0 }) }}
  >
    <div className="flex items-center gap-3 border-b px-5 py-4" style={{ borderColor: 'var(--mwd-hairline)' }}>
      <span
        className="sf-display inline-flex items-center justify-center rounded-xl"
        style={{ width: '2rem', height: '2rem', background: 'linear-gradient(150deg, var(--mwd-electric), var(--mwd-ice))', color: C.white, fontWeight: 700, fontSize: '0.95rem' }}
      >
        S
      </span>
      <div style={{ lineHeight: 1.15 }}>
        <span className="sf-display block" style={{ fontSize: '0.85rem', color: C.white, fontWeight: 600 }}>Sufinex</span>
        <span className="sf-display block uppercase" style={{ fontSize: '0.56rem', letterSpacing: '0.18em', color: C.ice, opacity: 0.7 }}>Multi-Tenant</span>
      </div>
    </div>

    <div className="border-b px-5 py-3" style={{ borderColor: 'var(--mwd-hairline)', ...stageStyle(on) }}>
      <span className="sf-display block uppercase" style={{ fontSize: '0.56rem', letterSpacing: '0.2em', color: 'var(--mwd-silver)', opacity: 0.5 }}>Organization</span>
      <span className="block truncate" style={{ fontSize: '0.78rem', color: 'var(--mwd-white)', opacity: 0.9, marginTop: '0.15rem' }}>{SAMPLE_DATA.tenant.name}</span>
      <span className="block font-mono truncate" style={{ fontSize: '0.62rem', color: 'var(--mwd-silver)', opacity: 0.45 }}>{SAMPLE_DATA.tenant.slug}</span>
    </div>

    <nav className="flex-1 space-y-1 overflow-hidden px-3 py-4">
      {SAMPLE_DATA.nav.map((item, i) => (
        <div key={item.label} style={{ transitionDelay: `${i * 45}ms` }}>
          <NavItem item={item} on={on} />
        </div>
      ))}
    </nav>

    <div className="border-t px-4 py-3" style={{ borderColor: 'var(--mwd-hairline)', ...stageStyle(on) }}>
      <div className="flex items-center gap-3 rounded-xl px-2 py-1.5" style={{ background: 'rgba(12, 23, 40, 0.7)' }}>
        <span className="sf-display inline-flex items-center justify-center rounded-lg" style={{ width: '2rem', height: '2rem', background: 'rgba(23, 107, 255, 0.16)', color: C.electric, fontWeight: 700, fontSize: '0.8rem' }}>SI</span>
        <div className="min-w-0" style={{ lineHeight: 1.2 }}>
          <p className="sf-display truncate" style={{ fontSize: '0.76rem', color: C.white }}>{SAMPLE_DATA.user.assignedToName}</p>
          <p className="truncate" style={{ fontSize: '0.62rem', color: 'var(--mwd-silver)', opacity: 0.6 }}>{SAMPLE_DATA.user.email}</p>
        </div>
        <span className="sf-badge ml-auto" style={{ color: C.silver, fontSize: '0.5rem' }}>{SAMPLE_DATA.user.role}</span>
      </div>
    </div>
  </aside>
);

const Topbar = ({ on }) => (
  <header
    className="flex shrink-0 items-center justify-between border-b px-5 md:px-7"
    style={{ height: '3.5rem', borderColor: 'var(--mwd-hairline)', background: 'rgba(8, 15, 30, 0.35)', ...stageStyle(on, { y: 0 }) }}
  >
    <span className="inline-flex items-center gap-2 rounded-full border px-3 py-1" style={{ borderColor: 'var(--mwd-hairline)', ...stageStyle(on) }}>
      <Building2 size={14} strokeWidth={2} style={{ color: C.ice, opacity: 0.8 }} />
      <span style={{ fontSize: '0.74rem', color: 'var(--mwd-white)', opacity: 0.85 }}>{SAMPLE_DATA.tenant.name}</span>
      <span className="font-mono" style={{ fontSize: '0.66rem', color: 'var(--mwd-silver)', opacity: 0.55 }}>{SAMPLE_DATA.tenant.slug}</span>
    </span>

    <span className="inline-flex items-center gap-2">
      <span className="sf-display text-right" style={{ fontSize: '0.78rem', color: 'var(--mwd-white)' }}>{SAMPLE_DATA.user.assignedToName}</span>
      <span className="sf-badge" style={{ color: C.electric }}>{SAMPLE_DATA.user.role}</span>
    </span>
  </header>
);

// --------------------------------------------------------------- filter bar
const FilterBar = ({ on, filterActive }) => {
  const fieldStyle = {
    borderColor: filterActive ? 'var(--mwd-hairline-strong)' : 'var(--mwd-hairline)',
    background: 'rgba(8, 15, 30, 0.5)',
    transition: `border-color 400ms ${EASE}`,
  };
  return (
    <div className="sf-surface rounded-2xl p-3 md:p-4" style={stageStyle(on)}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        {/* search */}
        <div className="relative flex-1">
          <Search size={16} strokeWidth={2} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--mwd-silver)', opacity: 0.5 }} />
          <input
            type="text"
            readOnly
            tabIndex={-1}
            aria-hidden="true"
            placeholder="Search your tasks..."
            className="w-full rounded-xl border py-2 pl-9 pr-3 outline-none"
            style={{ ...fieldStyle, color: 'var(--mwd-white)', fontSize: '0.82rem' }}
          />
        </div>

        <div className="flex items-center gap-2">
          {/* status filter select */}
          <div
            className="inline-flex items-center gap-2 rounded-xl border px-3 py-2"
            style={fieldStyle}
          >
            <span className="sf-display" style={{ fontSize: '0.78rem', color: 'var(--mwd-white)', opacity: 0.9 }}>
              {filterActive ? 'To Do' : 'All Statuses'}
            </span>
            <span
              style={{
                width: '0.4rem',
                height: '0.4rem',
                borderRight: `1.5px solid ${C.silver}`,
                borderBottom: `1.5px solid ${C.silver}`,
                transform: 'rotate(45deg) translate(-1px, -1px)',
                opacity: 0.6,
              }}
            />
          </div>

          {/* Reset only shows while a filter is applied (real app behavior) */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2"
            style={{
              opacity: filterActive ? 1 : 0,
              transform: filterActive ? 'none' : 'translateX(-4px)',
              color: C.ice,
              transition: `all 420ms ${EASE}`,
            }}
          >
            <RotateCcw size={13} strokeWidth={2} />
            <span className="sf-display" style={{ fontSize: '0.78rem' }}>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------ summary strip
const SummaryStrip = ({ on, completed, inProgress, todo, total, completionPct }) => {
  const stat = (label, value, tone) => (
    <div className="flex items-baseline gap-2">
      <span className="sf-display" style={{ fontSize: '1.15rem', color: tone, fontWeight: 600, lineHeight: 1 }}>{value}</span>
      <span className="sf-display uppercase" style={{ fontSize: '0.56rem', letterSpacing: '0.16em', color: 'var(--mwd-silver)', opacity: 0.65 }}>{label}</span>
    </div>
  );
  return (
    <div
      className="sf-surface rounded-2xl px-5 py-4"
      style={{
        opacity: on ? 1 : 0,
        transform: on ? 'none' : 'translateY(12px)',
        transition: `opacity 560ms ${EASE}, transform 560ms ${EASE}`,
      }}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {stat('To Do', todo, C.silver)}
          {stat('In Progress', inProgress, C.electric)}
          {stat('Completed', completed, C.ice)}
          {stat('Total', total, C.white)}
        </div>
        <div className="w-full md:w-64">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="sf-display uppercase" style={{ fontSize: '0.56rem', letterSpacing: '0.18em', color: 'var(--mwd-silver)', opacity: 0.7 }}>
              Personal Completion Progress
            </span>
            <span className="sf-display" style={{ fontSize: '0.7rem', color: C.ice }}>{completionPct}%</span>
          </div>
          <div className="sf-meter h-1.5 w-full overflow-hidden rounded-full" style={{ background: 'var(--mwd-hairline)' }}>
            <span className="block h-full rounded-full" style={{ width: on ? `${completionPct}%` : '0%', background: `linear-gradient(90deg, ${C.electric}, ${C.ice})` }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// --------------------------------------------------------------- pagination
const PaginationBar = ({ on, shown }) => (
  <div className="flex flex-col items-center justify-between gap-3 px-1 sm:flex-row" style={stageStyle(on)}>
    <span style={{ fontSize: '0.72rem', color: 'var(--mwd-silver)', opacity: 0.6 }}>
      Showing <span style={{ color: C.white, opacity: 0.9 }}>1</span> to{' '}
      <span style={{ color: C.white, opacity: 0.9 }}>{shown}</span> of{' '}
      <span style={{ color: C.white, opacity: 0.9 }}>{shown}</span> results
    </span>
    <div className="flex items-center gap-2">
      <span className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5" style={{ borderColor: 'var(--mwd-hairline)', color: 'var(--mwd-silver)', opacity: 0.4 }}>
        <ChevronLeft size={14} /> Previous
      </span>
      <span className="sf-display px-1" style={{ fontSize: '0.72rem', color: 'var(--mwd-silver)', opacity: 0.7 }}>Page 1 of 1</span>
      <span className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5" style={{ borderColor: 'var(--mwd-hairline)', color: 'var(--mwd-silver)', opacity: 0.4 }}>
        Next <ChevronRight size={14} />
      </span>
    </div>
  </div>
);

// =============================================================== component
const TaskInboxShowcase = ({ progress = 0 }) => {
  const P = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;

  // staged visibility (discrete thresholds; CSS transitions smooth the flips)
  const chromeOn = P >= 0.04;
  const headerOn = P >= 0.05;
  const filterOn = P >= 0.07;
  const listCardOn = P >= 0.14;

  const filterActive = P >= 0.34 && P < 0.5; // demonstrates the "To Do" filter
  const highlight = P >= 0.52;
  const justCompleted = P >= TASK_COMPLETION_AT; // key moment: IN_PROGRESS -> COMPLETED
  const summaryOn = P >= 0.82;
  const paginationOn = P >= 0.24;

  // effective (post-choreography) status for counts
  const effectiveStatus = (t) => (t.id === KEY_TASK_ID && justCompleted ? 'COMPLETED' : t.status);

  const todo = SAMPLE_DATA.tasks.filter((t) => effectiveStatus(t) === 'TODO').length;
  const inProgress = SAMPLE_DATA.tasks.filter((t) => effectiveStatus(t) === 'IN_PROGRESS').length;
  const completed = SAMPLE_DATA.tasks.filter((t) => effectiveStatus(t) === 'COMPLETED').length;
  const total = SAMPLE_DATA.tasks.length;
  const completionPct = Math.round((completed / total) * 100);
  const shownCount = filterActive ? todo : total;

  return (
    <div
      className="sf-surface absolute inset-0 flex overflow-hidden"
      style={{ background: 'linear-gradient(160deg, var(--mwd-navy-deep), var(--mwd-navy) 60%)', border: 'none' }}
    >
      <Sidebar on={chromeOn} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar on={chromeOn} />

        {/* content */}
        <div className="flex-1 overflow-y-auto px-4 py-5 md:px-8 md:py-6">
          <div className="mx-auto flex max-w-[64rem] flex-col gap-4">
            {/* heading */}
            <div style={stageStyle(headerOn, { y: 8 })}>
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="sf-display" style={{ fontSize: '1.4rem', color: C.white, letterSpacing: '-0.02em' }}>
                    My Assigned Tasks
                  </h2>
                  <p style={{ fontSize: '0.78rem', color: 'var(--mwd-silver)', opacity: 0.62, marginTop: '0.2rem' }}>
                    Review, update status, and manage all tasks assigned directly to you across projects.
                  </p>
                </div>
                <span className="sf-eyebrow" style={{ opacity: chromeOn ? 0.8 : 0, transition: `opacity 500ms ${EASE}`, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Inbox size={13} strokeWidth={2} /> Personal Workspace
                </span>
              </div>
            </div>

            {/* filter bar */}
            <FilterBar on={filterOn} filterActive={filterActive} />

            {/* demo note that the filter change is illustrative, not live */}
            <div
              className="flex items-center justify-between px-1"
              style={{ opacity: headerOn ? 1 : 0, transition: `opacity 500ms ${EASE}` }}
            >
              <span className="sf-display uppercase" style={{ fontSize: '0.6rem', letterSpacing: '0.18em', color: 'var(--mwd-silver)', opacity: 0.5 }}>
                {filterActive ? 'Filtered · sample' : 'All tasks'}
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1"
                style={{
                  borderColor: justCompleted ? 'var(--mwd-hairline-strong)' : 'var(--mwd-hairline)',
                  background: justCompleted ? 'rgba(23, 107, 255, 0.10)' : 'transparent',
                  transition: `all 560ms ${EASE}`,
                }}
              >
                <Check size={12} strokeWidth={2.5} style={{ color: justCompleted ? C.electric : 'var(--mwd-silver)', opacity: justCompleted ? 1 : 0.55 }} />
                <span className="sf-display" style={{ fontSize: '0.66rem', color: justCompleted ? C.electric : 'var(--mwd-silver)', opacity: justCompleted ? 1 : 0.6 }}>
                  Completed · {completed}
                </span>
              </span>
            </div>

            {/* list card */}
            <div
              className="sf-surface overflow-hidden rounded-2xl"
              style={{
                opacity: listCardOn ? 1 : 0,
                transform: listCardOn ? 'none' : 'translateY(14px)',
                transition: `opacity 540ms ${EASE}, transform 540ms ${EASE}`,
              }}
            >
              {SAMPLE_DATA.tasks.map((task, i) => {
                const appearing = P >= 0.16 + i * 0.028;
                const visible = P >= 0.14;
                const hiding = filterActive && effectiveStatus(task) !== 'TODO';
                return (
                  <TaskRow
                    key={task.id}
                    task={task}
                    visible={visible}
                    appearing={appearing}
                    hiding={hiding}
                    highlight={highlight}
                    justCompleted={justCompleted}
                  />
                );
              })}
            </div>

            {/* pagination affordance */}
            <PaginationBar on={paginationOn} shown={shownCount} />

            {/* summary strip */}
            <SummaryStrip
              on={summaryOn}
              completed={completed}
              inProgress={inProgress}
              todo={todo}
              total={total}
              completionPct={completionPct}
            />

            {/* honest caption */}
            <p
              className="sf-display uppercase"
              style={{
                textAlign: 'center',
                fontSize: '0.56rem',
                letterSpacing: '0.24em',
                color: 'var(--mwd-silver)',
                opacity: summaryOn ? 0.5 : 0,
                transition: `opacity 600ms ${EASE}`,
              }}
            >
              Illustrative preview · sample data
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskInboxShowcase;
