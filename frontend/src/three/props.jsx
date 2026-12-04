import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { bindScreen } from '../components/landing/cinemaState';

/* Office furniture is built from primitives with reused materials; the only
   per-instance geometry cost is the screen glow plane each device owns. */

export const DeskTop = ({ children, ...props }) => (
  <group {...props}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[1.7, 0.05, 0.8]} />
      <meshStandardMaterial color="#5A4535" roughness={0.55} metalness={0.05} />
    </mesh>
    <mesh position={[0, -0.04, 0]}>
      <boxGeometry args={[1.66, 0.03, 0.76]} />
      <meshStandardMaterial color="#22304C" roughness={0.7} metalness={0.2} />
    </mesh>
    {[
      [-0.78, -0.36],
      [0.78, -0.36],
      [-0.78, 0.36],
      [0.78, 0.36],
    ].map(([x, z], i) => (
      <mesh key={i} position={[x, -0.36, z]}>
        <boxGeometry args={[0.05, 0.67, 0.05]} />
        <meshStandardMaterial color="#8E9FB6" roughness={0.35} metalness={0.85} />
      </mesh>
    ))}
    <mesh position={[0, 0.03, -0.37]}>
      <boxGeometry args={[1.7, 0.34, 0.04]} />
      <meshStandardMaterial color="#16233A" roughness={0.8} />
    </mesh>
    {children}
  </group>
);

export const ErgoChair = ({ seatColor = '#1F2D47', ...props }) => (
  <group {...props}>
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return (
        <group key={i} rotation={[0, a, 0]}>
          <mesh position={[0, 0.04, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.05, 0.05, 0.5]} />
            <meshStandardMaterial color="#2A3442" roughness={0.5} metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.03, 0.5]}>
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial color="#121821" roughness={0.6} />
          </mesh>
        </group>
      );
    })}
    <mesh position={[0, 0.22, 0]}>
      <cylinderGeometry args={[0.035, 0.045, 0.34, 10]} />
      <meshStandardMaterial color="#8E9FB6" roughness={0.3} metalness={0.9} />
    </mesh>
    <mesh position={[0, 0.44, 0]} castShadow>
      <boxGeometry args={[0.5, 0.07, 0.48]} />
      <meshStandardMaterial color={seatColor} roughness={0.9} />
    </mesh>
    <group position={[0, 0.46, -0.24]} rotation={[-0.14, 0, 0]}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.46, 0.58, 0.06]} />
        <meshStandardMaterial color={seatColor} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.3, 0.036]}>
        <boxGeometry args={[0.36, 0.46, 0.012]} />
        <meshStandardMaterial color="#2E4166" roughness={0.72} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.66, 0.01]}>
        <boxGeometry args={[0.3, 0.16, 0.05]} />
        <meshStandardMaterial color={seatColor} roughness={0.9} />
      </mesh>
    </group>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 0.28, 0.6, -0.05]}>
        <mesh position={[0, -0.08, 0]}>
          <boxGeometry args={[0.04, 0.16, 0.04]} />
          <meshStandardMaterial color="#2A3442" roughness={0.5} metalness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.06]}>
          <boxGeometry args={[0.06, 0.03, 0.28]} />
          <meshStandardMaterial color="#1A2436" roughness={0.7} />
        </mesh>
      </group>
    ))}
  </group>
);

/**
 * Laptop whose lid can host a DOM showcase. `screenKey` binds the display plane
 * so the projection driver knows which rectangle to grow the interface from.
 */
