import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { cinema } from '../components/landing/cinemaState';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep = (v) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Projects a bound device screen into CSS pixel space and grows the DOM
 * interface out of it.
 *
 * Runs inside the Canvas, mounted after the camera rig, so the rect is always
 * computed from the frame's final camera matrix — the overlay and the geometry
 * it is standing in for can therefore never drift a frame apart.
 */
const ScreenProjection = ({ overlayRef, flat = false }) => {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);

  const corners = useMemo(
    () => [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()],
    [],
  );
  const wasLive = useRef(false);
  const parked = useRef(true);

  useFrame(() => {
    const el = overlayRef?.current;
    if (!el) return;

    const zoom = cinema.uiZoom;

    if (zoom <= 0.0005) {
      if (parked.current) return;
      el.style.opacity = '0';
      el.style.filter = 'blur(18px)';
      el.style.transform = 'translate3d(0, 0, 0) scale(0.001)';
      el.classList.remove('is-live');
      wasLive.current = false;
      parked.current = true;
      return;
    }
    parked.current = false;

    const bound = cinema.screens[cinema.uiKey];
    const vw = size.width;
    const vh = size.height;

    let sx = vw * 0.5;
    let sy = vh * 0.5;
    let sw = vw * 0.32;
    let sh = vh * 0.32;
    let usable = false;

    if (!flat && bound?.object3d) {
      bound.object3d.updateWorldMatrix(true, false);
      const { halfWidth, halfHeight } = bound;
      const m = bound.object3d.matrixWorld;
      corners[0].set(-halfWidth, -halfHeight, 0).applyMatrix4(m);
      corners[1].set(halfWidth, -halfHeight, 0).applyMatrix4(m);
      corners[2].set(halfWidth, halfHeight, 0).applyMatrix4(m);
      corners[3].set(-halfWidth, halfHeight, 0).applyMatrix4(m);

      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      let inFront = true;
      for (const c of corners) {
        // The corner array is rewritten from the world matrix every frame, so
        // projecting in place is safe and keeps the loop allocation-free.
        c.project(camera);
        if (c.z < -1 || c.z > 1) {
          inFront = false;
          break;
        }
        const px = (c.x * 0.5 + 0.5) * vw;
        const py = (-c.y * 0.5 + 0.5) * vh;
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
      if (inFront && maxX - minX > 1 && maxY - minY > 1) {
        sx = (minX + maxX) * 0.5;
        sy = (minY + maxY) * 0.5;
        sw = maxX - minX;
        sh = maxY - minY;
        usable = true;
      }
    }

    /* The device rectangle dissolves into the viewport rectangle. `cover`
       scaling keeps the quad filled while the two aspects differ. */
    const p = smoothstep(zoom);
    const kSource = Math.max(sw / vw, sh / vh);
    const k = usable ? lerp(kSource, 1, p) : 1;
    const cx = usable ? lerp(sx, vw * 0.5, p) : vw * 0.5;
    const cy = usable ? lerp(sy, vh * 0.5, p) : vh * 0.5;

    el.style.transform = `translate3d(${cx - (vw * k) / 2}px, ${cy - (vh * k) / 2}px, 0) scale(${k})`;
    el.style.opacity = String(clamp01((zoom - 0.08) / 0.34));
    el.style.filter = `blur(${(1 - clamp01((zoom - 0.1) / 0.55)) * 16}px)`;

    const live = zoom > 0.9;
    if (live !== wasLive.current) {
      el.classList.toggle('is-live', live);
      wasLive.current = live;
    }
  });

  useEffect(
    () => () => {
      const el = overlayRef?.current;
      if (el) {
        el.style.opacity = '0';
        el.classList.remove('is-live');
      }
    },
    [overlayRef],
  );

  return null;
};

export default ScreenProjection;
