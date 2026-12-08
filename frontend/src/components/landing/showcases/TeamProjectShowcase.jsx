import React from 'react';
import {
  Users,
  CalendarDays,
  Flag,
  Check,
  Shield,
  Activity,
  Layers,
  CircleDot,
  ArrowRight,
  Building2,
} from 'lucide-react';

/* ==========================================================================
   TeamProjectShowcase
   Cinematic product mock for Scene 05 — shown on a conference-room TV.
   A PURE function of `progress` (0..1) from the GSAP scroll timeline.
   No listeners, no rAF, no timers — every stage is derived from comparisons
   and continuous ramps of `progress`, so scrubbing forward/back is exact.

   Choreography windows:
     0.05  team overview          (cards + member profile chips)
     0.22  connection lines draw  (team members -> organization)
     0.38  project overview       (3 project cards)
     0.52  kanban board opens     (To Do / In Progress / Completed)
     0.66  ONE card travels       (TODO -> IN_PROGRESS -> COMPLETED over .66..92)
     0.82  analytics band         (6 project metrics + completion progress)
   ========================================================================== */

/* --------------------------------------------------------------- math utils */
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// ramp: 0 -> 1 across [a,b] of progress.
const ramp = (p, a, b) => clamp01((p - a) / (b - a));

// window: staged reveal for a whole view. Enters over [a,b], exits over [c,d].
// Returns opacity + a gentle vertical drift so each view feels intentional.
const window0 = (p, a, b, c, d) => {
  const inR = ramp(p, a, b);
  const outR = ramp(p, c, d);
  return {
    op: inR * (1 - outR),
    ty: (1 - inR) * 26 + outR * -26,
    inR,
    outR,
  };
};

/* ------------------------------------------------------------------- palette
   Enum labels + colours are verified against the real app (ProjectDetails.jsx,
   MyTasks.jsx). Accent tones are muted for the "Midnight Corporate" theme. */
const STATUS = {
  ACTIVE: { label: 'ACTIVE', color: '#43B9FF' },
  COMPLETED: { label: 'COMPLETED', color: '#35B283' },
  ARCHIVED: { label: 'ARCHIVED', color: '#8A9AB0' },
};
const PRIORITY = {
  LOW: { label: 'LOW', color: '#B9C7D9' },
  MEDIUM: { label: 'MEDIUM', color: '#E0A955' },
  HIGH: { label: 'HIGH', color: '#E0607A' },
};
// Kanban columns use the *literal enum* names the codebase persists.
const COLUMNS = [
  { key: 'TODO', title: 'To Do', color: '#B9C7D9', center: 16.667 },
  { key: 'IN_PROGRESS', title: 'In Progress', color: '#43B9FF', center: 50 },
  { key: 'COMPLETED', title: 'Completed', color: '#35B283', center: 83.333 },
];
const STATUS_TEXT = COLUMNS.reduce((m, c) => ((m[c.key] = c), m), {});

/* -------------------------------------------------------------- sample data
   One plausible tenant: "Northwind Logistics". 6 people, 3 teams, 3 projects,
   8 tasks in the featured board. Names / proportions kept realistic. */