export const Laptop = ({
  screenKey,
  openAngle = -0.28,
  screenScale = 1,
  glowColor = '#43B9FF',
  screenTexture,
  ...props
}) => {
  const screen = useRef();

  useEffect(() => {
    if (!screenKey || !screen.current) return undefined;
    return bindScreen(
      screenKey,
      screen.current,
      0.172 * screenScale,
      0.112 * screenScale,
    );
  }, [screenKey, screenScale]);

  return (
    <group {...props}>
      <mesh castShadow>
        <boxGeometry args={[0.36 * screenScale, 0.014, 0.245 * screenScale]} />
        <meshStandardMaterial color="#2C3542" roughness={0.42} metalness={0.72} />
      </mesh>
      <group position={[0, 0.007, 0.118 * screenScale]} rotation={[0.09, 0, 0]}>
        {[0, 1, 2, 3].map((r) => (
          <mesh key={r} position={[0, 0.004, -r * 0.026]}>
            <boxGeometry args={[0.3 * screenScale, 0.004, 0.02]} />
            <meshStandardMaterial color="#1A212C" roughness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 0.004, 0.028]}>
          <boxGeometry args={[0.3 * screenScale, 0.003, 0.026]} />
          <meshStandardMaterial color="#1A212C" roughness={0.6} />
        </mesh>
      </group>
      <mesh position={[0, 0.004, -0.108 * screenScale]}>
        <boxGeometry args={[0.34 * screenScale, 0.006, 0.02]} />
        <meshStandardMaterial color="#8E9FB6" roughness={0.3} metalness={0.9} />
      </mesh>

      <group position={[0, 0.006, -0.122 * screenScale]} rotation={[openAngle, 0, 0]}>
        {/* The lid stands on the hinge, so its half-height is the Y offset;
            without this the lower half of the panel sinks through the base. */}
        <mesh castShadow position={[0, 0.1225 * screenScale, 0]}>
          <boxGeometry args={[0.36 * screenScale, 0.245 * screenScale, 0.012]} />
          <meshStandardMaterial color="#262E3A" roughness={0.44} metalness={0.75} />
        </mesh>
        <mesh ref={screen} position={[0, 0.1225 * screenScale, 0.0075]}>
          <planeGeometry args={[0.344 * screenScale, 0.224 * screenScale]} />
          <meshBasicMaterial
            map={screenTexture}
            color={screenTexture ? '#ffffff' : glowColor}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.1225 * screenScale, 0.012]}>
          <planeGeometry args={[0.62 * screenScale, 0.5 * screenScale]} />
          <meshBasicMaterial
            color={glowColor}
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
};

export const MeetingTable = ({ length = 4.6, width = 1.5 }) => (
  <group>
    <mesh position={[0, 0.73, 0]} castShadow receiveShadow>
      <boxGeometry args={[length, 0.06, width]} />
      <meshStandardMaterial color="#16233A" roughness={0.42} metalness={0.18} />
    </mesh>
    <mesh position={[0, 0.7, 0]}>
      <boxGeometry args={[length + 0.04, 0.015, width + 0.04]} />
      <meshStandardMaterial color="#A9B8CC" roughness={0.28} metalness={0.9} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * (length / 2 - 0.35), 0.36, 0]}>
        <boxGeometry args={[0.1, 0.7, width - 0.3]} />
        <meshStandardMaterial color="#22304C" roughness={0.6} metalness={0.3} />
      </mesh>
    ))}
    <mesh position={[0, 0.76, 0]}>
      <boxGeometry args={[length - 1.4, 0.006, 0.1]} />
      <meshStandardMaterial color="#0E1728" roughness={0.8} />
    </mesh>
  </group>
);

/** Wall display — the second showcase surface after the tenant's laptop. */
export const TvPanel = ({ screenKey, width = 2.6, height = 1.5, screenTexture }) => {
  const screen = useRef();

  useEffect(() => {
    if (!screenKey || !screen.current) return undefined;
    return bindScreen(screenKey, screen.current, width / 2 - 0.05, height / 2 - 0.05);
  }, [screenKey, width, height]);

  return (
    <group>
      <mesh castShadow>
        <boxGeometry args={[width, height, 0.07]} />
        <meshStandardMaterial color="#101A2B" roughness={0.4} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <boxGeometry args={[width + 0.06, height + 0.06, 0.03]} />
        <meshStandardMaterial color="#9FB0C6" roughness={0.3} metalness={0.85} />
      </mesh>
      <mesh ref={screen} position={[0, 0, 0.04]}>
        <planeGeometry args={[width - 0.1, height - 0.1]} />
        <meshBasicMaterial
          map={screenTexture}
          color={screenTexture ? '#ffffff' : '#176BFF'}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0, 0.075]}>
        <planeGeometry args={[width * 1.5, height * 1.9]} />
        <meshBasicMaterial
          color="#43B9FF"
          transparent
          opacity={0.09}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

