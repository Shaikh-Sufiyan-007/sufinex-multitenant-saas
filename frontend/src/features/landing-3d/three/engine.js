import * as THREE from 'three';
import gsap from 'gsap';
import { TOP_FLOOR_Y } from '../config/scenes';
import { createMaterialRegistry } from './materials';
import { createCameraRig } from './cameraRig';
import { createBuildingWorld } from './building/createBuildingWorld';
import { createTopFloorOffice } from './office/createTopFloorOffice';
import { createCharacters } from './characters/createCharacters';

const COLOR_INTRO_SKY = new THREE.Color(0x8bc5ef);
const COLOR_HERO_SKY = new THREE.Color(0x1a3b61);
const COLOR_DUSK_SKY = new THREE.Color(0x152c4a);
const COLOR_INTERIOR_BG = new THREE.Color(0x112540);

/**
 * Creates the single persistent Three.js WebGLRenderer, Scene, and Camera.
 * Driven by gsap.ticker, pauses when hidden or off-screen, adapts pixelRatio
 * if FPS drops, and exposes clean disposal on unmount or route handoff.
 */
export function createLandingEngine(
  container,
  { deviceTier = 'desktop', reducedMotion = false, initialAssets = {}, onContextLost, onQualityStepDown, onFootstep } = {}
) {
  const isMobile = deviceTier === 'mobile';
  const scene = new THREE.Scene();
  scene.background = COLOR_INTRO_SKY.clone();
  scene.fog = new THREE.Fog(0x132842, 32, 115);

  const camera = new THREE.PerspectiveCamera(isMobile ? 44 : 40, 1, 0.1, 160);
  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    alpha: false,
    powerPreference: 'high-performance',
  });

  let maxDpr = isMobile ? 1.35 : 2;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  container.appendChild(renderer.domElement);

  // Lighting rig (at most 3 real lights; shadows only on desktop/tablet key light)
  const hemiLight = new THREE.HemisphereLight(0xd7ecff, 0x0b1526, 1.35);
  const keyLight = new THREE.DirectionalLight(0xffe1ba, 2.0);
  keyLight.position.set(-14, 24, 18);
  keyLight.castShadow = !isMobile;
  if (keyLight.castShadow) {
    keyLight.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 70;
    keyLight.shadow.camera.left = -22;
    keyLight.shadow.camera.right = 22;
    keyLight.shadow.camera.top = 24;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
  }
  const rimLight = new THREE.DirectionalLight(0x43b9ff, 0.75);
  rimLight.position.set(16, 14, -10);
  scene.add(hemiLight, keyLight, rimLight);

  const materials = createMaterialRegistry();
  const cameraRig = createCameraRig();

  const buildingWorld = createBuildingWorld({
    glbBuilding: initialAssets.buildingShell || null,
    materials,
    deviceTier,
  });
  scene.add(buildingWorld.root);

  const topFloorOffice = createTopFloorOffice({
    glbOffice: initialAssets.officeInterior || null,
    materials,
    deviceTier,
    topFloorY: buildingWorld.topFloorY,
  });
  scene.add(topFloorOffice.root);

  const characters = createCharacters({
    glbIntroHost: initialAssets.introHost || null,
    glbTeam: initialAssets.charactersTeam || null,
    materials,
    topFloorY: buildingWorld.topFloorY,
    onFootstep,
  });
  scene.add(characters.root);

  // Shared plain-JS animation state written by GSAP / React refs without triggering re-renders
  const state = {
    mode: 'intro', // 'intro' | 'hero-reveal' | 'scroll'
    progress: 0,
    pointerX: 0,
    pointerY: 0,
    introAnim: {
      active: true,
      stage: 'idle',
      xRatio: 0,
      facingY: 0,
      wavePhase: 0,
      openHandAmount: 0,
      walkCycle: 0,
      grabStretch: 0,
      pullEdgeRatio: 1,
      websiteEnterProgress: 0,
    },
  };

  let viewportW = 1;
  let viewportH = 1;
  let isVisible = true;
  let isHidden = document.hidden;
  let disposed = false;
  let firstFrame = true;
  let lazyHydrated = Boolean(initialAssets.officeInterior || initialAssets.charactersTeam);

  // Adaptive quality tracking
  let slowFrames = 0;
  let qualityReduced = false;

  const resize = () => {
    if (disposed) return;
    const rect = container.getBoundingClientRect();
    viewportW = Math.max(1, Math.round(rect.width));
    viewportH = Math.max(1, Math.round(rect.height));
    camera.aspect = viewportW / viewportH;
    camera.updateProjectionMatrix();
    renderer.setSize(viewportW, viewportH, false);
  };
  resize();

  let resizeTimer = 0;
  const handleResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 90);
  };
  window.addEventListener('resize', handleResize);

  const handleVisibility = () => {
    isHidden = document.hidden;
  };
  document.addEventListener('visibilitychange', handleVisibility);

  let intersectionObserver = null;
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          isVisible = entries[0].isIntersecting;
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);
  }

  const handleContextLost = (event) => {
    event.preventDefault();
    onContextLost?.();
  };
  renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

  const topFloorOffset = buildingWorld.topFloorY - TOP_FLOOR_Y;
  let lastRenderTime = performance.now();

  const tick = (gsapTime) => {
    if (disposed || isHidden || !isVisible) {
      lastRenderTime = performance.now();
      return;
    }

    const now = performance.now();
    const dtMs = now - lastRenderTime;
    lastRenderTime = now;

    // Step down quality if sustained frame times exceed ~36ms (~28 FPS)
    if (!qualityReduced && dtMs > 36 && dtMs < 250) {
      slowFrames += 1;
      if (slowFrames > 28) {
        qualityReduced = true;
        maxDpr = Math.min(maxDpr, 1.15);
        renderer.setPixelRatio(maxDpr);
        renderer.shadowMap.enabled = false;
        keyLight.castShadow = false;
        onQualityStepDown?.();
      }
    } else if (dtMs <= 28) {
      slowFrames = Math.max(0, slowFrames - 1);
    }

    const time = gsapTime;
    const isIntroMode = state.mode === 'intro';
    const isHeroReveal = state.mode === 'hero-reveal';
    const progress = state.progress;

    // Update sky & mood lighting smoothly — keep ambient light generous so floors never turn black
    if (isIntroMode) {
      scene.background.copy(COLOR_INTRO_SKY);
      scene.fog.color.copy(COLOR_INTRO_SKY);
      scene.fog.near = 40;
      scene.fog.far = 140;
      hemiLight.intensity = 1.65;
      keyLight.intensity = 1.95;
      rimLight.intensity = 0.55;
    } else {
      const lightsT = THREE.MathUtils.clamp((progress - 0.1) / 0.2, 0, 1);
      const insideT = THREE.MathUtils.clamp((progress - 0.34) / 0.12, 0, 1);
      scene.background.copy(COLOR_HERO_SKY).lerp(COLOR_DUSK_SKY, lightsT).lerp(COLOR_INTERIOR_BG, insideT);
      scene.fog.color.copy(scene.background);
      scene.fog.near = THREE.MathUtils.lerp(38, 28, insideT);
      scene.fog.far = THREE.MathUtils.lerp(125, 90, insideT);

      hemiLight.intensity = THREE.MathUtils.lerp(1.48, 1.38, lightsT) + insideT * 0.2;
      keyLight.intensity = THREE.MathUtils.lerp(2.05, 1.65, lightsT);
      rimLight.intensity = THREE.MathUtils.lerp(0.8, 1.2, lightsT);
    }

    // Update building (gradually pulled into Scene 03 during hero-reveal)
    buildingWorld.update({
      progress,
      time,
      mode: state.mode,
      deviceTier,
      websiteEnterProgress: state.introAnim.websiteEnterProgress,
    });

    topFloorOffice.root.visible = !isIntroMode && !isHeroReveal;
    if (topFloorOffice.root.visible) {
      topFloorOffice.update({ progress, time, reducedMotion });
    }

    cameraRig.update({
      camera,
      progress,
      time,
      deviceTier,
      mode: isIntroMode ? 'intro' : 'scroll',
      pointerX: state.pointerX,
      pointerY: state.pointerY,
      instant: firstFrame,
      topFloorOffset,
    });
    firstFrame = false;

    characters.updateIntroHost(state.introAnim, time, camera);
    characters.updateTeam({ progress, time, mode: state.mode });

    renderer.render(scene, camera);
  };

  gsap.ticker.add(tick);

  function hydrateLazyAssets(assets) {
    if (lazyHydrated || disposed) return;
    if (assets.officeInterior) {
      topFloorOffice.hydrateFurniture(assets.officeInterior);
    }
    if (assets.charactersTeam) {
      characters.hydrateTeam(assets.charactersTeam);
    }
    lazyHydrated = true;
  }

  function setMode(mode) {
    if (state.mode !== mode) {
      state.mode = mode;
      firstFrame = true;
    }
  }

  function getIntroHandScreenPos() {
    return characters.getIntroHandScreenPos(camera, viewportW, viewportH);
  }

  function getTenantAnchorScreenPos() {
    return characters.getTenantAnchorScreenPos(camera, viewportW, viewportH);
  }

  function getTenantScreenRect() {
    return topFloorOffice.getTenantScreenRect(camera, viewportW, viewportH);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    gsap.ticker.remove(tick);
    window.removeEventListener('resize', handleResize);
    window.clearTimeout(resizeTimer);
    document.removeEventListener('visibilitychange', handleVisibility);
    if (intersectionObserver) {
      intersectionObserver.disconnect();
    }
    renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

    buildingWorld.dispose();
    topFloorOffice.dispose();
    characters.dispose();
    materials.dispose();

    scene.traverse((obj) => {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m.dispose());
      }
    });

    renderer.dispose();
    renderer.domElement.remove();
  }

  return {
    state,
    setMode,
    hydrateLazyAssets,
    getIntroHandScreenPos,
    getTenantAnchorScreenPos,
    getTenantScreenRect,
    resize,
    dispose,
  };
}
