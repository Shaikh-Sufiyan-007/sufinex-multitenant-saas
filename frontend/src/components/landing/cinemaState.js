/**
 * Shared mutable cinematic state.
 *
 * The GSAP master timeline (DOM side) writes here; the R3F frame loop and the
 * screen-projection driver read here. Nothing in this module is React state,
 * so scrubbing never triggers a re-render.
 */

export const PALETTE = {
  navy: '#080F1E',
  navyDeep: '#101D33',
  panel: '#0C1728',
  electric: '#176BFF',
  ice: '#43B9FF',
  silver: '#B9C7D9',
  white: '#F4F7FC',
};

/* ---- building metrics: 1 unit = 1 metre ------------------------------- */
export const FLOOR_H = 3.4;
export const FLOORS = 7;
export const HALF_X = 8; // facade at x = ±8
export const HALF_Z = 5.5; // facade at z = ±5.5
export const floorY = (n) => (n - 1) * FLOOR_H + FLOOR_H * 0.5;

/** Walkable floor level of a storey — interiors author their Y from here. */
export const floorBase = (n) => (n - 1) * FLOOR_H + 0.7;

export const SCENE_FLOORS = { tenant: 6, meeting: 4, employee: 2 };

/** Which showcase UI grows out of which bound screen. */
export const UI_SCREENS = {
  tenant: 'tenantLaptop',
  meeting: 'meetingTv',
  employee: 'employeeLaptop',
};

/**
 * Each interior is authored in a canonical frame — outward facade at local z=0,
 * room depth extending toward -z — then mounted on a building face. Because the
 * building's clockwise rotation brings each mount face back to world +z, every
 * camera keyframe can be written as if it were standing outside the front door.
 */
export const FACE_MOUNT = {
  front: { position: [0, 0, HALF_Z], rotationY: 0 },
  right: { position: [HALF_X, 0, 0], rotationY: Math.PI / 2 },
  back: { position: [0, 0, -HALF_Z], rotationY: Math.PI },
};

/** Clockwise (viewed from above) = negative rotation.y. */
export const ROT = {
  hero: -0.06,
  tenant: -0.16,
  meeting: -Math.PI / 2,
  employee: -Math.PI,
  finale: -Math.PI - 0.42,
};

/**
 * Camera keyframes.
 *
 * `space: 'world'` keys are plain world coordinates — the exterior establishing
 * and travel shots. `space: 'floor'` keys are written in the interior's
 * canonical frame (x lateral, y height above that storey's floor, z measured
 * out from the facade), and are transformed by the building's live rotation.
 * The camera therefore tracks each floor as its face rotates into view, which
 * is what lets the entry feel like physically walking in rather than a cut.
 *
 * Screen look-at targets sit on the display surface itself, so the DOM
 * interface can grow out of a rectangle the camera meets square-on.
 */
export const CAMERA_KEYS = {
  hero: { space: 'world', px: 3.6, py: 15.4, pz: 41, tx: 8.2, ty: 12.6, tz: 0, fov: 38 },
  heroPush: { space: 'world', px: 2.4, py: 15.0, pz: 34.5, tx: 7.0, ty: 13.2, tz: 0, fov: 36 },

  approachTenant: { space: 'floor', floor: 'tenant', px: 0.6, py: 1.95, pz: 12.5, tx: 0, ty: 1.4, tz: -1, fov: 33 },
  tenantRoom: { space: 'floor', floor: 'tenant', px: 0.55, py: 1.5, pz: 1.6, tx: -0.1, ty: 1.15, tz: -2.2, fov: 35 },
  tenantOrbit: { space: 'floor', floor: 'tenant', px: 1.9, py: 1.36, pz: -0.4, tx: 0.2, ty: 1, tz: -1.9, fov: 32 },
  tenantLaptop: { space: 'floor', floor: 'tenant', px: 0.92, py: 1.16, pz: -2.86, tx: 0, ty: 0.963, tz: -1.39, fov: 25 },
  leaveTenant: { space: 'floor', floor: 'tenant', px: 1.25, py: 2.25, pz: 9.5, tx: 0, ty: 1.3, tz: -1.5, fov: 34 },

  exitTenant: { space: 'world', px: 5, py: 16.2, pz: 21, tx: 2, ty: 13.5, tz: 0, fov: 36 },
  approachMeeting: { space: 'floor', floor: 'meeting', px: 0.5, py: 2.05, pz: 11, tx: 0.4, ty: 1.5, tz: 1, fov: 34 },
  meetingRoom: { space: 'floor', floor: 'meeting', px: 1.6, py: 1.62, pz: 0.9, tx: 0.2, ty: 1.3, tz: -3.6, fov: 36 },
  meetingOrbit: { space: 'floor', floor: 'meeting', px: 3.5, py: 1.8, pz: -0.6, tx: 0.5, ty: 1.5, tz: -4.4, fov: 33 },
  meetingScreen: { space: 'floor', floor: 'meeting', px: 0.4, py: 1.85, pz: -1.3, tx: 0.4, ty: 1.78, tz: -6.3, fov: 30 },
  leaveMeeting: { space: 'floor', floor: 'meeting', px: 1.4, py: 2.4, pz: 9.5, tx: 0.3, ty: 1.5, tz: -3, fov: 34 },

  exitMeeting: { space: 'world', px: 6, py: 12, pz: 22, tx: 2, ty: 9, tz: 0, fov: 36 },
  approachEmployee: { space: 'floor', floor: 'employee', px: 0.4, py: 2.45, pz: 11, tx: 0, ty: 1.6, tz: 0.5, fov: 34 },
  employeeRoom: { space: 'floor', floor: 'employee', px: -0.5, py: 1.52, pz: 1.5, tx: 0, ty: 1.05, tz: -1.9, fov: 35 },
  employeeOrbit: { space: 'floor', floor: 'employee', px: -2.35, py: 1.44, pz: -0.7, tx: -0.15, ty: 1.02, tz: -2, fov: 33 },
  employeeLaptop: { space: 'floor', floor: 'employee', px: 0.85, py: 1.12, pz: -2.5, tx: 0, ty: 0.935, tz: -1.054, fov: 25 },
  leaveEmployee: { space: 'floor', floor: 'employee', px: 1.2, py: 2.4, pz: 9.5, tx: 0, ty: 1.4, tz: -1.5, fov: 34 },

  finalePull: { space: 'world', px: 7.5, py: 9.5, pz: 38, tx: 2.5, ty: 20.5, tz: 0, fov: 42 },
};

