import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { cinema } from '../components/landing/cinemaState';

const OUTFITS = {
  // Blazer / shirt / trouser / accent, tuned to the Midnight Corporate palette.
  matureAdmin: { jacket: '#1C2740', shirt: '#E6ECF5', trouser: '#141C2C', accent: '#43B9FF' },
  manager: { jacket: '#22304C', shirt: '#F1F5FB', trouser: '#161F30', accent: '#176BFF' },
  analyst: { jacket: null, shirt: '#2E3F5C', trouser: '#1A2436', accent: '#B9C7D9' },
  designer: { jacket: null, shirt: '#4E5B70', trouser: '#222C3D', accent: '#43B9FF' },
  engineer: { jacket: '#16213A', shirt: '#C8D4E4', trouser: '#121A28', accent: '#43B9FF' },
  junior: { jacket: null, shirt: '#3B4E6E', trouser: '#1B2434', accent: '#B9C7D9' },
};

const CAPSULE = (radius, length, seg = 4, ring = 12) =>
  new THREE.CapsuleGeometry(radius, length, seg, ring);

const rand01 = (seed) => {
  let r = seed % 2147483647;
  if (r <= 0) r += 2147483646;
  return () => {
    r = (r * 16807) % 2147483647;
    return (r - 1) / 2147483646;
  };
};

const damp = (current, target, lambda, dt) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

/**
 * Procedurally rigged professional. No skeletal clips exist in this project's
 * assets, so every movement is driven in-frame: breathing, weight sway, eye
 * saccades, blink, typing micro-motion and periodic posture shifts.
 */
