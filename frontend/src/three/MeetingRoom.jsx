import React, { useEffect, useMemo } from 'react';
import InteriorShell, { InteriorLights, useRoomMaterials } from './InteriorShell';
import {
  CeilingLightStrip,
  ErgoChair,
  GlassPartition,
  MeetingClutter,
  MeetingTable,
  Plant,
  TvPanel,
} from './props';
import { makeScreenGlowTexture, SKIN_TONES, HAIR_TONES } from './materials';
import Professional from './Professional';

/**
 * Scene 04 — team collaboration floor, floor 4 on the right face.
 *
 * Four employees and a presenting manager. Every seat is placed so the
 * camera's path from the entrance to the TV clears the heads, and the screen
 * is met square-on so the DOM interface can grow out of a true rectangle.
 */
const WIDTH = 10.4;
const DEPTH = 6.5;
const HEIGHT = 2.75;

const SEATS = [
  { seed: 23, pos: [-1.5, 0, -4.6], ry: 0, outfit: 'analyst', skin: 0, hair: 0 },
  { seed: 41, pos: [1.5, 0, -4.6], ry: 0, outfit: 'designer', skin: 2, hair: 2 },
  { seed: 57, pos: [-3.1, 0, -3.2], ry: Math.PI / 2, outfit: 'engineer', skin: 1, hair: 3 },
  { seed: 68, pos: [3.1, 0, -2.1], ry: -Math.PI / 2, outfit: 'junior', skin: 3, hair: 4 },
];

const MeetingRoom = ({ quality = 'desktop' }) => {
  const { wall, fabricDark } = useRoomMaterials();

  const glow = useMemo(() => makeScreenGlowTexture('warm'), []);
  useEffect(() => () => glow.dispose(), [glow]);

  const dense = quality !== 'mobile';

  return (
    <group>
      {/* solid far wall carries the display instead of glazing */}
      <InteriorShell
        width={WIDTH}
        depth={DEPTH}
        height={HEIGHT}
        farGlazing={false}
        carpet
      />
      <InteriorLights scene="meeting" width={WIDTH} depth={DEPTH} intensity={1.1} />

      {/* feature panel behind the screen */}
      <mesh position={[0.4, HEIGHT / 2, -DEPTH + 0.06]}>
        <planeGeometry args={[5.4, HEIGHT - 0.1]} />
        <primitive object={fabricDark} attach="material" />
      </mesh>
      <mesh position={[0.4, 0.06, -DEPTH + 0.1]}>
        <planeGeometry args={[5.4, 0.12]} />
        <primitive object={wall} attach="material" />
      </mesh>

      {/* side glazing keeps the city visible from inside the room */}
      {dense && (
        <>
          <GlassPartition width={3.4} height={HEIGHT - 0.2} position={[-WIDTH / 2 + 0.14, (HEIGHT - 0.2) / 2 + 0.1, -1.6]} rotation={[0, Math.PI / 2, 0]} />
          <GlassPartition width={2.6} height={HEIGHT - 0.2} position={[WIDTH / 2 - 0.14, (HEIGHT - 0.2) / 2 + 0.1, -1.2]} rotation={[0, -Math.PI / 2, 0]} />
        </>
      )}

      <CeilingLightStrip length={WIDTH * 0.62} position={[0, HEIGHT - 0.09, -2.2]} />
      <CeilingLightStrip length={WIDTH * 0.62} position={[0, HEIGHT - 0.09, -4.6]} />

      {/* the presentation surface — Scene 05 grows out of this */}
      <TvPanel
        screenKey="meetingTv"
        width={3.5}
        height={1.98}
        screenTexture={glow}
        position={[0.4, 1.78, -DEPTH + 0.16]}
      />

      <MeetingTable length={4.6} width={1.5} />
      <group position={[0, 0.76, -3.4]}>
        <MeetingClutter />
      </group>

      {SEATS.map((seat) => (
        <group key={seat.seed} position={seat.pos} rotation={[0, seat.ry, 0]}>
          <ErgoChair seatColor="#1F2D47" position={[0, 0, -0.34]} />
          <Professional
            seed={seat.seed}
            pose="sit"
            outfit={seat.outfit}
            typing={seat.seed % 2 === 1}
            height={0.98 + (seat.seed % 4) * 0.035}
            build={0.94 + (seat.seed % 3) * 0.06}
            skin={SKIN_TONES[seat.skin]}
            hair={HAIR_TONES[seat.hair]}
          />
        </group>
      ))}

      {/* manager beside the screen, gesturing at it rather than at nothing */}
      <group position={[-2.75, 0, -DEPTH + 0.75]} rotation={[0, 0.34, 0]}>
        <Professional
          seed={7}
          pose="stand"
          outfit="manager"
          gesturing
          height={1.06}
          build={1.02}
          skin={SKIN_TONES[1]}
          hair={HAIR_TONES[0]}
        />
      </group>

      <Plant position={[WIDTH / 2 - 0.8, 0, -DEPTH + 0.7]} scale={1.15} />
      <Plant position={[-WIDTH / 2 + 0.7, 0, -0.9]} scale={0.9} />

      {dense && (
        <mesh position={[0, 0.015, -3.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[7.2, 4.2]} />
          <meshStandardMaterial color="#1B2A44" roughness={0.97} />
        </mesh>
      )}
    </group>
  );
};

export default MeetingRoom;