const SAMPLE_DATA = {
  org: 'Northwind Logistics',
  people: {
    priya: { name: 'Priya Raman', orgRole: 'TENANT_ADMIN', title: 'Operations Lead' },
    marcus: { name: 'Marcus Webb', orgRole: 'USER', title: 'Dispatch Coordinator' },
    elena: { name: 'Elena Duarte', orgRole: 'USER', title: 'Warehouse Manager' },
    tom: { name: 'Tom Ferreira', orgRole: 'USER', title: 'Systems Analyst' },
    aisha: { name: 'Aisha Khan', orgRole: 'USER', title: 'Support Engineer' },
    daniel: { name: 'Daniel Osei', orgRole: 'USER', title: 'Logistics Planner' },
  },
  teams: [
    { id: 'freight', name: 'Freight Operations', members: ['priya', 'marcus', 'daniel'], projects: 1, createdBy: 'priya', createdOn: 'Jan 08, 2026' },
    { id: 'warehouse', name: 'Warehouse Systems', members: ['elena', 'tom'], projects: 1, createdBy: 'priya', createdOn: 'Feb 02, 2026' },
    { id: 'platform', name: 'Customer Platform', members: ['aisha', 'priya'], projects: 1, createdBy: 'elena', createdOn: 'Mar 15, 2026' },
  ],
  projects: [
    {
      id: 'p1',
      name: 'Q3 Freight Network Expansion',
      desc: 'Re-model regional hub routing and carrier capacity for peak-season lanes.',
      status: 'ACTIVE',
      priority: 'HIGH',
      team: 'Freight Operations',
      tasks: 8,
      members: 3,
      manager: 'priya', // project role: MANAGER
      roster: ['marcus', 'daniel'], // project role: MEMBER
      due: 'Aug 29, 2026',
      featured: true,
    },
    {
      id: 'p2',
      name: 'Warehouse Automation Rollout',
      desc: 'Deploy scanner firmware and reconcile depot inventory across three sites.',
      status: 'ACTIVE',
      priority: 'MEDIUM',
      team: 'Warehouse Systems',
      tasks: 6,
      members: 2,
      manager: 'elena',
      roster: ['tom'],
      due: 'Sep 17, 2026',
    },
    {
      id: 'p3',
      name: 'Customer Portal Migration',
      desc: 'Move legacy support intake onto the new self-service customer portal.',
      status: 'COMPLETED',
      priority: 'LOW',
      team: 'Customer Platform',
      tasks: 5,
      members: 2,
      manager: 'aisha',
      roster: ['priya'],
      due: 'Jun 30, 2026',
    },
  ],
  // Kanban board for the featured project. Traveler is rendered separately.
  board: [
    { id: 'b1', status: 'TODO', title: 'Draft carrier capacity report', assignee: 'daniel', priority: 'MEDIUM', due: 'Aug 25' },
    { id: 'b2', status: 'TODO', title: 'Validate SLA thresholds', assignee: 'priya', priority: 'LOW', due: 'Aug 28' },
    { id: 'b3', status: 'IN_PROGRESS', title: 'Model regional hub load', assignee: 'marcus', priority: 'HIGH', due: 'Aug 20', overdue: true },
    { id: 'b4', status: 'IN_PROGRESS', title: 'Sync tariff tables', assignee: 'daniel', priority: 'MEDIUM', due: 'Aug 24' },
    { id: 'b5', status: 'COMPLETED', title: 'Map existing lanes', assignee: 'priya', priority: 'LOW', due: 'Aug 12' },
    { id: 'b6', status: 'COMPLETED', title: 'Inventory depot assets', assignee: 'elena', priority: 'MEDIUM', due: 'Aug 09' },
    { id: 'b7', status: 'COMPLETED', title: 'Audit carrier contracts', assignee: 'marcus', priority: 'HIGH', due: 'Aug 06' },
  ],
  // The single card that visibly travels across the board.
  traveler: {
    id: 't1',
    title: 'Update hub routing rules',
    assignedToName: 'Marcus Webb',
    priority: 'HIGH',
    dueDate: 'Aug 21',
    project: 'Q3 Freight Network Expansion',
  },
  // Metrics for the featured project — these six + completion, labelled exactly.
  metrics: [
    { label: 'Total Tasks', value: 8, color: '#F4F7FC' },
    { label: 'In Progress', value: 2, color: '#43B9FF' },
    { label: 'Completed Tasks', value: 4, color: '#35B283' },
    { label: 'Pending To Do', value: 2, color: '#E0A955' },
    { label: 'High Priority', value: 3, color: '#E0607A' },
    { label: 'Overdue Tasks', value: 1, color: '#E0607A' },
  ],
  completion: 50, // 4 of 8 tasks completed
};

const initials = (name) =>
  name
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/* --------------------------------------------------------------- primitives */
const Pill = ({ label, color, className = '' }) => (
  <span className={`sf-badge ${className}`} style={{ color }}>
    {label}
  </span>
);

