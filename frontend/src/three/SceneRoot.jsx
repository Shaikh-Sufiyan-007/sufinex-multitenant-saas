import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { cinema, floorBase, FACE_FOR_SCENE, FACE_MOUNT, SCENE_FLOORS } from '../components/landing/cinemaState';
import { makeCityTexture } from './materials';
import { MaterialsProvider } from './InteriorShell';
import Building from './Building';
import TenantOffice from './TenantOffice';
import MeetingRoom from './MeetingRoom';
import EmployeeWorkspace from './EmployeeWorkspace';

const INTERIORS = [
  { scene: 'tenant', Comp: TenantOffice },
  { scene: 'meeting', Comp: MeetingRoom },
  { scene: 'employee', Comp: EmployeeWorkspace },
];

/**
 * Building and interiors are siblings that each read `cinema.rotY` every frame.
 * Building owns its own rotation, so the envelope and the rooms inside it stay
 * in step without either one having to expose a ref to the other.
 */
const RotatingGroup = ({ children }) => {
  const ref = useRef();
  useFrame(() => {
    if (ref.current) ref.current.rotation.y = cinema.rotY;
  });
  return <group ref={ref}>{children}</group>;
};

/** Cold key light raking the glass, plus the blue spill that reads as the city. */
const NightRig = ({ shadows = true }) => {
  const light = useRef();

  useFrame(() => {
    if (light.current) {
      light.current.intensity = 1.7 + cinema.glow * 0.6;
    }
  });

  return (
    <>
      {/* A night exterior still needs enough ambient to separate the tower's
          silhouette from the sky — without it the envelope reads as a hole. */}
      <ambientLight intensity={0.52} color="#8FB6E8" />
      <directionalLight
        ref={light}
        position={[-26, 34, 22]}
        intensity={1.7}
        color="#A9CBF5"
        castShadow={shadows}
        shadow-mapSize={[shadows ? 1024 : 256, shadows ? 1024 : 256]}
        shadow-camera-near={1}
        shadow-camera-far={92}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={34}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0008}
      />
      {/* Weak front fill: the facade faces the camera, so it must never go black. */}
      <directionalLight position={[20, 13, 34]} intensity={0.62} color="#6FA8E8" />
      <pointLight position={[18, 17, -20]} intensity={120} color="#176BFF" distance={62} decay={2} />
    </>
  );
};

/**
 * One skyline texture serves three jobs: the dome the tower stands inside,
 * the environment map that gives the glazing something to reflect, and the
 * print behind every window wall.
 */
const CityDome = ({ texture }) => (
  <mesh rotation={[0, Math.PI / 2, 0]} scale={[-1, 1, 1]}>
    <sphereGeometry args={[110, 40, 24]} />
    <meshBasicMaterial map={texture} side={THREE.BackSide} toneMapped={false} fog={false} />
  </mesh>
);

const GlassReflections = ({ texture }) => {
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    scene.environment = texture;
    return () => {
      scene.environment = null;
    };
  }, [scene, texture]);

  return null;
};

/** Instanced neighbours give the tower real urban scale for a single draw call. */
const CityBlock = ({ count = 26 }) => {
  const ref = useRef();

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let r = 1234;
    const rand = () => {
      r = (r * 16807) % 2147483647;
      return r / 2147483647;
    };

    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + rand() * 0.32;
      const radius = 26 + rand() * 46;
      const w = 4 + rand() * 9;
      const d = 4 + rand() * 9;
      const h = 6 + rand() * (radius < 40 ? 26 : 44);
      dummy.position.set(Math.cos(angle) * radius, h / 2, Math.sin(angle) * radius * 0.72);
      dummy.rotation.set(0, angle + rand() * 0.5, 0);
      dummy.scale.set(w, h, d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} key={count}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#0A1626" roughness={0.72} metalness={0.34} />
    </instancedMesh>
  );
};

/** Lit window specks on the neighbours — one additive point cloud, no textures. */
const UrbanSparkle = ({ count = 700 }) => {
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    let r = 77;
    const rand = () => {
      r = (r * 48271) % 2147483647;
      return r / 2147483647;
    };
    for (let i = 0; i < count; i += 1) {
      const angle = rand() * Math.PI * 2;
      const radius = 26 + rand() * 46;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = rand() * 26;
      positions[i * 3 + 2] = Math.sin(angle) * radius * 0.72;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        size={0.42}
        color="#8FD0FF"
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
};

/** Restrained atmospheric motes around the tower, not a snowstorm. */
const Particles = ({ count = 240 }) => {
  const ref = useRef();

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3);
    let r = 991;
    const rand = () => {
      r = (r * 16807) % 2147483647;
      return r / 2147483647;
    };
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (rand() - 0.5) * 46;
      positions[i * 3 + 1] = rand() * 30 - 1;
      positions[i * 3 + 2] = (rand() - 0.5) * 40;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, [count]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.y = t * 0.012;
    ref.current.position.y = Math.sin(t * 0.18) * 0.5;
    ref.current.material.opacity = 0.2 * cinema.particles;
  });

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.09}
        color="#BFD8F2"
        transparent
        opacity={0.2}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
        fog={false}
      />
    </points>
  );
};

const Plaza = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
      <planeGeometry args={[190, 190]} />
      <meshStandardMaterial color="#060C18" roughness={0.34} metalness={0.42} />
    </mesh>
    {/* approach lighting strips leading to the entrance */}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 3.4, 0.01, 14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.14, 17]} />
        <meshBasicMaterial color="#1B63D6" transparent opacity={0.42} toneMapped={false} fog={false} />
      </mesh>
    ))}
  </group>
);

const SceneRoot = ({ quality = 'desktop', shadows = true }) => {
  const mobile = quality === 'mobile';

  const city = useMemo(() => {
    const t = makeCityTexture();
    t.mapping = THREE.EquirectangularReflectionMapping;
    return t;
  }, []);

  useEffect(() => () => city.dispose(), [city]);

  return (
    <>
      <CityDome texture={city} />
      <GlassReflections texture={city} />
      <fogExp2 attach="fog" args={['#070D1A', mobile ? 0.006 : 0.0085]} />

      <NightRig shadows={shadows && !mobile} />

      <Plaza />
      {!mobile && <CityBlock count={26} />}
      {!mobile && <UrbanSparkle count={700} />}
      <Particles count={mobile ? 60 : 240} />

      <Building quality={quality} />

      <MaterialsProvider cityTexture={city}>
        <RotatingGroup>
          {INTERIORS.map(({ scene, Comp }) => {
            const mount = FACE_MOUNT[FACE_FOR_SCENE[scene]];
            return (
              <group
                key={scene}
                position={[mount.position[0], floorBase(SCENE_FLOORS[scene]), mount.position[2]]}
                rotation={[0, mount.rotationY, 0]}
              >
                <Comp quality={quality} />
              </group>
            );
          })}
        </RotatingGroup>
      </MaterialsProvider>
    </>
  );
};

export default SceneRoot;
