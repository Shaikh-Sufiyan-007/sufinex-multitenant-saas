import * as THREE from 'three';

/* All textures are generated at runtime. No model files, no CDN assets — so
   nothing can 404 and there are no licences to track. */

const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
};

const finish = (c, { repeat = [1, 1], srgb = true } = {}) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

/**
 * Glass envelope for one storey: dark panels, silver mullions, a scatter of lit
 * interiors. Colour and emissive come from the same layout so windows line up.
 * Power-of-two canvas keeps mipmapping + RepeatWrapping valid on WebGL1.
 */
export function makeFacadeMaps(cols, seed = 7) {
  const W = 1024;
  const H = 128;
  const [cc, g] = canvas(W, H);
  const [ec, e] = canvas(W, H);

  g.fillStyle = '#0A1424';
  g.fillRect(0, 0, W, H);
  e.fillStyle = '#000000';
  e.fillRect(0, 0, W, H);

  const pad = 0.1;
  /* Two bands per storey: a fixed upper light and a lower one that can actually
     be lit from inside. A single full-height pane reads as a blue slab. */
  const rows = 2;
  const u = W / cols;
  const v = H / rows;
  let r = seed;
  const rand = () => {
    r = (r * 16807) % 2147483647;
    return r / 2147483647;
  };

  for (let cx = 0; cx < cols; cx += 1) {
    for (let ry = 0; ry < rows; ry += 1) {
      const x = cx * u + u * pad;
      const y = ry * v + v * pad;
      const w = u * (1 - pad * 2);
      const h = v * (1 - pad * 2);

      const sheen = g.createLinearGradient(x, y, x + w, y + h);
      sheen.addColorStop(0, 'rgba(30,54,88,0.92)');
      sheen.addColorStop(0.55, 'rgba(12,24,42,0.96)');
      sheen.addColorStop(1, 'rgba(41,70,112,0.88)');
      g.fillStyle = sheen;
      g.fillRect(x, y, w, h);

      if (ry === 0) continue;

      const lit = rand();
      if (lit > 0.58) {
        const warm = rand() > 0.42;
        const a = 0.26 + rand() * 0.4;
        e.fillStyle = warm
          ? `rgba(232,240,250,${a})`
          : `rgba(110,178,255,${a * 0.8})`;
        /* Interior light pools at the head height of the room below, which is
           what makes a real tower read as occupied rather than decorated. */
        const lh = h * (0.4 + rand() * 0.5);
        e.fillRect(x, y + (h - lh), w, lh);
      }
    }
  }

  // Mullions / structural grid over both maps so the geometry stays aligned.
  [g, e].forEach((ctx, i) => {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = i === 0 ? 'rgba(150,168,192,0.34)' : 'rgba(0,0,0,0)';
    ctx.lineWidth = 1.4;
    for (let cx = 0; cx <= cols; cx += 1) {
      ctx.beginPath();
      ctx.moveTo(cx * u, 0);
      ctx.lineTo(cx * u, H);
      ctx.stroke();
    }
    for (let ry = 0; ry <= rows; ry += 1) {
      ctx.beginPath();
      ctx.moveTo(0, ry * v);
      ctx.lineTo(W, ry * v);
      ctx.stroke();
    }
  });

  return { map: finish(cc), emissiveMap: finish(ec) };
}

/** 360° night skyline seen through the glass. */
export function makeCityTexture() {
  const [c, g] = canvas(2048, 512);
  const sky = g.createLinearGradient(0, 0, 0, 512);
  sky.addColorStop(0, '#050A16');
  sky.addColorStop(0.52, '#0A172C');
  sky.addColorStop(0.74, '#14263F');
  sky.addColorStop(1, '#08101F');
  g.fillStyle = sky;
  g.fillRect(0, 0, 2048, 512);

  let r = 91;
  const rand = () => {
    r = (r * 48271) % 2147483647;
    return r / 2147483647;
  };

  for (let layer = 0; layer < 3; layer += 1) {
    const baseY = 300 + layer * 52;
    const shade = ['#0B1524', '#0E1A2C', '#122038'][layer];
    let x = -40;
    while (x < 2080) {
      const w = 26 + rand() * 74;
      const h = (60 + rand() * (150 - layer * 34)) * (1 - layer * 0.18);
      g.fillStyle = shade;
      g.fillRect(x, baseY - h, w, h + 210);

      if (layer < 2) {
        for (let wy = baseY - h + 10; wy < baseY - 6; wy += 11) {
          for (let wx = x + 5; wx < x + w - 5; wx += 9) {
            if (rand() > 0.72) {
              g.fillStyle = rand() > 0.5 ? 'rgba(120,190,255,0.5)' : 'rgba(236,240,246,0.42)';
              g.fillRect(wx, wy, 3, 4);
            }
          }
        }
      }
      x += w + 8 + rand() * 26;
    }
  }

  // Cold haze at the horizon line.
  const haze = g.createLinearGradient(0, 250, 0, 420);
  haze.addColorStop(0, 'rgba(23,107,255,0)');
  haze.addColorStop(1, 'rgba(23,107,255,0.16)');
  g.fillStyle = haze;
  g.fillRect(0, 250, 2048, 170);

  return finish(c);
}

