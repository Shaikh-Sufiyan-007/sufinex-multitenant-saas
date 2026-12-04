/**
 * Central configuration for all 3D landing scenes:
 * scroll ranges, named camera shots, copy, character definitions,
 * and verified terminal presentation lines for the Tenant's laptop.
 */

export const TOTAL_SCROLL_VH = {
  desktop: 1200,
  tablet: 1000,
  mobile: 850,
};

// Single config flag for the Tenant's stylistic mouth accessory: 'cigarette' | 'toothpick' | 'pen'
export const TENANT_ACCESSORY = 'cigarette';

export const ASSET_MANIFEST = {
  critical: {
    introHost: '/models/intro-host.glb',
    buildingShell: '/models/building-shell.glb',
  },
  lazy: {
    officeInterior: '/models/office-interior.glb',
    charactersTeam: '/models/characters-team.glb',
  },
};

export const LANDING_COPY = {
  brand: 'SUFINEX',
  eyebrow: 'Multi-Tenant SaaS Platform',
  headline: 'One Platform. Every Tenant. Infinite Possibilities.',
  description:
    'Manage your entire organization through one powerful, scalable, and intelligent multi-tenant platform. Bring teams, workflows, and operations together in one unified workspace.',
  trustPoints: [
    'Tenant isolation',
    'Role-based access',
    'Teams & Kanban workflows',
    'Real-time analytics',
  ],
};

export const LOADER_STAGES = [
  { max: 28, label: 'Loading world' },
  { max: 62, label: 'Building the office' },
  { max: 88, label: 'Preparing characters' },
  { max: 100, label: 'Almost ready' },
];

export const SCENES = [
  { id: 'hero', label: 'Building', start: 0.0, end: 0.14, title: 'Corporate Tower' },
  { id: 'lights', label: 'Floors', start: 0.14, end: 0.32, title: 'Active Office Floors' },
  { id: 'office', label: 'Enter', start: 0.32, end: 0.46, title: 'Executive Suite' },
  { id: 'team', label: 'Workspace', start: 0.46, end: 0.6, title: 'Organization Team' },
  { id: 'laptop', label: 'Platform', start: 0.6, end: 0.9, title: 'SUFINEX Terminal' },
  { id: 'handoff', label: 'Launch', start: 0.9, end: 1.0, title: 'Enter Application' },
];

/**
 * Top floor interior Y coordinate in world space (desktop 7 floors * 2.7 + 0.6 = 16.8).
 */
export const TOP_FLOOR_Y = 16.8;

/**
 * Named camera shots for Scene 02..09.
 * Instead of zooming individually into each employee, Scene 08 focuses smoothly
 * on the Tenant's desk and laptop while keeping the office and coworkers visible.
 */
export const CAMERA_SHOTS = {
  intro: {
    pos: [0, 1.55, 4.35],
    target: [0, 1.45, 0],
    fov: 38,
    sway: 0.012,
  },
  heroDesktop: {
    pos: [8.5, 11.4, 30.5],
    target: [-3.2, 10.6, 0],
    fov: 40,
    sway: 0.028,
  },
  heroMobile: {
    pos: [0, 11.8, 35.5],
    target: [0, 9.2, 0],
    fov: 46,
    sway: 0.02,
  },
  centerBuilding: {
    pos: [0, 11.2, 26.2],
    target: [0, 10.5, 0],
    fov: 39,
    sway: 0.022,
  },
  lightsReveal: {
    pos: [0.6, 11.8, 20.6],
    target: [0, 10.8, 0],
    fov: 39,
    sway: 0.018,
  },
  facadeCrane: {
    pos: [0, 17.9, 12.2],
    target: [0, 17.9, 1.0],
    fov: 44,
    sway: 0.014,
  },
  officeWide: {
    pos: [0, 18.65, 6.2],
    target: [0, 18.1, -0.8],
    fov: 42,
    sway: 0.018,
  },
  teamOverview: {
    pos: [-0.42, 18.55, 4.85],
    target: [0, 18.15, -0.6],
    fov: 38,
    sway: 0.016,
  },
  tenantDeskApproach: {
    pos: [0.34, 18.42, 2.25],
    target: [0.0, 18.28, 0.05],
    fov: 34,
    sway: 0.01,
  },
  tenantLaptopFocus: {
    pos: [0.22, 18.39, 1.18],
    target: [0.0, 18.33, 0.04],
    fov: 30,
    sway: 0.004,
  },
  tenantLaptopEnter: {
    pos: [0.15, 18.37, 0.82],
    target: [0.0, 18.33, 0.04],
    fov: 26,
    sway: 0.0,
  },
};

/**
 * Symmetrical seating left-to-right along the conference table:
 * Developer (-3.8) | PM (-1.9) | Tenant (0) | Admin (+1.9) | Analyst (+3.8)
 */
export const CHARACTERS = [
  {
    id: 'developer',
    role: 'Developer',
    name: 'Noah Chen',
    seatIndex: 0,
    seatX: -3.8,
  },
  {
    id: 'project-manager',
    role: 'Project Manager',
    name: 'Maya Patel',
    seatIndex: 1,
    seatX: -1.9,
  },
  {
    id: 'tenant',
    role: 'Tenant Administrator',
    name: 'Alex Morgan',
    seatIndex: 2,
    seatX: 0,
  },
  {
    id: 'administrator',
    role: 'Team Administrator',
    name: 'Riley Brooks',
    seatIndex: 3,
    seatX: 1.9,
  },
  {
    id: 'analyst',
    role: 'Analyst',
    name: 'Jordan Lee',
    seatIndex: 4,
    seatX: 3.8,
  },
];

/**
 * Verified SUFINEX platform capabilities presented inside the Tenant's laptop terminal.
 * Every item corresponds directly to implemented backend & frontend functionality.
 */
export const TERMINAL_COMMANDS = [
  {
    cmd: 'sufinex status --tenant-isolation',
    title: 'Workspace & Tenant Management',
    points: [
      'Dedicated organization workspace with strict tenant-level isolation',
      'Tenant profile & immutable slug identification',
    ],
  },
  {
    cmd: 'sufinex teams --overview',
    title: 'Team Management',
    points: [
      'Organize teams and manage tenant-scoped memberships',
      'Assign team responsibilities across active projects',
    ],
  },
  {
    cmd: 'sufinex projects --roles',
    title: 'Project Management',
    points: [
      'Create, prioritize, and archive organization projects',
      'Assign Project Manager and Member responsibilities',
    ],
  },
  {
    cmd: 'sufinex tasks --board kanban',
    title: 'Task Management & My Tasks',
    points: [
      'Move tasks across To Do -> In Progress -> Completed',
      'Track personal assignments and due dates in My Tasks',
    ],
  },
  {
    cmd: 'sufinex analytics --permissions',
    title: 'Dashboard Analytics & Role-Based Access',
    points: [
      'Live user counts, project completion, and overdue tracking',
      'TENANT_ADMIN and USER permission enforcement',
    ],
  },
];

export const sceneAt = (progress) =>
  SCENES.find((scene) => progress >= scene.start && progress <= scene.end) ||
  SCENES[SCENES.length - 1];
