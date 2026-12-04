import React, { useEffect, useMemo } from 'react';
import InteriorShell, { InteriorLights, useRoomMaterials } from './InteriorShell';
import { CeilingLightStrip, DeskClutter, DeskTop, ErgoChair, Laptop, Plant } from './props';
import { makeScreenGlowTexture, SKIN_TONES, HAIR_TONES } from './materials';
import Professional from './Professional';

/**
 * Scene 02 — the tenant's private office, floor 6 on the front face.
 *
 * The tenant sits behind the desk facing the visitor, so the establishing
 * shot shows a face, not a back. The laptop lid is turned toward him; the
 * camera then orbits clockwise to an over-the-shoulder position before it
 * pushes into the display, which is how the zoom stays physically honest.
 */
const WIDTH = 12.8;
const DEPTH = 5.4;
const HEIGHT = 2.75;

const TenantOffice = ({ quality = 'desktop' }) => {
  const { plant } = useRoomMaterials();

  const glow = useMemo(() => makeScreenGlowTexture('cool'), []);
  useEffect(() => () => glow.dispose(), [glow]);

  return (
    <group>
      <InteriorShell width={WIDTH} depth={DEPTH} height={HEIGHT} farCols={7} />
      <InteriorLights scene="tenant" width={WIDTH} depth={DEPTH} />

      <CeilingLightStrip length={WIDTH * 0.55} position={[-WIDTH * 0.2, HEIGHT - 0.09, -1.5]} />
      <CeilingLightStrip length={WIDTH * 0.55} position={[WIDTH * 0.2, HEIGHT - 0.09, -3.6]} />

      {/* executive desk, tenant side facing the visitor */}
      <DeskTop position={[0, 0.72, -1.72]}>
        <DeskClutter variant={1} />
        <Laptop
          screenKey="tenantLaptop"
          screenScale={1.75}
          openAngle={-0.3}
          screenTexture={glow}
          position={[0, 0.03, 0.06]}
          rotation={[0, Math.PI, 0]}
        />
        <mesh position={[-0.62, 0.11, -0.22]}>
          <cylinderGeometry args={[0.075, 0.06, 0.22, 14]} />
          <primitive object={plant} attach="material" />
        </mesh>
      </DeskTop>

      <ErgoChair position={[0, 0, -2.62]} />

      <Professional
        seed={11}
        pose="sit"
        outfit="matureAdmin"
        typing
        glasses
        height={1.18}
        build={1.06}
        skin={SKIN_TONES[4]}
        hair={HAIR_TONES[1]}
        hairTemples="#9BA6B4"
        position={[0, 0, -2.3]}
      />

      {/* credenza + seating nook so the room reads as a real office, not a set */}
      <group position={[-4.5, 0, -4.4]}>
        <mesh position={[0, 0.38, 0]} castShadow>
          <boxGeometry args={[2.4, 0.76, 0.5]} />
          <meshStandardMaterial color="#16233A" roughness={0.6} metalness={0.16} />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[2.44, 0.03, 0.54]} />
          <meshStandardMaterial color="#5A4535" roughness={0.55} metalness={0.05} />
        </mesh>
      </group>

      <Plant position={[5.2, 0, -4.2]} />
      <Plant position={[-5.6, 0, -0.9]} scale={0.82} />

      {quality !== 'mobile' && (
        <mesh position={[3.6, 0.02, -2.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.2, 2.2]} />
          <meshStandardMaterial color="#1D2C46" roughness={0.96} />
        </mesh>
      )}
    </group>
  );
};

export default TenantOffice;