const Dot = ({ color }) => (
  <span
    aria-hidden="true"
    className="inline-block h-[7px] w-[7px] shrink-0 rounded-full"
    style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}55` }}
  />
);

const Avatar = ({ name, size = 26, ring = false }) => (
  <span
    className="sf-display inline-flex shrink-0 items-center justify-center rounded-full"
    style={{
      width: size,
      height: size,
      fontSize: size * 0.4,
      color: 'var(--mwd-ice)',
      background: 'rgba(23,107,255,0.14)',
      border: `1px solid ${ring ? 'rgba(67,185,255,0.5)' : 'var(--mwd-hairline)'}`,
    }}
  >
    {initials(name)}
  </span>
);

const Meter = ({ value, color = 'var(--mwd-electric)', height = 8, style }) => (
  <div
    className="sf-meter w-full overflow-hidden rounded-full"
    style={{ height, background: 'var(--mwd-hairline)', ...style }}
  >
    <span
      className="block h-full rounded-full"
      style={{
        width: `${value}%`,
        background: `linear-gradient(90deg, ${color}, var(--mwd-ice))`,
      }}
    />
  </div>
);

/* --------------------------------------------------------------------- views */

/* Stage 1 + 2: team overview with member chips, then connection lines drawn
   from each member up to the organization node. */
const OrgRoleTag = ({ role }) => (
  <span className="inline-flex items-center gap-1 text-[0.6rem] tracking-[0.1em] text-[var(--mwd-silver)]">
    <Shield size={10} style={{ color: role === 'TENANT_ADMIN' ? 'var(--mwd-ice)' : 'var(--mwd-silver)' }} />
    {role}
  </span>
);

const MemberChip = ({ person, style }) => (
  <div
    className="flex items-center gap-2 rounded-lg px-2 py-1.5"
    style={{
      border: '1px solid var(--mwd-hairline)',
      background: 'rgba(16,29,51,0.6)',
      ...style,
    }}
  >
    <Avatar name={person.name} size={22} />
    <div className="leading-tight">
      <div className="text-[0.72rem] font-medium text-[var(--mwd-white)]">{person.name}</div>
      <OrgRoleTag role={person.orgRole} />
    </div>
  </div>
);

const TeamsView = ({ p }) => {
  const conn = ramp(p, 0.22, 0.32); // connection lines draw in (stage 2)
  const nodeScale = conn;
  const { org, teams, people } = SAMPLE_DATA;

  return (
    <div className="flex h-full flex-col">
      <div className="mb-1 flex items-baseline justify-between">
        <div>
          <div className="sf-eyebrow mb-1.5">01 · Organization &amp; Teams</div>
          <h3 className="sf-display text-[1.5rem] font-semibold text-[var(--mwd-white)]">
            People grouped into teams
          </h3>
        </div>
        <span className="text-[0.8rem] text-[var(--mwd-silver)]/80">{org}</span>
      </div>

      {/* relative canvas: SVG connectors overlay the org node + team cards */}
      <div className="relative mt-1 flex flex-1 flex-col">
        {/* org node */}
        <div className="flex justify-center" style={{ opacity: ramp(p, 0.05, 0.11) }}>
          <div
            className="sf-glass-edge relative z-10 flex items-center gap-2.5 rounded-full px-5 py-2"
            style={{
              background: 'rgba(23,107,255,0.14)',
              border: '1px solid rgba(67,185,255,0.4)',
            }}
          >
            <Building2 size={16} style={{ color: 'var(--mwd-ice)' }} />
            <span className="sf-display text-[0.95rem] font-semibold text-[var(--mwd-white)]">{org}</span>
            <span className="text-[0.6rem] uppercase tracking-[0.18em] text-[var(--mwd-silver)]">
              Tenant · Organization
            </span>
          </div>
        </div>

        {/* connectors */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[2.1rem] z-0 h-[3.6rem] w-full"
          viewBox="0 0 100 40"
          preserveAspectRatio="none"
        >
          {[16.6, 50, 83.3].map((cx, i) => (
            <path
              key={cx}
              d={`M50 0 C50 ${14 + i * 2}, ${cx} 20, ${cx} 38`}
              fill="none"
              pathLength="1"
              stroke="var(--mwd-electric)"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeDasharray="1"
              strokeDashoffset={1 - conn}
              style={{ opacity: conn * 0.7 }}
            />
          ))}
        </svg>

        {/* team cards */}
        <div className="mt-[3.2rem] grid flex-1 grid-cols-3 gap-4">
          {teams.map((team, i) => {
            const rv = window0(p, 0.05 + i * 0.02, 0.11 + i * 0.02, 1, 2);
            return (
              <div
                key={team.id}
                className="sf-surface flex flex-col rounded-xl p-4"
                style={{ opacity: rv.op, transform: `translateY(${rv.ty}px)` }}
              >
                <div className="flex items-center gap-2">
                  <Layers size={15} style={{ color: 'var(--mwd-ice)' }} />
                  <h4 className="sf-display text-[1.02rem] font-semibold text-[var(--mwd-white)]">
                    {team.name}
                  </h4>
                </div>

                <div className="sf-eyebrow mt-3 mb-1.5">Team Members</div>
                <div className="flex flex-wrap gap-2">
                  {team.members.map((id, j) => (
                    <MemberChip
                      key={id}
                      person={people[id]}
                      style={{
                        opacity: conn, // members "link up" as connectors draw
                        transform: `translateY(${(1 - conn) * 6}px)`,
                        transitionDelay: `${j * 40}ms`,
                      }}
                    />
                  ))}
                </div>

                <div className="my-3 h-px w-full" style={{ background: 'var(--mwd-hairline)' }} />

                <div className="flex items-center gap-4 text-[0.75rem] text-[var(--mwd-silver)]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={13} /> {team.members.length} members
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CircleDot size={13} /> {team.projects} projects
                  </span>
                </div>

                <div className="mt-2 space-y-0.5 text-[0.66rem] text-[var(--mwd-silver)]/80">
                  <div>
                    Created by{' '}
                    <span className="text-[var(--mwd-white)]">{people[team.createdBy].name}</span>
                  </div>
                  <div>
                    Created on <span className="text-[var(--mwd-white)]">{team.createdOn}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span
                    className="sf-display inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.75rem] font-medium"
                    style={{
                      border: '1px solid rgba(67,185,255,0.45)',
                      color: 'var(--mwd-ice)',
                      opacity: 0.9,
                    }}
                  >
                    View Team <ArrowRight size={12} />
                  </span>
                  <span className="text-[0.62rem] uppercase tracking-[0.14em] text-[var(--mwd-silver)]/60">
                    Team card
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* connector node dots on each card top, scale in with conn */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-[3.2rem] z-10 flex justify-around px-[8%]"
        >
          {teams.map((t, i) => (
            <span
              key={i}
              className="block h-2.5 w-2.5 rounded-full"
              style={{
                background: 'var(--mwd-electric)',
                transform: `scale(${nodeScale})`,
                boxShadow: `0 0 10px rgba(23,107,255,${0.6 * nodeScale})`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* Role-scope explainer — makes the org-role vs project-role distinction
   visually explicit (two genuinely different concepts in the product). */
const RoleScopeSplit = ({ style }) => (
  <div
    className="sf-surface flex items-center gap-4 rounded-xl px-4 py-2.5"
    style={{ ...style }}
  >
    <span className="sf-eyebrow">Role scopes</span>
    <div className="flex items-center gap-2">
      <span className="text-[0.7rem] text-[var(--mwd-silver)]">Organization role</span>
      <Pill label="TENANT_ADMIN" color="var(--mwd-ice)" />
      <Pill label="USER" color="var(--mwd-silver)" />
    </div>
    <span className="h-6 w-px" style={{ background: 'var(--mwd-hairline-strong)' }} />
    <div className="flex items-center gap-2">
      <span className="text-[0.7rem] text-[var(--mwd-silver)]">Project role</span>
      <Pill label="MANAGER" color="#E0A955" />
      <Pill label="MEMBER" color="#35B283" />
    </div>
  </div>
);

/* Stage 3: project overview cards. */
const ProjectsView = ({ p }) => {
  const { projects, people } = SAMPLE_DATA;
  const splitRv = window0(p, 0.37, 0.41, 1, 2);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex items-baseline justify-between">
        <div>
          <div className="sf-eyebrow mb-1.5">02 · Projects</div>
          <h3 className="sf-display text-[1.5rem] font-semibold text-[var(--mwd-white)]">
            Work tracked per team
          </h3>
        </div>
      </div>

      <RoleScopeSplit
        style={{ opacity: splitRv.op, transform: `translateY(${splitRv.ty}px)`, marginBottom: '1rem' }}
      />

      <div className="grid flex-1 grid-cols-3 gap-4">
        {projects.map((pr, i) => {
          const rv = window0(p, 0.38 + i * 0.02, 0.44 + i * 0.02, 1, 2);
          const st = STATUS[pr.status];
          const pr2 = PRIORITY[pr.priority];
          return (
            <article
              key={pr.id}
              className={`sf-surface flex flex-col rounded-xl p-4 ${pr.featured ? 'sf-glass-edge' : ''}`}
              style={{ opacity: rv.op, transform: `translateY(${rv.ty}px)` }}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="sf-display text-[1.02rem] font-semibold leading-tight text-[var(--mwd-white)]">
                  {pr.name}
                </h4>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Dot color={st.color} />
                  <Pill label={st.label} color={st.color} />
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Flag size={11} style={{ color: pr2.color }} />
                  <Pill label={pr2.label} color={pr2.color} />
                </span>
              </div>

              <p className="mt-2.5 text-[0.78rem] leading-relaxed text-[var(--mwd-silver)]">{pr.desc}</p>

              <div className="my-3 h-px w-full" style={{ background: 'var(--mwd-hairline)' }} />

              <div className="text-[0.72rem] text-[var(--mwd-silver)]/80">
                Owning team · <span className="text-[var(--mwd-white)]">{pr.team}</span>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Avatar name={people[pr.manager].name} size={22} ring />
                  <span className="text-[0.66rem] leading-tight text-[var(--mwd-silver)]">
                    {people[pr.manager].name}
                    <br />
                    <span className="tracking-[0.1em]" style={{ color: '#E0A955' }}>
                      MANAGER
                    </span>
                  </span>
                </div>
                <div className="flex -space-x-1.5">
                  {pr.roster.map((id) => (
                    <Avatar key={id} name={people[id].name} size={22} />
                  ))}
                  <span
                    className="sf-display ml-2 inline-flex items-center rounded-full px-2 py-0.5 text-[0.58rem]"
                    style={{ border: '1px solid var(--mwd-hairline)', color: 'var(--mwd-silver)' }}
                  >
                    MEMBER
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-4 text-[0.72rem] text-[var(--mwd-silver)]">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={12} style={{ color: 'var(--mwd-ice)' }} /> {pr.tasks} tasks
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users size={12} style={{ color: 'var(--mwd-ice)' }} /> {pr.members} members
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={12} style={{ color: 'var(--mwd-ice)' }} /> Due: {pr.due}
                </span>
              </div>

              <div className="mt-3">
                <Meter value={pr.featured ? 50 : pr.status === 'COMPLETED' ? 100 : 62} />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

/* A single kanban task card (DTO-correct field names). Reused for static +
   the traveling card. */
const TaskCard = ({ task, compact = false, style, shadow = false, statusKey }) => {
  const pr = PRIORITY[task.priority];
  const st = statusKey ? STATUS_TEXT[statusKey] : null;
  return (
    <div
      className="rounded-lg px-3 py-2.5"
      style={{
        border: '1px solid var(--mwd-hairline)',
        background: 'rgba(12,23,40,0.85)',
        boxShadow: shadow ? '0 22px 44px -22px rgba(23,107,255,0.75)' : '0 1px 0 rgba(185,199,217,0.04) inset',
        ...style,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[0.82rem] font-medium leading-snug text-[var(--mwd-white)]">
          {task.title}
        </span>
        <span className="inline-flex items-center gap-1" style={{ color: pr.color }}>
          <Flag size={10} />
          <span className="sf-display text-[0.56rem] tracking-[0.12em]">{pr.label}</span>
        </span>
      </div>

      {st && (
        <div className="mt-1.5 inline-flex items-center gap-1.5">
          <Dot color={st.color} />
          <span className="text-[0.6rem] uppercase tracking-[0.12em]" style={{ color: st.color }}>
            {st.title}
          </span>
        </div>
      )}

      {!compact && task.project && (
        <div className="mt-1.5 text-[0.66rem] text-[var(--mwd-silver)]/75">{task.project}</div>
      )}

      <div className="mt-2 flex items-center justify-between text-[0.68rem]">
        <span className="inline-flex items-center gap-1.5 text-[var(--mwd-silver)]">
          <Avatar name={task.assignedToName} size={18} />
          {task.assignedToName}
        </span>
        <span
          className="inline-flex items-center gap-1"
          style={{ color: task.overdue ? '#E0607A' : 'rgba(185,199,217,0.72)' }}
        >
          <CalendarDays size={11} />
          {task.dueDate || task.due}
          {task.overdue ? ' · overdue' : ''}
        </span>
      </div>
    </div>
  );
};

/* The real app moves tasks with these buttons (no drag-and-drop). We show the
   matching affordance so the mock stays honest — non-interactive here. */
const StatusAffordance = ({ colKey }) => {
  const map = {
    TODO: { label: 'Start →', color: 'var(--mwd-ice)' },
    IN_PROGRESS: { label: 'Complete ✓', color: '#35B283' },
    COMPLETED: { label: 'Reopen', color: 'var(--mwd-silver)' },
  };
  const a = map[colKey];
  return (
    <span
      aria-hidden="true"
      className="sf-display inline-flex items-center rounded-full px-2.5 py-1 text-[0.62rem] font-medium"
      style={{ border: `1px solid ${a.color}66`, color: a.color }}
    >
      {a.label}
    </span>
  );
};

/* Stage 4, 5, 6: kanban board + one card traveling + analytics band. */
const BoardView = ({ p }) => {
  const { board, traveler, metrics, completion, projects, people } = SAMPLE_DATA;
  const featured = projects.find((x) => x.featured);

  // Static tasks store `assignee` as a person id; TaskCard uses the DTO field
  // `assignedToName`, so resolve ids -> names before rendering.
  const resolveAssignee = (t) => ({
    ...t,
    assignedToName: people[t.assignee] ? people[t.assignee].name : 'Unassigned',
  });

  // Traveler position across the lane. C0/C1/C2 = column centers (%).
  const C = [COLUMNS[0].center, COLUMNS[1].center, COLUMNS[2].center];
  const legA = ramp(p, 0.66, 0.79); // TODO -> IN_PROGRESS
  const legB = ramp(p, 0.79, 0.92); // IN_PROGRESS -> COMPLETED
  const xPct = p < 0.79 ? lerp(C[0], C[1], easeInOut(legA)) : lerp(C[1], C[2], easeInOut(legB));

  // Logical column (mid-leg switch) so destination count updates as it crosses.
  let colKey = 'TODO';
  if (p >= 0.66 && p < 0.79) colKey = legA < 0.5 ? 'TODO' : 'IN_PROGRESS';
  else if (p >= 0.79 && p < 0.92) colKey = legB < 0.5 ? 'IN_PROGRESS' : 'COMPLETED';
  else if (p >= 0.92) colKey = 'COMPLETED';

  // Lift/shadow at mid-transit (0 at rest, 1 mid-flight).
  const lift = p < 0.66 || p >= 0.92 ? 0 : p < 0.79 ? Math.sin(legA * Math.PI) : Math.sin(legB * Math.PI);

  // Counts = base + traveler assigned to colKey.
  const base = { TODO: 0, IN_PROGRESS: 0, COMPLETED: 0 };
  board.forEach((t) => (base[t.status] += 1));
  const counts = { ...base, [colKey]: base[colKey] + 1 };

  const colsRv = COLUMNS.map((c, i) => window0(p, 0.52 + i * 0.02, 0.58 + i * 0.02, 1, 2));
  const ana = ramp(p, 0.82, 0.90);

  return (
    <div className="flex h-full flex-col">
      <div className="mb-1.5 flex items-baseline justify-between">
        <div>
          <div className="sf-eyebrow mb-1.5">03 · Kanban Board</div>
          <h3 className="sf-display text-[1.4rem] font-semibold text-[var(--mwd-white)]">
            {featured.name}
          </h3>
        </div>
        <span className="text-[0.72rem] text-[var(--mwd-silver)]/70">
          {counts.TODO + counts.IN_PROGRESS + counts.COMPLETED} tasks · status buttons, no drag
        </span>
      </div>

      {/* column headers */}
      <div className="grid grid-cols-3 gap-4">
        {COLUMNS.map((c, i) => (
          <div
            key={c.key}
            className="flex items-center justify-between rounded-lg px-3 py-1.5"
            style={{
              opacity: colsRv[i].op,
              border: `1px solid ${colKey === c.key && p >= 0.66 ? c.color + '77' : 'var(--mwd-hairline)'}`,
              background: colKey === c.key && p >= 0.66 ? `${c.color}14` : 'rgba(16,29,51,0.4)',
            }}
          >
            <span className="inline-flex items-center gap-1.5">
              <Dot color={c.color} />
              <span className="sf-display text-[0.9rem] font-semibold text-[var(--mwd-white)]">{c.title}</span>
            </span>
            <span
              className="sf-display rounded-full px-2 py-0.5 text-[0.7rem]"
              style={{ color: c.color, background: `${c.color}1a`, border: `1px solid ${c.color}33` }}
            >
              {counts[c.key]}
            </span>
          </div>
        ))}
      </div>

      {/* traveling lane */}
      <div className="relative mt-2 h-[6.4rem]">
        {/* per-column soft bands tying lane to columns */}
        <div className="grid h-full grid-cols-3 gap-4">
          {COLUMNS.map((c) => (
            <div
              key={c.key}
              className="rounded-lg"
              style={{
                border: `1px dashed ${colKey === c.key && p >= 0.6 ? c.color + '55' : 'var(--mwd-hairline)'}`,
                background: colKey === c.key && p >= 0.6 ? `${c.color}08` : 'transparent',
              }}
            />
          ))}
        </div>
        {/* rail */}
        <div
          aria-hidden="true"
          className="absolute left-[6%] right-[6%] top-1/2 h-px -translate-y-1/2"
          style={{ background: 'var(--mwd-hairline-strong)' }}
        />
        {/* dock nodes */}
        {COLUMNS.map((c) => (
          <span
            key={c.key}
            aria-hidden="true"
            className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: `${c.center}%`,
              background: colKey === c.key && p >= 0.66 ? c.color : 'var(--mwd-navy-deep)',
              border: `1px solid ${c.color}`,
            }}
          />
        ))}
        {/* the traveling card */}
        <div
          className="absolute top-1/2 w-[30%] -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${xPct}%`,
            transform: `translate(-50%, calc(-50% - ${lift * 8}px)) scale(${1 + lift * 0.02})`,
            opacity: colsRv[0].op,
          }}
        >
          <TaskCard task={traveler} statusKey={colKey} shadow={lift > 0.15} />
          <div className="mt-1.5 flex justify-center">
            <StatusAffordance colKey={colKey} />
          </div>
        </div>
      </div>

      {/* static stacks (traveler is NOT in these lists — it lives in the lane) */}
      <div className="mt-2 grid flex-1 grid-cols-3 gap-4">
        {COLUMNS.map((c, i) => (
          <div
            key={c.key}
            className="sf-kanban-col flex flex-col gap-2 overflow-hidden"
            style={{ opacity: colsRv[i].op }}
          >
            {board
              .filter((t) => t.status === c.key)
              .map((t, j) => (
                <TaskCard
                  key={t.id}
                  task={resolveAssignee(t)}
                  compact
                  style={{
                    opacity: ramp(p, 0.54 + i * 0.02, 0.6 + i * 0.02),
                    transform: `translateY(${(1 - ramp(p, 0.54 + i * 0.02, 0.6 + i * 0.02)) * 8}px)`,
                  }}
                />
              ))}
          </div>
        ))}
      </div>

      {/* Stage 6: analytics band slides up over the lower board. */}
      <div
        className="mt-2 rounded-xl p-3.5"
        style={{
          opacity: ana,
          transform: `translateY(${(1 - ana) * 24}px)`,
          background: 'var(--mwd-panel)',
          border: '1px solid var(--mwd-hairline-strong)',
          boxShadow: '0 -20px 50px -30px rgba(0,0,0,0.8)',
        }}
      >
        <div className="mb-2.5 flex items-center gap-2">
          <Activity size={14} style={{ color: 'var(--mwd-ice)' }} />
          <span className="sf-eyebrow">Project metrics · {featured.name}</span>
        </div>
        <div className="grid grid-cols-6 gap-3">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-lg px-3 py-2"
              style={{ border: '1px solid var(--mwd-hairline)', background: 'rgba(16,29,51,0.55)' }}
            >
              <div className="sf-display text-[1.5rem] font-semibold leading-none" style={{ color: m.color }}>
                {m.value}
              </div>
              <div className="mt-1.5 text-[0.62rem] uppercase tracking-[0.1em] text-[var(--mwd-silver)]">
                {m.label}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-3">
          <span className="text-[0.72rem] text-[var(--mwd-silver)]">Project Completion Progress</span>
          <div className="flex-1">
            <Meter value={completion * ana} height={10} />
          </div>
          <span className="sf-display text-[0.8rem] font-semibold text-[var(--mwd-white)]">{completion}%</span>
          <span className="text-[0.66rem] text-[var(--mwd-silver)]/70">4 of 8 tasks</span>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- shell */
