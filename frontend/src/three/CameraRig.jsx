import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { CAMERA_KEYS, cinema, resolveCameraKey } from '../components/landing/cinemaState';

const damp = (current, target, lambda, dt) => current + (target - current) * (1 - Math.exp(-lambda * dt));

const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Every keyframe was composed against a wide viewport. Rather than let the
 * tower slide out of frame on a tall or narrow window, the vertical field is
 * solved from a constant *horizontal* extent — so the shot keeps the same
 * left/right content and simply shows more sky and plaza.
 */
const REF_ASPECT = 1.72;
const FOV_STRETCH_LIMIT = 1.75;

const responsiveFov = (designedFov, aspect) => {
  if (aspect >= REF_ASPECT) return designedFov;
  const halfDesign = Math.tan((designedFov * Math.PI) / 360);
  const horizontal = halfDesign * REF_ASPECT;
  const solved = (360 / Math.PI) * Math.atan(horizontal / Math.max(0.55, aspect));
  return Math.min(solved, designedFov * FOV_STRETCH_LIMIT);
};

/**
 * Drives the single PerspectiveCamera from the scrubbed cinematic state.
 *
 * Both endpoint keyframes are re-resolved every frame because floor-space keys
 * depend on the building's live rotation; the blend is then critically damped,
 * which is what keeps travel shots free of jumps when the two curves have
 * different shapes.
 */
const CameraRig = () => {
  const camera = useThree((state) => state.camera);
  const point = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3());
  const seeded = useRef(false);

  const parallax = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const fromKey = CAMERA_KEYS[cinema.camFrom] ?? CAMERA_KEYS.hero;
    const toKey = CAMERA_KEYS[cinema.camTo] ?? CAMERA_KEYS.hero;
    const a = resolveCameraKey(fromKey, cinema.rotY);
    const b = resolveCameraKey(toKey, cinema.rotY);
    const t = cinema.camT;

    // Pointer head-move is disabled as soon as a screen is being scrutinised,
    // otherwise the projected quad and the DOM overlay would drift apart.
    const sway = cinema.uiZoom > 0.01 || cinema.reducedMotion ? 0 : 1;
    parallax.set(cinema.pointer.x * 0.55 * sway, cinema.pointer.y * 0.3 * sway, 0);

    const px = lerp(a.px, b.px, t) + parallax.x;
    const py = lerp(a.py, b.py, t) + parallax.y;
    const pz = lerp(a.pz, b.pz, t);
    const tx = lerp(a.tx, b.tx, t);
    const ty = lerp(a.ty, b.ty, t);
    const tz = lerp(a.tz, b.tz, t);
    const fov = lerp(a.fov, b.fov, t);

    if (cinema.reducedMotion || !seeded.current) {
      point.current.set(px, py, pz);
      look.current.set(tx, ty, tz);
      seeded.current = true;
    } else {
      const lambda = cinema.uiZoom > 0.4 ? 22 : 9;
      point.current.x = damp(point.current.x, px, lambda, dt);
      point.current.y = damp(point.current.y, py, lambda, dt);
      point.current.z = damp(point.current.z, pz, lambda, dt);
      look.current.x = damp(look.current.x, tx, lambda, dt);
      look.current.y = damp(look.current.y, ty, lambda, dt);
      look.current.z = damp(look.current.z, tz, lambda, dt);
    }

    camera.position.copy(point.current);
    camera.lookAt(look.current);

    /* Recomputed against the live aspect every frame, so a window resize
       re-frames immediately instead of waiting for the next scroll delta. */
    const wanted = responsiveFov(fov, camera.aspect);
    if (Math.abs(camera.fov - wanted) > 0.01) {
      camera.fov = cinema.reducedMotion ? wanted : damp(camera.fov, wanted, 12, dt);
      camera.updateProjectionMatrix();
    }
  });

  return null;
};

export default CameraRig;
