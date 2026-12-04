import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { cinema } from '../components/landing/cinemaState';
import { createSharedMaterials } from './materials';

/**
 * Room shell shared by all three floors.
 *
 * Canonical frame: the outward facade sits on local z = 0, the room extends
 * toward -z, and local y = 0 is the walkable floor. Interiors are therefore
 * authored once and simply mounted on whichever building face owns the scene.
 */

const MaterialsContext = React.createContext(null);

export const useRoomMaterials = () => {
  const mats = React.useContext(MaterialsContext);
  if (!mats) throw new Error('Room materials require <MaterialsProvider>');
  return mats;
};

/** One equirect city panel reused by every window wall. */
const MaterialsProvider = ({ children, cityTexture }) => {
  const mats = useMemo(() => createSharedMaterials(), []);

  React.useEffect(
    () => () => Object.values(mats).forEach((m) => m.dispose()),
    [mats],
  );

  const value = useMemo(() => ({ ...mats, cityTexture }), [mats, cityTexture]);

  return (
    <MaterialsContext.Provider value={value}>{children}</MaterialsContext.Provider>
  );
};

/**
 * Floor-to-ceiling glazing with a night skyline printed on the far side.
 * The skyline is a mesh, not an actual hole in the building, so it reads
 * correctly from every camera angle the timeline visits.
 */
export const WindowWall = ({ width, height, cols = 6, position, rotation }) => {
  const { cityTexture } = useRoomMaterials();

  const glass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#16324F',
        roughness: 0.05,
        metalness: 0.5,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
      }),
    [],
  );

  React.useEffect(() => () => glass.dispose(), [glass]);

  const mullions = useMemo(() => {
    const list = [];
    for (let i = 0; i <= cols; i += 1) {
      list.push(-width / 2 + (width / cols) * i);
    }
    return list;
  }, [width, cols]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, height / 2, 0]}>
        <planeGeometry args={[width, height]} />
        <primitive object={glass} attach="material" />
      </mesh>
      {mullions.map((x, i) => (
        <mesh key={i} position={[x, height / 2, 0.02]}>
          <boxGeometry args={[0.07, height, 0.09]} />
          <MullionMaterial />
        </mesh>
      ))}
      {[0.12, height * 0.52, height - 0.1].map((y, i) => (
        <mesh key={`r${i}`} position={[0, y, 0.02]}>
          <boxGeometry args={[width, 0.06, 0.08]} />
          <MullionMaterial />
        </mesh>
      ))}
    </group>
  );
};

/** The night skyline seen through a glazing wall. */
export const CityBackdrop = ({ width, height, position }) => {
  const { cityTexture } = useRoomMaterials();
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={cityTexture} toneMapped={false} />
    </mesh>
  );
};

const MullionMaterial = () => {
  const { silver } = useRoomMaterials();
  return <primitive object={silver} attach="material" />;
};

/** Silver frame at the cutaway edge so the open face still reads as architecture. */
const FacadeFrame = ({ width, height }) => {
  const { silver, frame } = useRoomMaterials();
  const half = width / 2;
  return (
    <group>
      {[-half, half].map((x, i) => (
        <mesh key={i} position={[x, height / 2, 0]}>
          <boxGeometry args={[0.22, height, 0.3]} />
          <primitive object={frame} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, height + 0.06, 0]}>
        <boxGeometry args={[width + 0.22, 0.2, 0.34]} />
        <primitive object={silver} attach="material" />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[width + 0.22, 0.18, 0.34]} />
        <primitive object={silver} attach="material" />
      </mesh>
      {/* desk-height spandrel keeps the open face from reading as a hole */}
      <mesh position={[0, 0.42, -0.02]}>
        <boxGeometry args={[width - 0.4, 0.84, 0.06]} />
        <primitive object={frame} attach="material" />
      </mesh>
    </group>
  );
};

/**
 * The shell itself. `farGlazing` puts the skyline wall behind the action;
 * `farSolid` leaves that wall to a feature panel (the meeting room's TV).
 */
const InteriorShell = ({
  width = 12.8,
  depth = 5.4,
  height = 2.75,
  farGlazing = true,
  farCols = 7,
  carpet = true,
}) => {
  const { wall, carpet: carpetMat, floorWood, silver } = useRoomMaterials();
  const half = width / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -depth / 2]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <primitive object={carpet ? carpetMat : floorWood} attach="material" />
      </mesh>

      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, height, -depth / 2]}>
        <planeGeometry args={[width, depth]} />
        <primitive object={wall} attach="material" />
      </mesh>

      {/* side walls, inset slightly so the glazing reads as the outer skin */}
      {[-half, half].map((x, i) => (
        <mesh
          key={i}
          rotation={[0, (i === 0 ? 1 : -1) * Math.PI / 2, 0]}
          position={[x, height / 2, -depth / 2]}
        >
          <planeGeometry args={[depth, height]} />
          <primitive object={wall} attach="material" />
        </mesh>
      ))}

      {farGlazing ? (
        <>
          <CityBackdrop
            width={width - 0.6}
            height={height - 0.24}
            position={[0, height / 2, -depth - 0.05]}
          />
          <WindowWall
            width={width - 0.6}
            height={height - 0.24}
            cols={farCols}
            position={[0, 0.12, -depth + 0.04]}
          />
        </>
      ) : (
        <mesh position={[0, height / 2, -depth - 0.02]}>
          <planeGeometry args={[width, height]} />
          <primitive object={wall} attach="material" />
        </mesh>
      )}

      <FacadeFrame width={width} height={height} />

      {/* ceiling cove shadow gap + a thin silver reveal at the slab line */}
      <mesh position={[0, height - 0.03, -0.2]}>
        <boxGeometry args={[width, 0.06, 0.4]} />
        <primitive object={silver} attach="material" />
      </mesh>
    </group>
  );
};

/**
 * Interior lighting is switched off entirely unless this floor owns the shot,
 * so seven storeys never pay for three rooms' worth of lights.
 * Warm neutral white inside against the cold navy exterior.
 */
export const InteriorLights = ({ scene, intensity = 1, width = 12.8, depth = 5.4 }) => {
  const key = useRef();
  const fill = useRef();
  const rim = useRef();

  useFrame((_, delta) => {
    const on = cinema.focus === scene ? 1 : 0;
    const dt = Math.min(delta, 0.05);
    const damp = (ref, target) => {
      if (!ref.current) return;
      ref.current.intensity = THREE.MathUtils.damp(ref.current.intensity, target, 5, dt);
      ref.current.visible = ref.current.intensity > 0.01;
    };
    damp(key, 42 * intensity * on);
    damp(fill, 16 * intensity * on);
    damp(rim, 9 * intensity * on);
  });

  return (
    <group>
      <pointLight ref={key} position={[0, 2.55, -depth * 0.42]} color="#FBF3E4" distance={13} decay={2} />
      <pointLight ref={fill} position={[-width * 0.28, 1.85, -0.9]} color="#E8F1FF" distance={11} decay={2} />
      <pointLight ref={rim} position={[width * 0.2, 2.2, -depth + 0.7]} color="#43B9FF" distance={10} decay={2} />
    </group>
  );
};

export { MaterialsProvider, FacadeFrame };
export default InteriorShell;