/** Which building face each scene's interior is mounted on. */
export const FACE_FOR_SCENE = { tenant: 'front', meeting: 'right', employee: 'back' };

/**
 * Resolve one keyframe into world coordinates for the given building rotation.
 * Returns fresh plain objects; the rig damps toward them, nothing mutates here.
 */
export function resolveCameraKey(key, rotY) {
  if (key.space !== 'floor') {
    return {
      px: key.px,
      py: key.py,
      pz: key.pz,
      tx: key.tx,
      ty: key.ty,
      tz: key.tz,
      fov: key.fov,
    };
  }

  const face = FACE_FOR_SCENE[key.floor];
  const mount = FACE_MOUNT[face];
  const faceRotY = mount.rotationY;
  const baseY = floorBase(SCENE_FLOORS[key.floor]);
  const cy = Math.cos(faceRotY);
  const sy = Math.sin(faceRotY);
  const cr = Math.cos(rotY);
  const sr = Math.sin(rotY);

  const toWorld = (x, y, z) => {
    const bx = x * cy + z * sy + mount.position[0];
    const bz = -x * sy + z * cy + mount.position[2];
    return {
      x: bx * cr + bz * sr,
      y: baseY + y,
      z: -bx * sr + bz * cr,
    };
  };

  const p = toWorld(key.px, key.py, key.pz);
  const t = toWorld(key.tx, key.ty, key.tz);
  return { px: p.x, py: p.y, pz: p.z, tx: t.x, ty: t.y, tz: t.z, fov: key.fov };
}

/** Scroll weight per segment, in viewport-heights. Drives label positions. */
export const SEGMENTS = [
  ['hero', 0.7],
  ['enterTenantFloor', 1.0],
  ['tenantWorkspace', 0.55],
  ['tenantLaptopZoom', 1.15],
  ['exitTenantFloor', 0.65],
  ['enterMeetingFloor', 1.0],
  ['meetingRoom', 0.55],
  ['presentationZoom', 1.45],
  ['exitMeetingFloor', 0.65],
  ['enterEmployeeFloor', 0.9],
  ['employeeWorkspace', 0.5],
  ['employeeLaptopZoom', 1.1],
  ['finalBuildingExit', 0.9],
];

/** Shorter sequences on small screens: the story stays, the travel shrinks. */
export const SEGMENT_TIER_SCALE = { mobile: 0.68, tablet: 0.85, desktop: 1 };

/** Total scroll length of the tour, expressed directly in vh units. */
export const cinemaScrollVh = (tier) =>
  SEGMENTS.reduce((sum, [, w]) => sum + w, 0) * (SEGMENT_TIER_SCALE[tier] ?? 1) * 100;

/** Start time and duration of every segment label, in GSAP timeline units. */
export const segmentSpans = (tier) => {
  const scale = SEGMENT_TIER_SCALE[tier] ?? 1;
  const spans = {};
  let at = 0;
  SEGMENTS.forEach(([name, w]) => {
    spans[name] = { start: at, dur: w * scale };
    at += w * scale;
  });
  spans.total = at;
  return spans;
};

export const createCinemaState = () => ({
  reducedMotion: false,
  tier: 'desktop',
  active: true,
  /**
   * Camera state is a parametric blend between two named keyframes rather than
   * a baked position, because floor-space keys must be re-resolved against the
   * building's live rotation every frame.
   */
  camFrom: 'hero',
  camTo: 'hero',
  camT: 1,
  /** True while a DOM showcase owns the viewport (suppresses rig damping). */
  uiKey: 'none',
  /** 0 = still a screen in the room, 1 = full-viewport product interface. */
  uiZoom: 0,
  /** Choreography position of the active showcase UI, 0..1. */
  uiProgress: 0,
  rotY: ROT.hero,
  /** 0 = sealed glass envelope, 1 = fully open cutaway on the focused floor. */
  cut: 0,
  /** Which interior is currently lit/visible: none | tenant | meeting | employee */
  focus: 'none',
  glow: 0,
  heroFade: 1,
  /** Canvas layer opacity during the feature showcase. */
  stageFade: 1,
  particles: 1,
  pointer: { x: 0, y: 0 },
  /** Screen anchors registered by interiors; read by the projection driver. */
  screens: {},
});

export const cinema = createCinemaState();

/** Register a mesh as a scrutable surface the DOM overlay can latch onto. */
export function bindScreen(key, object3d, halfWidth, halfHeight) {
  cinema.screens[key] = { object3d, halfWidth, halfHeight };
  return () => {
    delete cinema.screens[key];
  };
}
