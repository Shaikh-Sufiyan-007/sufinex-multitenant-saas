import * as THREE from 'three';

/**
 * Generates crisp pixel-art canvas textures (NearestFilter, no mipmaps)
 * and maintains a shared material registry for the entire 3D world so
 * materials/textures are reused and cleanly disposed on exit.
 */

function makePixelCanvas(size, paintFn) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  paintFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createNoiseBlockTexture(baseHex, accentHex, variance = 14) {
  return makePixelCanvas(16, (ctx, size) => {
    const base = new THREE.Color(baseHex);
    const accent = new THREE.Color(accentHex);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const hash = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const mix = frac > 0.8 ? 0.35 : 0;
        const jitter = ((frac - 0.5) * variance) / 255;
        const r = THREE.MathUtils.clamp(THREE.MathUtils.lerp(base.r, accent.r, mix) + jitter, 0, 1);
        const g = THREE.MathUtils.clamp(THREE.MathUtils.lerp(base.g, accent.g, mix) + jitter, 0, 1);
        const b = THREE.MathUtils.clamp(THREE.MathUtils.lerp(base.b, accent.b, mix) + jitter, 0, 1);
        ctx.fillStyle = `rgb(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });
}

function createBrickTexture(baseHex, mortarHex) {
  return makePixelCanvas(16, (ctx) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = mortarHex;
    ctx.fillRect(0, 0, 16, 1);
    ctx.fillRect(0, 8, 16, 1);
    ctx.fillRect(0, 0, 1, 8);
    ctx.fillRect(8, 8, 1, 8);
  });
}

function createWoodTexture() {
  return makePixelCanvas(16, (ctx) => {
    const tones = ['#73492e', '#694128', '#7d5236', '#5e3922'];
    for (let y = 0; y < 16; y++) {
      ctx.fillStyle = tones[y % tones.length];
      ctx.fillRect(0, y, 16, 1);
    }
    ctx.fillStyle = '#53311c';
    ctx.fillRect(3, 2, 5, 1);
    ctx.fillRect(10, 11, 4, 1);
  });
}

function createBrandSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0c1728';
  ctx.fillRect(0, 0, 512, 128);

  // Subtle voxel border
  ctx.strokeStyle = '#43b9ff';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 120);

  // Brand emblem block
  ctx.fillStyle = '#176bff';
  ctx.fillRect(32, 30, 68, 68);
  ctx.fillStyle = '#43b9ff';
  ctx.fillRect(46, 44, 40, 40);
  ctx.fillStyle = '#f4f7fc';
  ctx.fillRect(58, 56, 16, 16);

  ctx.fillStyle = '#f4f7fc';
  ctx.font = 'bold 54px Geist, Inter, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('SUFINEX', 124, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLaptopScreenTexture(accent = '#176bff') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 160);
  grad.addColorStop(0, '#081223');
  grad.addColorStop(1, '#102544');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 160);

  // Abstract glowing UI blocks + Sufinex brand mark (no fake screenshots)
  ctx.fillStyle = 'rgba(67,185,255,0.12)';
  ctx.fillRect(14, 14, 228, 22);
  ctx.fillStyle = accent;
  ctx.fillRect(22, 19, 14, 12);

  ctx.fillStyle = '#f4f7fc';
  ctx.font = 'bold 16px Geist, Inter, sans-serif';
  ctx.fillText('SUFINEX', 44, 30);

  // Abstract UI glow bars
  ctx.fillStyle = 'rgba(23,107,255,0.35)';
  ctx.fillRect(14, 48, 72, 94);
  ctx.fillStyle = 'rgba(67,185,255,0.22)';
  ctx.fillRect(96, 48, 146, 44);
  ctx.fillStyle = 'rgba(67,185,255,0.16)';
  ctx.fillRect(96, 100, 146, 42);

  ctx.fillStyle = '#43b9ff';
  ctx.fillRect(108, 66, 48, 8);
  ctx.fillRect(108, 118, 86, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMaterialRegistry() {
  const textures = [];
  const materials = [];

  const trackTex = (t) => {
    textures.push(t);
    return t;
  };
  const trackMat = (m) => {
    materials.push(m);
    return m;
  };

  const concreteTex = trackTex(createNoiseBlockTexture(0x2a394e, 0x364963, 16));
  const quartzTex = trackTex(createNoiseBlockTexture(0xd9e3ef, 0xc3d0df, 10));
  const stoneBrickTex = trackTex(createBrickTexture('#3c4a5e', '#263140'));
  const woodTex = trackTex(createWoodTexture());
  const grassTex = trackTex(createNoiseBlockTexture(0x2d6b45, 0x3b8455, 18));
  const foliageTex = trackTex(createNoiseBlockTexture(0x3a8352, 0x4da469, 22));
  const signTex = trackTex(createBrandSignTexture());
  const devScreenTex = trackTex(createLaptopScreenTexture('#176bff'));
  const peerScreenTex = trackTex(createLaptopScreenTexture('#43b9ff'));

  const registry = {
    concrete: trackMat(new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.78, metalness: 0.08 })),
    quartz: trackMat(new THREE.MeshStandardMaterial({ map: quartzTex, roughness: 0.55, metalness: 0.1 })),
    stoneBrick: trackMat(new THREE.MeshStandardMaterial({ map: stoneBrickTex, roughness: 0.85, metalness: 0.05 })),
    darkMetal: trackMat(new THREE.MeshStandardMaterial({ color: 0x161f2d, roughness: 0.45, metalness: 0.55 })),
    wood: trackMat(new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.65, metalness: 0.05 })),
    grass: trackMat(new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9, metalness: 0.0 })),
    foliage: trackMat(new THREE.MeshStandardMaterial({ map: foliageTex, roughness: 0.84, metalness: 0.0 })),
    pathStone: trackMat(new THREE.MeshStandardMaterial({ color: 0x5c6e84, roughness: 0.82 })),
    glassFrosted: trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0x7bc2e8,
        roughness: 0.25,
        metalness: 0.1,
        transparent: true,
        opacity: 0.66,
      })
    ),
    glassClear: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x89d4f7,
        roughness: 0.15,
        metalness: 0.2,
        transparent: true,
        opacity: 0.24,
      })
    ),
    windowLit: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffd28d,
        emissive: 0xffb347,
        emissiveIntensity: 1.55,
        roughness: 0.4,
      })
    ),
    windowDark: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x162b44,
        roughness: 0.35,
        metalness: 0.3,
        transparent: true,
        opacity: 0.78,
      })
    ),
    accentGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x43b9ff,
        emissive: 0x176bff,
        emissiveIntensity: 1.8,
        roughness: 0.3,
      })
    ),
    beaconGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x43b9ff,
        emissive: 0x43b9ff,
        emissiveIntensity: 2.2,
      })
    ),
    lampGlow: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffe4b5,
        emissive: 0xffc66e,
        emissiveIntensity: 0.2,
      })
    ),
    brandSign: trackMat(
      new THREE.MeshStandardMaterial({
        map: signTex,
        emissiveMap: signTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.65,
        roughness: 0.4,
      })
    ),
    devScreen: trackMat(
      new THREE.MeshStandardMaterial({
        map: devScreenTex,
        emissiveMap: devScreenTex,
        emissive: 0xffffff,
        emissiveIntensity: 1.1,
        roughness: 0.25,
      })
    ),
    peerScreen: trackMat(
      new THREE.MeshStandardMaterial({
        map: peerScreenTex,
        emissiveMap: peerScreenTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.8,
        roughness: 0.25,
      })
    ),
    cloud: trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf4f9ff,
        roughness: 0.95,
        transparent: true,
        opacity: 0.88,
      })
    ),
    shadowBlob: trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x06101e,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      })
    ),
    dispose() {
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };

  return registry;
}