const STAGES = [
  { at: 0.05, label: 'Teams' },
  { at: 0.22, label: 'Connections' },
  { at: 0.38, label: 'Projects' },
  { at: 0.52, label: 'Board' },
  { at: 0.66, label: 'In motion' },
  { at: 0.82, label: 'Analytics' },
];
const stageLabel = (p) => {
  let s = STAGES[0].label;
  for (const st of STAGES) if (p >= st.at) s = st.label;
  return s;
};

const TeamProjectShowcase = ({ progress = 0 }) => {
  const p = clamp01(Number(progress) || 0);

  const viewA = window0(p, 0.04, 0.1, 0.33, 0.38);
  const viewB = window0(p, 0.36, 0.4, 0.5, 0.54);
  const viewC = window0(p, 0.51, 0.56, 2, 3); // board persists to the end

  const views = [
    { key: 'teams', rv: viewA, el: <TeamsView p={p} /> },
    { key: 'projects', rv: viewB, el: <ProjectsView p={p} /> },
    { key: 'board', rv: viewC, el: <BoardView p={p} /> },
  ];

  return (
    <div
      className="sf-landing absolute inset-0 flex flex-col overflow-hidden"
      style={{
        color: 'var(--mwd-white)',
        background:
          'radial-gradient(120% 80% at 50% -10%, rgba(23,107,255,0.14), rgba(8,15,30,0) 55%), linear-gradient(160deg, var(--mwd-navy-deep), var(--mwd-navy) 70%)',
      }}
      role="img"
      aria-label="Sufinex teams and project management preview for Northwind Logistics"
    >
      {/* thin electric top edge */}
      <div className="sf-edge-travel h-[2px] w-full shrink-0" aria-hidden="true" />

      {/* header chrome */}
      <header
        className="flex shrink-0 items-center justify-between px-7 pt-4 pb-3"
        style={{ borderBottom: '1px solid var(--mwd-hairline)' }}
      >
        <div className="flex items-center gap-3">
          <span
            className="sf-display inline-flex h-8 w-8 items-center justify-center rounded-lg text-[0.9rem] font-bold"
            style={{ background: 'var(--mwd-electric)', color: 'white' }}
          >
            S
          </span>
          <div className="leading-tight">
            <div className="sf-display text-[0.98rem] font-semibold text-[var(--mwd-white)]">Sufinex</div>
            <div className="text-[0.68rem] text-[var(--mwd-silver)]">
              {SAMPLE_DATA.org} · Teams &amp; Projects
            </div>
          </div>
        </div>

        {/* stage ticks */}
        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-2 lg:flex">
            {STAGES.map((s) => {
              const on = p >= s.at;
              return (
                <span key={s.label} className="inline-flex items-center gap-1.5">
                  <span
                    className="block h-1.5 w-1.5 rounded-full"
                    style={{
                      background: on ? 'var(--mwd-ice)' : 'var(--mwd-hairline-strong)',
                      boxShadow: on ? '0 0 8px var(--mwd-ice)' : 'none',
                    }}
                  />
                  <span
                    className="sf-display text-[0.66rem] uppercase tracking-[0.14em]"
                    style={{ color: on ? 'var(--mwd-white)' : 'var(--mwd-silver)' , opacity: on ? 1 : 0.5 }}
                  >
                    {s.label}
                  </span>
                </span>
              );
            })}
          </div>
          <div className="w-24">
            <Meter value={p * 100} height={5} />
          </div>
          <span className="sf-display w-9 text-right text-[0.72rem] tabular-nums text-[var(--mwd-ice)]">
            {Math.round(p * 100)}%
          </span>
        </div>
      </header>

      {/* stage area — all views cross-fade here (pure f(p), scrubbable) */}
      <main className="relative flex-1 px-7 py-4">
        {views.map((v) => (
          <section
            key={v.key}
            className="absolute inset-0 px-7 py-4"
            style={{
              opacity: v.rv.op,
              transform: `translateY(${v.rv.ty}px)`,
              pointerEvents: 'none',
              visibility: v.rv.op <= 0.001 ? 'hidden' : 'visible',
            }}
          >
            {v.el}
          </section>
        ))}
      </main>

      {/* footer chrome */}
      <footer
        className="flex shrink-0 items-center justify-between px-7 py-2.5"
        style={{ borderTop: '1px solid var(--mwd-hairline)' }}
      >
        <span className="inline-flex items-center gap-2 text-[0.68rem] text-[var(--mwd-silver)]">
          <CircleDot size={11} style={{ color: 'var(--mwd-electric)' }} />
          Illustrative preview · sample data
        </span>
        <span className="sf-display text-[0.64rem] uppercase tracking-[0.2em] text-[var(--mwd-silver)]/60">
          {stageLabel(p)}
        </span>
      </footer>

      <p className="sf-sr-only">
        This is an illustrative preview using sample data. It shows teams with organization roles
        (TENANT_ADMIN and USER), projects with project roles (MANAGER and MEMBER), a Kanban board,
        and project metrics.
      </p>
    </div>
  );
};

export default TeamProjectShowcase;