const Professional = ({
  seed = 1,
  skin = '#D2A57F',
  hair = '#3A3A3E',
  hairTemples = null,
  outfit = 'analyst',
  pose = 'sit',
  typing = false,
  gesturing = false,
  height = 1,
  build = 1,
  glasses = false,
  ...rest
}) => {
  const root = useRef();
  const hips = useRef();
  const spine = useRef();
  const chest = useRef();
  const neck = useRef();
  const head = useRef();
  const eyeL = useRef();
  const eyeR = useRef();
  const shoulderL = useRef();
  const shoulderR = useRef();
  const elbowL = useRef();
  const elbowR = useRef();
  const handL = useRef();
  const handR = useRef();
  const kneeL = useRef();
  const kneeR = useRef();

  const cfg = useMemo(() => {
    const rnd = rand01(seed * 7919 + 13);
    return {
      phase: rnd() * Math.PI * 2,
      tempo: 0.86 + rnd() * 0.3,
      blinkEvery: 2.6 + rnd() * 3.4,
      blinkAt: rnd() * 3,
      saccadeEvery: 1.4 + rnd() * 2.6,
      saccadeAt: rnd() * 2,
      shiftEvery: 7 + rnd() * 7,
      shiftAt: rnd() * 6,
      yawAmp: 0.1 + rnd() * 0.16,
      nodAmp: 0.05 + rnd() * 0.05,
      typeRate: 8.5 + rnd() * 3.5,
      target: { yaw: 0, pitch: 0 },
      shiftAmount: 0,
      shiftTimer: 0,
    };
  }, [seed]);

  const mats = useMemo(() => {
    const c = OUTFITS[outfit] || OUTFITS.analyst;
    const m = (color, roughness, metalness = 0) =>
      new THREE.MeshStandardMaterial({ color, roughness, metalness });
    return {
      skin: m(skin, 0.66),
      hair: m(hair, 0.78),
      temples: m(hairTemples || hair, 0.8),
      jacket: c.jacket ? m(c.jacket, 0.72, 0.05) : null,
      shirt: m(c.shirt, 0.68, 0.02),
      trouser: m(c.trouser, 0.8),
      accent: m(c.accent, 0.5, 0.2),
      shoe: m('#12161D', 0.5, 0.18),
      eye: m('#141A22', 0.25),
      sclera: m('#E9EEF5', 0.4),
      lens: new THREE.MeshStandardMaterial({
        color: '#0A0F18',
        roughness: 0.2,
        metalness: 0.6,
        transparent: true,
        opacity: 0.55,
      }),
    };
  }, [skin, hair, hairTemples, outfit]);

  const torsoMat = mats.jacket || mats.shirt;
  const sleeveMat = mats.jacket || mats.shirt;

  const seated = pose === 'sit';

  useFrame((state, delta) => {
    if (!root.current || !cinema.active) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime * cfg.tempo + cfg.phase;

    // --- breathing + weight sway -------------------------------------
    const breath = Math.sin(t * 1.15) * 0.5 + 0.5;
    if (chest.current) {
      chest.current.scale.set(1 + breath * 0.012, 1 + breath * 0.02, 1 + breath * 0.016);
      chest.current.rotation.x = damp(
        chest.current.rotation.x,
        0.02 + breath * 0.012 + cfg.shiftAmount * 0.05,
        6,
        dt,
      );
    }
    if (hips.current) {
      hips.current.position.y = damp(
        hips.current.position.y,
        hips.current.userData.baseY + Math.sin(t * 0.42) * 0.006 - cfg.shiftAmount * 0.012,
        5,
        dt,
      );
      hips.current.rotation.z = Math.sin(t * 0.31) * 0.014 + cfg.shiftAmount * 0.02;
    }
    if (spine.current) {
      spine.current.rotation.y = Math.sin(t * 0.27) * 0.03;
      spine.current.rotation.x = damp(spine.current.rotation.x, cfg.shiftAmount * 0.06, 4, dt);
    }

    // --- periodic posture shift --------------------------------------
    cfg.shiftTimer += dt;
    if (cfg.shiftTimer > cfg.shiftEvery) {
      cfg.shiftTimer = 0;
      cfg.shiftAt = 0;
    }
    cfg.shiftAt += dt;
    const shiftEnvelope =
      cfg.shiftAt < 1.6 ? Math.sin((cfg.shiftAt / 1.6) * Math.PI) : 0;
    cfg.shiftAmount = shiftEnvelope;

    // --- gaze: slow drift + occasional saccade ------------------------
    cfg.saccadeAt += dt;
    if (cfg.saccadeAt > cfg.saccadeEvery) {
      cfg.saccadeAt = 0;
      cfg.target.yaw = (Math.random() - 0.5) * 2 * cfg.yawAmp;
      cfg.target.pitch = (Math.random() - 0.45) * 2 * cfg.nodAmp;
    }
    if (head.current) {
      head.current.rotation.y = damp(
        head.current.rotation.y,
        cfg.target.yaw + Math.sin(t * 0.5) * 0.02,
        7,
        dt,
      );
      head.current.rotation.x = damp(
        head.current.rotation.x,
        cfg.target.pitch + 0.12 + breath * 0.01,
        7,
        dt,
      );
    }
    if (neck.current) {
      neck.current.rotation.y = cfg.target.yaw * 0.45;
    }

    // --- blink --------------------------------------------------------
    cfg.blinkAt += dt;
    let lid = 1;
    if (cfg.blinkAt > cfg.blinkEvery) {
      cfg.blinkAt = 0;
    }
    const since = cfg.blinkAt;
    const closeIn = 0.075;
    if (since < closeIn) lid = 1 - since / closeIn;
    else if (since < closeIn * 2) lid = (since - closeIn) / closeIn;
    [eyeL, eyeR].forEach((eye) => {
      if (eye.current) eye.current.scale.y = Math.max(0.08, lid);
    });

    // --- arms: typing, gestures, idle -------------------------------
    if (typing) {
      const beat = t * cfg.typeRate;
      const a = Math.sin(beat) * 0.5 + 0.5;
      const b = Math.sin(beat * 0.94 + 1.7) * 0.5 + 0.5;
      if (handL.current) handL.current.position.z = 0.02 + a * 0.022;
      if (handR.current) handR.current.position.z = 0.02 + b * 0.022;
      if (elbowL.current) elbowL.current.rotation.x = -1.32 + a * 0.05;
      if (elbowR.current) elbowR.current.rotation.x = -1.32 + b * 0.05;
      if (shoulderL.current) shoulderL.current.rotation.z = 0.16 + a * 0.015;
      if (shoulderR.current) shoulderR.current.rotation.z = -0.16 - b * 0.015;
    } else if (gesturing) {
      // Slow, deliberate presentation beats rather than constant flailing.
      const cycle = (t * 0.28) % 1;
      const raise = Math.sin(Math.min(1, cycle * 2.2) * Math.PI) * (cycle < 0.46 ? 1 : 0);
      if (shoulderR.current) {
        shoulderR.current.rotation.x = damp(shoulderR.current.rotation.x, -0.2 - raise * 1.05, 3.2, dt);
        shoulderR.current.rotation.z = damp(shoulderR.current.rotation.z, -0.3 - raise * 0.45, 3.2, dt);
      }
      if (elbowR.current) {
        elbowR.current.rotation.x = damp(elbowR.current.rotation.x, -0.35 - raise * 0.5, 3.2, dt);
      }
      if (handR.current) handR.current.position.z = 0.02 + raise * 0.03;
      if (shoulderL.current) shoulderL.current.rotation.x = damp(shoulderL.current.rotation.x, 0.05, 2.5, dt);
      if (head.current) head.current.rotation.y += raise * 0.16;
    } else {
      if (shoulderL.current) {
        shoulderL.current.rotation.x = damp(shoulderL.current.rotation.x, 0.04 + Math.sin(t * 0.6) * 0.02, 3, dt);
        shoulderL.current.rotation.z = damp(shoulderL.current.rotation.z, 0.14, 3, dt);
      }
      if (shoulderR.current) {
        shoulderR.current.rotation.x = damp(shoulderR.current.rotation.x, 0.04 + Math.sin(t * 0.6 + 1) * 0.02, 3, dt);
        shoulderR.current.rotation.z = damp(shoulderR.current.rotation.z, -0.14, 3, dt);
      }
      if (elbowL.current) elbowL.current.rotation.x = damp(elbowL.current.rotation.x, seated ? -1.25 : -0.25, 3, dt);
      if (elbowR.current) elbowR.current.rotation.x = damp(elbowR.current.rotation.x, seated ? -1.25 : -0.25, 3, dt);
    }
  });

  const arm = (side, ref, elbowRef, handRef, mat, sleeveMatLocal) => {
    const s = side === 'left' ? 1 : -1;
    return (
      <group ref={ref} position={[s * 0.235 * build, 0.14, 0]} rotation={[0, 0, s * 0.14]}>
        <mesh material={sleeveMatLocal} position={[0, -0.15, 0]} castShadow>
          <primitive object={CAPSULE(0.055 * build, 0.2, 3, 10)} attach="geometry" />
        </mesh>
        <group ref={elbowRef} position={[0, -0.29, 0]} rotation={[-1.25, 0, 0]}>
          <mesh material={sleeveMatLocal} position={[0, -0.12, 0]}>
            <primitive object={CAPSULE(0.047 * build, 0.18, 3, 10)} attach="geometry" />
          </mesh>
          <group ref={handRef} position={[0, -0.26, 0]}>
            <mesh material={mat.skin} rotation={[Math.PI / 2, 0, 0]}>
              <boxGeometry args={[0.075 * build, 0.028, 0.1]} />
            </mesh>
            <mesh material={mat.skin} position={[0, -0.01, 0.055]} rotation={[0.35, 0, 0]}>
              <boxGeometry args={[0.06 * build, 0.02, 0.05]} />
            </mesh>
          </group>
        </group>
      </group>
    );
  };

  const leg = (side, ref) => {
    const s = side === 'left' ? 1 : -1;
    return (
      <group
        ref={ref}
        position={[s * 0.105 * build, seated ? 0 : -0.08, seated ? 0.02 : 0]}
        rotation={[seated ? -Math.PI / 2 + 0.06 : 0.02, 0, s * 0.02]}
      >
        <mesh material={mats.trouser} position={[0, -0.2, 0]} castShadow>
          <primitive object={CAPSULE(0.082 * build, 0.3, 3, 10)} attach="geometry" />
        </mesh>
        <group position={[0, -0.42, 0]} rotation={[seated ? Math.PI / 2 - 0.06 : 0.04, 0, 0]}>
          <mesh material={mats.trouser} position={[0, seated ? -0.19 : -0.17, 0]}>
            <primitive object={CAPSULE(0.062 * build, seated ? 0.3 : 0.28, 3, 10)} attach="geometry" />
          </mesh>
          <mesh material={mats.shoe} position={[0, seated ? -0.42 : -0.36, 0.045]}>
            <boxGeometry args={[0.1 * build, 0.055, 0.24]} />
          </mesh>
        </group>
      </group>
    );
  };

  const headH = 0.125;

  return (
    <group ref={root} scale={height} {...rest}>
      <group
        ref={hips}
        position={[0, seated ? 0.54 : 0.95, 0]}
        userData={{ baseY: seated ? 0.54 : 0.95 }}
      >
        <mesh material={mats.trouser} castShadow>
          <boxGeometry args={[0.3 * build, 0.16, 0.19 * build]} />
        </mesh>

        <group ref={spine} position={[0, 0.06, 0]}>
          <group ref={chest} position={[0, 0.15, 0]}>
            <mesh material={torsoMat} castShadow>
              <primitive object={CAPSULE(0.175 * build, 0.2, 4, 14)} attach="geometry" />
            </mesh>
            {/* shirt panel / lapels */}
            {mats.jacket && (
              <mesh
                material={mats.shirt}
                position={[0, 0.04, 0.145 * build]}
                rotation={[0.06, 0, 0]}
              >
                <boxGeometry args={[0.11 * build, 0.26, 0.02]} />
              </mesh>
            )}
            {mats.jacket && (
              <>
                <mesh material={mats.jacket} position={[0.075 * build, 0.06, 0.152 * build]} rotation={[0.05, 0, 0.22]}>
                  <boxGeometry args={[0.07, 0.2, 0.016]} />
                </mesh>
                <mesh material={mats.jacket} position={[-0.075 * build, 0.06, 0.152 * build]} rotation={[0.05, 0, -0.22]}>
                  <boxGeometry args={[0.07, 0.2, 0.016]} />
                </mesh>
              </>
            )}
            <mesh material={mats.accent} position={[0.12 * build, 0.02, 0.14 * build]}>
              <boxGeometry args={[0.03, 0.14, 0.008]} />
            </mesh>

            {arm('left', shoulderL, elbowL, handL, mats, sleeveMat)}
            {arm('right', shoulderR, elbowR, handR, mats, sleeveMat)}

            <group ref={neck} position={[0, 0.235, 0.01]}>
              <mesh material={mats.skin}>
                <cylinderGeometry args={[0.05 * build, 0.058 * build, 0.1, 12]} />
              </mesh>

              <group ref={head} position={[0, 0.1, 0]}>
                <mesh material={mats.skin} castShadow>
                  <sphereGeometry args={[headH, 22, 18]} />
                </mesh>
                <mesh material={mats.skin} position={[0, -0.055, 0.035]} scale={[0.82, 0.9, 0.9]}>
                  <sphereGeometry args={[headH * 0.85, 18, 14]} />
                </mesh>
                {/* nose + brow ridge */}
                <mesh material={mats.skin} position={[0, -0.012, 0.118]} rotation={[0.4, 0, 0]}>
                  <coneGeometry args={[0.022, 0.055, 10]} />
                </mesh>
                <mesh material={mats.skin} position={[0, 0.052, 0.108]} scale={[1, 0.4, 0.5]}>
                  <boxGeometry args={[0.115, 0.02, 0.02]} />
                </mesh>
                {/* ears */}
                {[1, -1].map((s) => (
                  <mesh key={s} material={mats.skin} position={[s * 0.12, -0.005, 0]} scale={[0.4, 1, 0.75]}>
                    <sphereGeometry args={[0.036, 10, 8]} />
                  </mesh>
                ))}
                {/* eyes */}
                <group ref={eyeL} position={[0.046, 0.016, 0.104]}>
                  <mesh material={mats.sclera}>
                    <sphereGeometry args={[0.023, 12, 10]} />
                  </mesh>
                  <mesh material={mats.eye} position={[0, 0, 0.019]}>
                    <sphereGeometry args={[0.011, 10, 8]} />
                  </mesh>
                </group>
                <group ref={eyeR} position={[-0.046, 0.016, 0.104]}>
                  <mesh material={mats.sclera}>
                    <sphereGeometry args={[0.023, 12, 10]} />
                  </mesh>
                  <mesh material={mats.eye} position={[0, 0, 0.019]}>
                    <sphereGeometry args={[0.011, 10, 8]} />
                  </mesh>
                </group>
                {glasses && (
                  <group position={[0, 0.014, 0.108]}>
                    {[1, -1].map((s) => (
                      <mesh key={s} material={mats.lens} position={[s * 0.047, 0, 0.012]} rotation={[0, s * 0.2, 0]}>
                        <torusGeometry args={[0.031, 0.004, 8, 18]} />
                      </mesh>
                    ))}
                    <mesh material={mats.lens} position={[0, 0.004, 0.02]}>
                      <boxGeometry args={[0.03, 0.005, 0.005]} />
                    </mesh>
                  </group>
                )}
                {/* hair cap, optional grey temples for the older variants */}
                <mesh material={mats.hair} position={[0, 0.022, -0.008]} scale={[1.03, 0.94, 1.04]}>
                  <sphereGeometry args={[headH, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                </mesh>
                {hairTemples && (
                  <>
                    <mesh material={mats.temples} position={[0.098, 0.018, 0.012]} scale={[0.5, 0.85, 0.8]}>
                      <sphereGeometry args={[headH * 0.72, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                    </mesh>
                    <mesh material={mats.temples} position={[-0.098, 0.018, 0.012]} scale={[0.5, 0.85, 0.8]}>
                      <sphereGeometry args={[headH * 0.72, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
                    </mesh>
                  </>
                )}
              </group>
            </group>
          </group>
        </group>

        {leg('left', kneeL)}
        {leg('right', kneeR)}
      </group>
    </group>
  );
};

export default Professional;
