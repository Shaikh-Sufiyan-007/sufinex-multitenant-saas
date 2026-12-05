import * as THREE from 'three';
import { TERMINAL_COMMANDS, TOP_FLOOR_Y } from '../../config/scenes';

/**
 * Renders the SUFINEX terminal UI directly onto a 1024x640 CanvasTexture
 * mapped onto the Tenant's 3D laptop screen mesh.
 */
function createLaptopTerminalScreen() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const material = new THREE.MeshStandardMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.92,
    roughness: 0.28,
    metalness: 0.05,
  });

  // Precompute total character count across all verified terminal blocks
  const blockLengths = TERMINAL_COMMANDS.map(
    (b) => b.cmd.length + b.title.length + b.points.reduce((acc, p) => acc + p.length, 0)
  );
  const totalChars = blockLengths.reduce((a, b) => a + b, 0);

  let lastDrawKey = '';

  function wrapText(text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  }

  function render(progress, time, reducedMotion) {
    // Start typing once camera reaches laptop focus (0.66..0.90)
    const focusT = THREE.MathUtils.clamp((progress - 0.66) / 0.23, 0, 1);
    const charCount = reducedMotion
      ? totalChars
      : progress < 0.64
      ? 0
      : Math.floor(focusT * totalChars);
    const cursorOn = !reducedMotion && Math.floor(time * 2.2) % 2 === 0;
    const drawKey = `${charCount}:${cursorOn ? 1 : 0}:${progress < 0.64 ? 0 : 1}`;
    if (drawKey === lastDrawKey) return;
    lastDrawKey = drawKey;

    // Dark terminal backdrop
    ctx.fillStyle = '#08110C';
    ctx.fillRect(0, 0, 1024, 640);

    // Subtle scanline / grid accent
    ctx.strokeStyle = 'rgba(120, 190, 75, 0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 1004, 620);

    // Window header bar
    ctx.fillStyle = '#101C15';
    ctx.fillRect(12, 12, 1000, 48);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(12, 60, 1000, 2);

    // Window dots (oak, grass, sky-blue)
    const dots = ['#B98550', '#78BE4B', '#59BCEB'];
    dots.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(36 + i * 24, 36, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#B9C7D9';
    ctx.font = '600 18px Consolas, "Courier New", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('tenant@sufinex:~/workspace', 118, 36);

    // ACTIVE badge
    ctx.fillStyle = 'rgba(120, 190, 75, 0.16)';
    ctx.fillRect(896, 21, 98, 30);
    ctx.strokeStyle = 'rgba(120, 190, 75, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(896, 21, 98, 30);
    ctx.fillStyle = '#78BE4B';
    ctx.font = 'bold 15px Consolas, "Courier New", monospace';
    ctx.fillText('ACTIVE', 918, 37);

    let y = 92;
    ctx.textBaseline = 'top';

    if (charCount === 0) {
      ctx.fillStyle = '#59BCEB';
      ctx.font = '600 22px Consolas, "Courier New", monospace';
      ctx.fillText('$', 32, y);
      ctx.fillStyle = '#78BE4B';
      ctx.fillText('sufinex --workspace ready', 56, y);
      if (cursorOn) {
        ctx.fillStyle = '#78BE4B';
        ctx.fillRect(396, y + 2, 13, 22);
      }
      ctx.fillStyle = '#9FB3A4';
      ctx.font = '18px Consolas, "Courier New", monospace';
      ctx.fillText('Multi-tenant SaaS workspace initialized. Scroll to inspect capabilities...', 32, y + 40);
      texture.needsUpdate = true;
      return;
    }

    // Determine visible blocks (show the most recent 3 blocks that fit comfortably without crowding)
    let budget = charCount;
    const renderedBlocks = [];
    for (let i = 0; i < TERMINAL_COMMANDS.length; i += 1) {
      if (budget <= 0 && i > 0) break;
      const b = TERMINAL_COMMANDS[i];
      const cmd = b.cmd.slice(0, Math.max(0, budget));
      budget -= b.cmd.length;
      const title = budget > 0 ? b.title.slice(0, budget) : '';
      budget -= b.title.length;
      const pts = b.points.map((p) => {
        const s = budget > 0 ? p.slice(0, budget) : '';
        budget -= p.length;
        return s;
      });
      renderedBlocks.push({ cmd, title, pts, isTyping: budget <= 0 });
    }

    const visibleBlocks = renderedBlocks.slice(-3);

    visibleBlocks.forEach((blk, bIdx) => {
      const isLastBlock = bIdx === visibleBlocks.length - 1;
      ctx.font = '600 20px Consolas, "Courier New", monospace';
      ctx.fillStyle = '#59BCEB';
      ctx.fillText('$', 32, y);
      ctx.fillStyle = '#78BE4B';
      ctx.fillText(blk.cmd, 54, y);
      if (isLastBlock && !blk.title && cursorOn) {
        const w = ctx.measureText(blk.cmd).width;
        ctx.fillRect(58 + w, y + 1, 12, 20);
      }
      y += 28;

      if (blk.title) {
        ctx.font = 'bold 20px Consolas, "Courier New", monospace';
        ctx.fillStyle = '#59BCEB';
        ctx.fillText(`> ${blk.title}`, 48, y);
        y += 28;
      }

      ctx.font = '18px Consolas, "Courier New", monospace';
      blk.pts.forEach((pt, pIdx) => {
        if (!pt) return;
        ctx.fillStyle = '#36A66B';
        ctx.fillText('✓', 56, y);
        ctx.fillStyle = '#E2ECE4';
        const wrapped = wrapText(pt, 900);
        wrapped.forEach((line, lIdx) => {
          ctx.fillText(line, 80, y);
          const isCursorLine =
            isLastBlock &&
            pIdx === blk.pts.filter(Boolean).length - 1 &&
            lIdx === wrapped.length - 1 &&
            cursorOn;
          if (isCursorLine) {
            const lw = ctx.measureText(line).width;
            ctx.fillStyle = '#78BE4B';
            ctx.fillRect(84 + lw, y + 1, 11, 18);
          }
          y += 24;
        });
      });

      y += 14;
    });

    texture.needsUpdate = true;
  }

  function dispose() {
    texture.dispose();
    material.dispose();
  }

  return { material, render, dispose };
}