/**
 * Placeholder UI glow for a screen before the DOM showcase takes over.
 * Deliberately abstract — the readable interface is real DOM, not a bitmap.
 */
export function makeScreenGlowTexture(variant = 'cool') {
  const [c, g] = canvas(512, 320);
  g.fillStyle = '#080F1E';
  g.fillRect(0, 0, 512, 320);

  const accent = variant === 'warm' ? '#43B9FF' : '#176BFF';
  g.fillStyle = 'rgba(12,23,40,0.96)';
  g.fillRect(0, 0, 108, 320);
  g.fillStyle = accent;
  g.fillRect(0, 0, 3, 320);

  for (let i = 0; i < 7; i += 1) {
    g.fillStyle = i === 1 ? 'rgba(67,185,255,0.5)' : 'rgba(185,199,217,0.16)';
    g.fillRect(18, 28 + i * 30, 74 - (i % 3) * 14, 7);
  }

  const card = (x, y, w, h, active) => {
    g.fillStyle = active ? 'rgba(23,107,255,0.2)' : 'rgba(16,29,51,0.92)';
    g.fillRect(x, y, w, h);
    g.strokeStyle = active ? 'rgba(67,185,255,0.55)' : 'rgba(185,199,217,0.16)';
    g.lineWidth = 1;
    g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  };

  card(130, 26, 112, 62, true);
  card(252, 26, 112, 62, false);
  card(374, 26, 112, 62, false);
  card(130, 104, 356, 122, false);
  card(130, 240, 172, 58, false);
  card(314, 240, 172, 58, true);

  g.fillStyle = 'rgba(67,185,255,0.65)';
  for (let i = 0; i < 5; i += 1) g.fillRect(146, 190 - i * 16, 324, 3);

  return finish(c);
}

export const SKIN_TONES = ['#E8C4A2', '#D2A57F', '#B8845C', '#8A5C3B', '#F0D2B6'];
export const HAIR_TONES = ['#3A3A3E', '#6E6E76', '#2A2118', '#4A3B2C', '#1E1B1B'];

/** Reused so the renderer can batch and so we never leak duplicates. */
export function createSharedMaterials() {
  const std = (opts) => new THREE.MeshStandardMaterial(opts);

  return {
    frame: std({ color: '#0B1526', roughness: 0.52, metalness: 0.72 }),
    silver: std({ color: '#9FB0C6', roughness: 0.3, metalness: 0.86 }),
    slab: std({ color: '#0D1A2E', roughness: 0.85, metalness: 0.1 }),
    floorWood: std({ color: '#5A4535', roughness: 0.62, metalness: 0.04 }),
    carpet: std({ color: '#16243C', roughness: 0.95, metalness: 0 }),
    wall: std({ color: '#101D33', roughness: 0.9, metalness: 0.02 }),
    fabricDark: std({ color: '#1A2A45', roughness: 0.94, metalness: 0 }),
    fabricMesh: std({ color: '#243350', roughness: 0.88, metalness: 0.04 }),
    plastic: std({ color: '#20262F', roughness: 0.44, metalness: 0.32 }),
    metalDark: std({ color: '#313B48', roughness: 0.38, metalness: 0.9 }),
    white: std({ color: '#EDF2F9', roughness: 0.6, metalness: 0.05 }),
    paper: std({ color: '#DCE3EC', roughness: 0.92, metalness: 0 }),
    plant: std({ color: '#28503C', roughness: 0.8, metalness: 0 }),
    glassPartition: std({
      color: '#1B3350',
      roughness: 0.06,
      metalness: 0.2,
      transparent: true,
      opacity: 0.22,
    }),
  };
}