export const CeilingLightStrip = ({ length = 6, ...props }) => (
  <group {...props}>
    <mesh>
      <boxGeometry args={[length, 0.06, 0.22]} />
      <meshStandardMaterial color="#B9C7D9" roughness={0.4} metalness={0.6} />
    </mesh>
    <mesh position={[0, -0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[length - 0.1, 0.16]} />
      <meshBasicMaterial color="#F4F7FC" toneMapped={false} />
    </mesh>
  </group>
);

export const GlassPartition = ({ width = 3.2, height = 2.7, ...props }) => (
  <group {...props}>
    <mesh>
      <boxGeometry args={[width, height, 0.03]} />
      <meshStandardMaterial
        color="#2A4C78"
        roughness={0.05}
        metalness={0.35}
        transparent
        opacity={0.26}
      />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * (width / 2), 0, 0]}>
        <boxGeometry args={[0.05, height, 0.06]} />
        <meshStandardMaterial color="#A9B8CC" roughness={0.3} metalness={0.85} />
      </mesh>
    ))}
    <mesh position={[0, height / 2, 0]}>
      <boxGeometry args={[width, 0.05, 0.06]} />
      <meshStandardMaterial color="#A9B8CC" roughness={0.3} metalness={0.85} />
    </mesh>
  </group>
);

export const Plant = ({ ...props }) => (
  <group {...props}>
    <mesh position={[0, 0.18, 0]}>
      <cylinderGeometry args={[0.17, 0.13, 0.36, 14]} />
      <meshStandardMaterial color="#1A2436" roughness={0.85} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const a = (i / 6) * Math.PI * 2;
      return (
        <mesh
          key={i}
          position={[Math.cos(a) * 0.1, 0.52 + (i % 3) * 0.1, Math.sin(a) * 0.1]}
          rotation={[0.5, a, 0.3]}
        >
          <coneGeometry args={[0.09, 0.6, 6]} />
          <meshStandardMaterial color="#2C5741" roughness={0.85} />
        </mesh>
      );
    })}
  </group>
);

export const DeskClutter = ({ variant = 0 }) => {
  const items = useMemo(
    () => (
      <>
        <mesh position={[-0.6, 0.06, 0.12]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.22, 0.02, 0.16]} />
          <meshStandardMaterial color="#DCE3EC" roughness={0.9} />
        </mesh>
        <mesh position={[0.55, 0.06, 0.06]} rotation={[0, -0.3, 0]}>
          <boxGeometry args={[0.26, 0.04, 0.19]} />
          <meshStandardMaterial color="#16233A" roughness={0.75} />
        </mesh>
        <mesh position={[0.68, 0.07, -0.06]}>
          <cylinderGeometry args={[0.045, 0.04, 0.1, 12]} />
          <meshStandardMaterial color="#EAF0F8" roughness={0.5} />
        </mesh>
        {variant === 1 && (
          <mesh position={[-0.2, 0.07, -0.18]} rotation={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />
            <meshStandardMaterial color="#43B9FF" roughness={0.4} metalness={0.3} />
          </mesh>
        )}
      </>
    ),
    [variant],
  );
  return <group>{items}</group>;
};

export const MeetingClutter = () => (
  <group>
    {[-1.5, -0.5, 0.6, 1.6].map((x, i) => (
      <mesh key={i} position={[x, 0.01, i % 2 ? 0.28 : -0.28]} rotation={[0, i * 0.4, 0]}>
        <boxGeometry args={[0.24, 0.02, 0.18]} />
        <meshStandardMaterial color="#DCE3EC" roughness={0.92} />
      </mesh>
    ))}
    {[-1, 0.2, 1.1].map((x, i) => (
      <mesh key={`c${i}`} position={[x, 0.035, -0.42]}>
        <cylinderGeometry args={[0.038, 0.033, 0.09, 10]} />
        <meshStandardMaterial color="#EAF0F8" roughness={0.5} />
      </mesh>
    ))}
  </group>
);