/**
 * Builds the top-floor executive boardroom visible through the facade and entered
 * smoothly in Scene 06 via sliding glass panels.
 * Includes the long conference table, 5 chairs, angled laptops, desk props,
 * SUFINEX wall emblem, abstract brand wall screens, ceiling light panels, and city skyline.
 */
export function createTopFloorOffice({ glbOffice, materials, deviceTier, topFloorY = TOP_FLOOR_Y }) {
  const root = new THREE.Group();
  root.name = 'top_floor_office';
  root.position.set(0, topFloorY, 0);

  const isMobile = deviceTier === 'mobile';
  const roomW = 15.6;
  const roomH = 3.2;
  const roomD = 7.8;

  // Floor, ceiling, and rear/side architectural walls
  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.16, roomD), materials.concrete);
  floorMesh.position.set(0, 0.08, 0);
  floorMesh.receiveShadow = !isMobile;
  root.add(floorMesh);

  // Plush dark executive rug under the conference table
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(11.8, 0.04, 4.4),
    new THREE.MeshStandardMaterial({ color: 0x1e3048, roughness: 0.92 })
  );
  rug.position.set(0, 0.17, -0.2);
  root.add(rug);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.18, roomD), materials.quartz);
  ceiling.position.set(0, roomH, 0);
  root.add(ceiling);

  // Two emissive ceiling light panels
  const ceilingLightMat = new THREE.MeshStandardMaterial({
    color: 0xf4f9ff,
    emissive: 0xffe4b8,
    emissiveIntensity: 1.15,
    roughness: 0.25,
  });
  for (const cx of [-3.6, 3.6]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.08, 1.8), ceilingLightMat);
    panel.position.set(cx, roomH - 0.11, -0.1);
    root.add(panel);
  }

  // Side walls with window openings & back wall with skyline glass view
  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(3.2, roomH, 0.22), materials.concrete);
  backWallLeft.position.set(-6.2, roomH / 2, -roomD / 2);
  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(3.2, roomH, 0.22), materials.concrete);
  backWallRight.position.set(6.2, roomH / 2, -roomD / 2);
  const backCenterPillar = new THREE.Mesh(new THREE.BoxGeometry(2.8, roomH, 0.24), materials.darkMetal);
  backCenterPillar.position.set(0, roomH / 2, -roomD / 2);
  const backGlass = new THREE.Mesh(new THREE.BoxGeometry(9.2, roomH - 0.5, 0.08), materials.glassClear);
  backGlass.position.set(0, roomH / 2, -roomD / 2);
  root.add(backWallLeft, backWallRight, backCenterPillar, backGlass);

  // SUFINEX Wall Logo centered behind the Tenant
  const wallLogo = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.62, 0.12), materials.brandSign);
  wallLogo.position.set(0, 2.38, -roomD / 2 + 0.16);
  root.add(wallLogo);

  // Two wall-mounted abstract brand screens (left and right of Tenant)
  const wallScreenL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 0.08), materials.peerScreen);
  wallScreenL.position.set(-5.9, 2.05, -roomD / 2 + 0.16);
  const wallScreenR = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.95, 0.08), materials.devScreen);
  wallScreenR.position.set(5.9, 2.05, -roomD / 2 + 0.16);
  root.add(wallScreenL, wallScreenR);

  // Framed wall art / shelves on side walls
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, roomH, roomD), materials.concrete);
    sideWall.position.set(sx * (roomW / 2), roomH / 2, 0);
    root.add(sideWall);

    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 2.8), materials.wood);
    shelf.position.set(sx * (roomW / 2 - 0.3), 1.65, -0.8);
    root.add(shelf);
  }

  // Sliding front glass doors (retract horizontally as camera enters in Scene 06)
  const doorLeft = new THREE.Mesh(new THREE.BoxGeometry(roomW / 2 - 0.2, roomH - 0.2, 0.12), materials.glassFrosted);
  doorLeft.position.set(-roomW / 4, roomH / 2, roomD / 2);
  const doorRight = new THREE.Mesh(new THREE.BoxGeometry(roomW / 2 - 0.2, roomH - 0.2, 0.12), materials.glassFrosted);
  doorRight.position.set(roomW / 4, roomH / 2, roomD / 2);
  root.add(doorLeft, doorRight);

  // Blocky city skyline visible outside the rear windows
  const skyline = new THREE.Group();
  skyline.name = 'skyline';
  const skylineMat = new THREE.MeshStandardMaterial({ color: 0x15253b, roughness: 0.85 });
  const skylineLitMat = new THREE.MeshStandardMaterial({
    color: 0x43b9ff,
    emissive: 0x176bff,
    emissiveIntensity: 0.7,
  });
  const towerSpecs = [
    [-16, -18, 4, 14, 4],
    [-9, -22, 5, 19, 5],
    [-2, -25, 4.5, 16, 4.5],
    [6, -21, 5.2, 21, 5],
    [14, -19, 4.2, 15, 4.2],
  ];
  towerSpecs.forEach(([tx, tz, tw, th, td], idx) => {
    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(tw, th, td), skylineMat);
    tMesh.position.set(tx, -8 + th / 2, tz);
    skyline.add(tMesh);
    const topStrip = new THREE.Mesh(new THREE.BoxGeometry(tw * 0.7, 0.25, td * 0.7), skylineLitMat);
    topStrip.position.set(tx, -8 + th + 0.2, tz);
    skyline.add(topStrip);
  });
  root.add(skyline);

  // Furniture container (hydrated from office-interior.glb or procedural fallback)
  const furnitureGroup = new THREE.Group();
  furnitureGroup.position.set(0, 0.18, 0);
  root.add(furnitureGroup);

  let tenantScreenMesh = null;
  const terminalScreen = createLaptopTerminalScreen();

  function hydrateFurniture(glbScene) {
    while (furnitureGroup.children.length > 0) {
      furnitureGroup.remove(furnitureGroup.children[0]);
    }
    tenantScreenMesh = null;

    if (glbScene) {
      glbScene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = !isMobile;
          child.receiveShadow = !isMobile;
          if (child.name === 'conf_table_top') {
            child.material = materials.wood;
          } else if (child.name === 'laptop_tenant') {
            // Angle the Tenant's laptop cleanly toward the camera for clear reading
            child.rotation.y = 0.22;
          } else if (child.name === 'laptop_screen_tenant') {
            child.material = terminalScreen.material;
            tenantScreenMesh = child;
          } else if (child.name.startsWith('laptop_screen_')) {
            child.material = materials.peerScreen;
          } else if (child.name.includes('plant_leaf')) {
            child.material = materials.foliage;
          }
        }
      });
      furnitureGroup.add(glbScene);
    } else {
      // Procedural fallback if GLB failed or timed out
      const table = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.24, 2.6), materials.wood);
      table.position.set(0, 0.95, 0.3);
      furnitureGroup.add(table);

      const seatXs = [-3.8, -1.9, 0, 1.9, 3.8];
      seatXs.forEach((sx, idx) => {
        const isTenant = idx === 2;
        const lid = new THREE.Mesh(
          new THREE.BoxGeometry(0.64, 0.38, 0.03),
          isTenant ? terminalScreen.material : materials.peerScreen
        );
        lid.position.set(sx, 1.32, 0.08);
        lid.rotation.y = isTenant ? 0.22 : (idx < 2 ? 1 : -1) * 0.45;
        furnitureGroup.add(lid);
        if (isTenant) tenantScreenMesh = lid;
      });
    }
  }

  // Initialize with procedural fallback immediately, then swap cleanly when lazy GLB finishes
  hydrateFurniture(glbOffice);

  // Warm overhead + soft front fill interior lights so the top floor, employees, and furniture are always clearly lit
  const roomLight = new THREE.PointLight(0xffe6bf, 22, 26, 1.4);
  roomLight.position.set(0, 2.75, 0.4);
  const frontFillLight = new THREE.PointLight(0xdff1ff, 12, 22, 1.4);
  frontFillLight.position.set(0, 2.35, 3.2);
  root.add(roomLight, frontFillLight);

  const cornerA = new THREE.Vector3();
  const cornerB = new THREE.Vector3();
  const cornerC = new THREE.Vector3();
  const cornerD = new THREE.Vector3();

  function update({ progress, time = 0, reducedMotion = false }) {
    // Scene 06 (0.32..0.46): retract glass doors smoothly so camera glides inside cleanly
    const enterT = THREE.MathUtils.clamp((progress - 0.34) / 0.09, 0, 1);
    const doorOffset = enterT * 5.2;
    doorLeft.position.x = -roomW / 4 - doorOffset;
    doorRight.position.x = roomW / 4 + doorOffset;
    doorLeft.visible = enterT < 0.98;
    doorRight.visible = enterT < 0.98;

    // Warm, well-lit office interior throughout (never turns dark or black)
    const interiorOn = THREE.MathUtils.clamp((progress - 0.22) / 0.14, 0, 1);
    ceilingLightMat.emissiveIntensity = 1.25;
    roomLight.intensity = 22 + interiorOn * 12;
    frontFillLight.intensity = 10 + interiorOn * 6;

    terminalScreen.render(progress, time, reducedMotion);
  }

  /**
   * Computes the exact 2D bounding box of the Tenant's laptop screen in viewport pixels
   * for Scene 08 terminal overlay framing and Scene 09 FLIP expansion.
   */
  function getTenantScreenRect(camera, viewportW, viewportH) {
    if (!tenantScreenMesh) {
      return {
        left: viewportW * 0.34,
        top: viewportH * 0.32,
        width: viewportW * 0.32,
        height: viewportH * 0.34,
      };
    }

    tenantScreenMesh.updateWorldMatrix(true, false);
    const geom = tenantScreenMesh.geometry;
    if (!geom.boundingBox) geom.computeBoundingBox();
    const bb = geom.boundingBox;

    const corners = [
      cornerA.set(bb.min.x, bb.min.y, bb.max.z),
      cornerB.set(bb.max.x, bb.min.y, bb.max.z),
      cornerC.set(bb.min.x, bb.max.y, bb.max.z),
      cornerD.set(bb.max.x, bb.max.y, bb.max.z),
    ];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    for (const c of corners) {
      c.applyMatrix4(tenantScreenMesh.matrixWorld).project(camera);
      const sx = (c.x * 0.5 + 0.5) * viewportW;
      const sy = (-c.y * 0.5 + 0.5) * viewportH;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }

    return {
      left: Math.max(0, minX),
      top: Math.max(0, minY),
      width: Math.max(40, Math.min(viewportW, maxX - minX)),
      height: Math.max(30, Math.min(viewportH, maxY - minY)),
    };
  }

  function dispose() {
    terminalScreen.dispose();
    rug.geometry.dispose();
    rug.material.dispose();
    ceilingLightMat.dispose();
    skylineMat.dispose();
    skylineLitMat.dispose();
  }

  return {
    root,
    hydrateFurniture,
    update,
    getTenantScreenRect,
    dispose,
  };
}
