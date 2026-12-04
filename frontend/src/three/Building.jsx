import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  cinema,
  FLOORS,
  FLOOR_H,
  HALF_X,
  HALF_Z,
  SCENE_FLOORS,
} from '../components/landing/cinemaState';
import { makeFacadeMaps } from './materials';

const FOCUS_SIDES = {
  tenant: ['front'],
  meeting: ['right'],
  employee: ['back'],
};

/**
 * The tower is the protagonist: a slab-and-mullion glass volume whose focused
 * floor opens into an architectural cutaway as the camera moves in.
 */
const Building = ({ quality = 'desktop' }) => {
  const group = useRef();
  const edgeRef = useRef();
  const beaconRef = useRef();

  // Three seeded variants so glazing patterns do not stack identically up the
  // elevation.
  const facade = useMemo(() => {
    const colsWide = quality === 'mobile' ? 7 : 11;
    const colsDeep = quality === 'mobile' ? 5 : 8;
    return [11, 23, 37].map((seed) => ({
      wide: makeFacadeMaps(colsWide, seed),
      deep: makeFacadeMaps(colsDeep, seed * 3 + 5),
    }));
  }, [quality]);

  useEffect(
    () => () => {
      facade.forEach(({ wide, deep }) => {
        [wide, deep].forEach((set) => {
          set.map.dispose();
          set.emissiveMap.dispose();
        });
      });
    },
    [facade],
  );

  const mats = useMemo(() => {
    const make = (set, key) => {
      const map = set[key].map.clone();
      const emissiveMap = set[key].emissiveMap.clone();
      map.repeat.set(1, 1);
      emissiveMap.repeat.set(1, 1);
      return new THREE.MeshStandardMaterial({
        map,
        emissiveMap,
        emissive: new THREE.Color('#A6CCF5'),
        emissiveIntensity: 0.6,
        color: new THREE.Color('#2B466E'),
        roughness: 0.09,
        metalness: 0.8,
        transparent: true,
        opacity: 0.95,
        envMapIntensity: 1.3,
        side: THREE.DoubleSide,
      });
    };
    const wide = facade.map((set) => make(set, 'wide'));
    const deep = facade.map((set) => make(set, 'deep'));
    return { wide, deep };
  }, [facade]);

  useEffect(
    () => () => {
      Object.values(mats).forEach((list) =>
        list.forEach((m) => {
          m.map?.dispose();
          m.emissiveMap?.dispose();
          m.dispose();
        }),
      );
    },
    [mats],
  );

  // Focus floors need private materials to fade for the cutaway; created here
  // (not in an effect) so the very first render already has a real material.
  const fadeMats = useMemo(() => {
    const map = new Map();
    Object.entries(FOCUS_SIDES).forEach(([name, sides]) => {
      sides.forEach((side) => {
        const source = side === 'right' || side === 'left' ? mats.deep : mats.wide;
        const mat = source[SCENE_FLOORS[name] % source.length].clone();
        mat.map = source[SCENE_FLOORS[name] % source.length].map.clone();
        mat.emissiveMap = source[SCENE_FLOORS[name] % source.length].emissiveMap.clone();
        map.set(`${name}:${side}`, mat);
      });
    });
    return map;
  }, [mats]);

  useEffect(
    () => () => {
      fadeMats.forEach((m) => {
        m.map?.dispose();
        m.emissiveMap?.dispose();
        m.dispose();
      });
    },
    [fadeMats],
  );

  useFrame((state, delta) => {
    if (group.current) group.current.rotation.y = cinema.rotY;

    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    fadeMats.forEach((mat, key) => {
      const name = key.split(':')[0];
      const wanted = cinema.focus === name ? cinema.cut : 0;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, 0.95 - wanted * 0.9, 6, dt);
      mat.emissiveIntensity = THREE.MathUtils.damp(
        mat.emissiveIntensity,
        0.6 - wanted * 0.42,
        6,
        dt,
      );
      mat.visible = mat.opacity > 0.02;
    });

    if (edgeRef.current) {
      edgeRef.current.children.forEach((child) => {
        child.material.opacity = 0.2 + Math.sin(t * 0.8 + child.position.x) * 0.05 + cinema.glow * 0.32;
      });
    }
    if (beaconRef.current) {
      beaconRef.current.material.opacity = 0.45 + Math.sin(t * 1.9) * 0.35;
    }
  });

  const sideDefs = [
    ['front', [0, 0, HALF_Z], [0, 0, 0], 2 * HALF_X],
    ['back', [0, 0, -HALF_Z], [0, Math.PI, 0], 2 * HALF_X],
    ['right', [HALF_X, 0, 0], [0, Math.PI / 2, 0], 2 * HALF_Z],
    ['left', [-HALF_X, 0, 0], [0, -Math.PI / 2, 0], 2 * HALF_Z],
  ];

  const floors = [];
  for (let i = 1; i <= FLOORS; i += 1) {
    const focusName = Object.entries(SCENE_FLOORS).find(([, f]) => f === i)?.[0];
    const y = (i - 1) * FLOOR_H + FLOOR_H * 0.5;
    floors.push(
      <group key={i} position={[0, y, 0]}>
        {/* slab + silver edge band */}
        <mesh position={[0, -FLOOR_H * 0.5 + 0.11, 0]} receiveShadow castShadow>
          <boxGeometry args={[2 * HALF_X + 0.36, 0.24, 2 * HALF_Z + 0.36]} />
          <meshStandardMaterial color="#0D1A2E" roughness={0.85} metalness={0.14} />
        </mesh>
        <mesh position={[0, -FLOOR_H * 0.5 + 0.26, 0]}>
          <boxGeometry args={[2 * HALF_X + 0.4, 0.035, 2 * HALF_Z + 0.4]} />
          <meshStandardMaterial color="#8FA3BC" roughness={0.32} metalness={0.9} />
        </mesh>

        {sideDefs.map(([side, pos, rot, width]) => {
          const isFadeTarget = focusName && FOCUS_SIDES[focusName]?.includes(side);
          const lateral = side === 'right' || side === 'left';
          const mat = isFadeTarget
            ? fadeMats.get(`${focusName}:${side}`)
            : (lateral ? mats.deep : mats.wide)[i % 3];
          return (
            <mesh key={side} position={pos} rotation={rot} material={mat}>
              <planeGeometry args={[width, FLOOR_H - 0.3]} />
            </mesh>
          );
        })}
      </group>,
    );
  }

  const totalH = FLOORS * FLOOR_H;

  return (
    <group ref={group} position={[0, 0, 0]}>
      {floors}

      {/* roof plant + parapet */}
      <mesh position={[0, totalH + 0.16, 0]} castShadow>
        <boxGeometry args={[2 * HALF_X + 0.5, 0.34, 2 * HALF_Z + 0.5]} />
        <meshStandardMaterial color="#0B1526" roughness={0.7} metalness={0.5} />
      </mesh>
      <mesh position={[0, totalH + 0.7, 0]}>
        <boxGeometry args={[5, 0.9, 3.4]} />
        <meshStandardMaterial color="#101D33" roughness={0.66} metalness={0.4} />
      </mesh>
      <mesh ref={beaconRef} position={[1.2, totalH + 1.6, 0]}>
        <sphereGeometry args={[0.12, 10, 8]} />
        <meshBasicMaterial color="#43B9FF" transparent toneMapped={false} />
      </mesh>
      <mesh position={[0, totalH + 2.4, 0]}>
        <cylinderGeometry args={[0.03, 0.09, 3.4, 6]} />
        <meshStandardMaterial color="#8FA3BC" roughness={0.35} metalness={0.9} />
      </mesh>

      {/* illuminated vertical corner edges */}
      <group ref={edgeRef}>
        {[
          [HALF_X, HALF_Z],
          [-HALF_X, HALF_Z],
          [HALF_X, -HALF_Z],
          [-HALF_X, -HALF_Z],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, totalH * 0.5, z]}>
            <boxGeometry args={[0.07, totalH, 0.07]} />
            <meshBasicMaterial
              color="#43B9FF"
              transparent
              opacity={0.26}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>

      {/* podium + entrance canopy */}
      <mesh position={[0, 0.6, 0.4]} receiveShadow>
        <boxGeometry args={[2 * HALF_X + 3.2, 1.2, 2 * HALF_Z + 3.2]} />
        <meshStandardMaterial color="#0B1526" roughness={0.8} metalness={0.25} />
      </mesh>
      <mesh position={[0, 1.34, HALF_Z + 1.5]}>
        <boxGeometry args={[5.4, 0.14, 2.4]} />
        <meshStandardMaterial color="#16233A" roughness={0.5} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.95, HALF_Z + 0.2]}>
        <planeGeometry args={[4.2, 1.5]} />
        <meshBasicMaterial color="#1D4B86" toneMapped={false} transparent opacity={0.75} />
      </mesh>
    </group>
  );
};

export default Building;
