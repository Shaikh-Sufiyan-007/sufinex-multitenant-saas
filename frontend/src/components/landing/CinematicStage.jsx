import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { cinema } from './cinemaState';
import CameraRig from '../../three/CameraRig';
import SceneRoot from '../../three/SceneRoot';
import ScreenProjection from '../../three/ScreenProjection';
import ProductDashboard from './showcases/ProductDashboard';
import TeamProjectShowcase from './showcases/TeamProjectShowcase';
import TaskInboxShowcase from './showcases/TaskInboxShowcase';

/** Which product interface owns the viewport for a given bound screen. */
const SHOWCASES = {
  tenantLaptop: ProductDashboard,
  meetingTv: TeamProjectShowcase,
  employeeLaptop: TaskInboxShowcase,
};

/**
 * Coarse enough that a full fast scrub costs ~96 React renders spread over the
 * whole segment instead of one per frame; the interfaces own their own smooth
 * motion through CSS transitions and the remaining continuous ramps.
 */
const PROGRESS_STEPS = 96;

const applyHeroFade = (node, value) => {
  if (!node) return;
  node.style.opacity = String(value);
  node.style.transform = `translate3d(0, ${(1 - value) * -34}px, 0)`;
  node.style.visibility = value < 0.02 ? 'hidden' : 'visible';
};

const CinematicStage = ({ tier = 'desktop', heroRef, onCanvasReady, onCanvasError }) => {
  const overlayRef = useRef(null);
  const layerRef = useRef(null);
  const lastKey = useRef('none');
  const lastStep = useRef(-1);
  const renderFlag = useRef(true);

  const [active, setActive] = useState('none');
  const [progress, setProgress] = useState(0);
  const [rendering, setRendering] = useState(true);

  const mobile = tier === 'mobile';

  /* One plain rAF for everything that is not itself a Three.js update: the
     pointer dolly, the two DOM fades, and the quantised showcase channel.
     It keeps running while the Canvas is parked, which is what lets the
     interface shrink back into the device and wake the renderer again. */
  useEffect(() => {
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (event) => {
      pointer.targetX = event.clientX / window.innerWidth - 0.5;
      pointer.targetY = 0.5 - event.clientY / window.innerHeight;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let frame = 0;
    const tick = () => {
      pointer.x += (pointer.targetX - pointer.x) * 0.055;
      pointer.y += (pointer.targetY - pointer.y) * 0.055;
      cinema.pointer.x = pointer.x;
      cinema.pointer.y = pointer.y;

      applyHeroFade(heroRef?.current, cinema.heroFade);

      const layer = layerRef.current;
      if (layer) layer.style.opacity = String(cinema.stageFade);

      const key = cinema.uiZoom > 0.0005 ? cinema.uiKey : 'none';
      if (key !== lastKey.current) {
        lastKey.current = key;
        lastStep.current = -1;
        setActive(key);
      } else if (key !== 'none') {
        const step = Math.round(cinema.uiProgress * PROGRESS_STEPS);
        if (step !== lastStep.current) {
          lastStep.current = step;
          setProgress(step / PROGRESS_STEPS);
        }
      }

      /* Past 0.985 the interface is pixel-aligned over the whole viewport, so
         the frame behind it can never be seen — stop paying for it. */
      const shouldRender = cinema.uiZoom < 0.985;
      if (shouldRender !== renderFlag.current) {
        renderFlag.current = shouldRender;
        setRendering(shouldRender);
      }

      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [heroRef]);

  const Showcase = active === 'none' ? null : SHOWCASES[active];

  return (
    <>
      <div ref={layerRef} className="sf-canvas-layer" aria-hidden="true">
        <Canvas
          dpr={mobile ? [1, 1.3] : [1, 2]}
          shadows={!mobile}
          frameloop={rendering ? 'always' : 'never'}
          camera={{ position: [3.6, 15.4, 41], fov: 38, near: 0.1, far: 260 }}
          gl={{
            antialias: !mobile,
            alpha: false,
            stencil: false,
            depth: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.setClearColor('#080F1E', 1);
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.06;
            /* A lost context is the one failure a WebGL page cannot scrub past;
               the landing swaps to its static presentation instead of freezing. */
            gl.domElement.addEventListener(
              'webglcontextlost',
              (event) => {
                event.preventDefault();
                onCanvasError?.();
              },
              { once: true },
            );
            onCanvasReady?.();
          }}
        >
          {/* Subscription order is choreography: the rig writes the camera,
              the world reads it, the projection driver then converts the
              finished matrix into CSS pixels. */}
          <CameraRig />
          <SceneRoot quality={tier} shadows={!mobile} />
          <ScreenProjection overlayRef={overlayRef} flat={mobile} />
        </Canvas>
      </div>

      <div
        ref={overlayRef}
        className="sf-screen-overlay"
        style={{ opacity: 0 }}
        role="region"
        aria-label="Sufinex product interface preview"
        aria-hidden={active === 'none'}
      >
        {Showcase ? <Showcase progress={progress} /> : null}
      </div>
    </>
  );
};

export default CinematicStage;
