import React, { useEffect, useMemo } from 'react';
import InteriorShell, { InteriorLights, useRoomMaterials } from './InteriorShell';
import { CeilingLightStrip, DeskClutter, DeskTop, ErgoChair, Laptop, Plant } from './props';
import { makeScreenGlowTexture, SKIN_TONES, HAIR_TONES } from './materials';
import Professional from './Professional';

/**
 * Scene 06 — a smaller individual workspace, floor 2 on the back face.
 * Same seating logic as the tenant office: the screen faces the worker and the
 * camera comes around behind his shoulder, so the inbox really is what he sees.
 */
const WIDTH = 8;
const DEPTH = 4.2;
const HEIGHT = 2.75;

const EmployeeWorkspace = ({ quality = 'desktop' }) => {
  const { floorWood, wall } = useRoomMaterials();

  const glow = useMemo(() => makeScreenGlowTexture('cool'), []);
  useEffect(() => () => glow.dispose(), [glow]);

  return (
    <group>
      <InteriorShell width={WIDTH} depth={DEPTH} height={HEIGHT} farCols={5} carpet={false} />
      <InteriorLights scene="employee" width={WIDTH} depth={DEPTH} intensity={0.92} />

      <CeilingLightStrip length={WIDTH * 0.5} position={[0, HEIGHT - 0.09, -1.4]} />
      {quality !== 'mobile' && (
        <CeilingLightStrip length={WIDTH * 0.34} position={[0, HEIGHT - 0.09, -3.2]} />
      )}

      <DeskTop position={[0, 0.72, -1.35]}>
        <DeskClutter />
        <Laptop
          screenKey="employeeLaptop"
          screenScale={1.5}
          openAngle={-0.28}
          screenTexture={glow}
          position={[0, 0.03, 0.04]}
          rotation={[0, Math.PI, 0]}
        />
      </DeskTop>

      <ErgoChair seatColor="#243350" position={[0, 0, -2.24]} />

      <Professional
        seed={87}
        pose="sit"
        outfit="engineer"
        typing
        height={1.02}
        build={0.95}
        skin={SKIN_TONES[0]}
        hair={HAIR_TONES[2]}
        position={[0, 0, -1.98]}
      />

      {/* low storage bank + coat rail — a real desk pod, not an empty box */}
      <group position={[WIDTH / 2 - 0.9, 0, -DEPTH + 0.5]}>
        <mesh position={[0, 0.32, 0]} castShadow>
          <boxGeometry args={[1.5, 0.64, 0.44]} />
          <primitive object={wall} attach="material" />
        </mesh>
        <mesh position={[0, 0.66, 0]}>
          <boxGeometry args={[1.54, 0.03, 0.48]} />
          <meshStandardMaterial color="#5A4535" roughness={0.55} metalness={0.05} />
        </mesh>
      </group>

      <Plant position={[-WIDTH / 2 + 0.7, 0, -DEPTH + 0.6]} scale={0.92} />

      {quality !== 'mobile' && (
        <mesh position={[-2.6, 1.5, -DEPTH + 0.1]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.7, 1.1]} />
          <meshStandardMaterial color="#14213A" roughness={0.85} emissive="#176BFF" emissiveIntensity={0.12} />
        </mesh>
      )}
    </group>
  );
};

export default EmployeeWorkspace;
