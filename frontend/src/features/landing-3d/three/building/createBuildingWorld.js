import * as THREE from 'three';

/**
 * Builds the Minecraft-style corporate building exterior and recessed, brightly lit
 * office floors beneath the SUFINEX sign so employees, desks, monitors, and chairs
 * remain clearly visible throughout scroll without ever turning black.
 */
export function createBuildingWorld({ glbBuilding, materials, deviceTier }) {
  const root = new THREE.Group();
  root.name = 'building_world';

  const isMobile = deviceTier === 'mobile';
  const floorCount = isMobile ? 5 : 7;
  const floorHeight = 2.7;
  const buildingWidth = 16;
  const buildingDepth = 8.4;
  const totalHeight = floorCount * floorHeight;

  const buildingGroup = new THREE.Group();
  buildingGroup.name = 'corporate_tower';
  root.add(buildingGroup);

  // Recessed rear core (stops below the top floor so topFloorOffice is 100% open & unobstructed!)
  const lowerFloorsHeight = (floorCount - 1) * floorHeight;
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(buildingWidth + 1.4, 0.6, buildingDepth + 1.4),
    materials.stoneBrick
  );
  plinth.position.set(0, 0.3, 0);
  plinth.receiveShadow = true;
  buildingGroup.add(plinth);

  const rearCore = new THREE.Mesh(
    new THREE.BoxGeometry(buildingWidth, lowerFloorsHeight, 5.2),
    materials.concrete
  );
  rearCore.position.set(0, lowerFloorsHeight / 2 + 0.6, -1.6);
  rearCore.castShadow = !isMobile;
  rearCore.receiveShadow = true;
  buildingGroup.add(rearCore);

  // Side facade walls framing the recessed transparent bays (lower floors only)
  for (const sx of [-1, 1]) {
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, lowerFloorsHeight, 3.2),
      materials.concrete
    );
    sideWall.position.set(sx * (buildingWidth / 2 - 0.3), lowerFloorsHeight / 2 + 0.6, 2.6);
    buildingGroup.add(sideWall);
  }

  // Stepped upper crown + quartz floor slabs (topFloorOffice owns the top floor ceiling)
  const crown = new THREE.Mesh(
    new THREE.BoxGeometry(buildingWidth - 3.6, 2.1, buildingDepth - 1.2),
    materials.concrete
  );
  crown.position.set(0, totalHeight + 1.65, -0.2);
  buildingGroup.add(crown);

  for (let f = 0; f < floorCount; f++) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(buildingWidth + 0.4, 0.24, buildingDepth + 0.4),
      materials.quartz
    );
    slab.position.set(0, 0.6 + f * floorHeight, 0);
    buildingGroup.add(slab);
  }

  // Corner pillars
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, totalHeight + 0.6, 0.8),
        materials.darkMetal
      );
      pillar.position.set(sx * (buildingWidth / 2), totalHeight / 2 + 0.6, sz * (buildingDepth / 2));
      buildingGroup.add(pillar);
    }
  }

  // Entrance canopy + rooftop details (solar, antenna, garden, beacon)
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.32, 3.0), materials.quartz);
  canopy.position.set(0, 3.4, buildingDepth / 2 + 1.4);
  const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 3.1), materials.accentGlow);
  canopyTrim.position.set(0, 3.58, buildingDepth / 2 + 1.4);
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.4, 0.22), materials.quartz);
  mast.position.set(0, totalHeight + 4.2, -0.2);
  const roofGarden = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 1.8), materials.foliage);
  roofGarden.position.set(0, totalHeight + 2.9, 1.5);
  buildingGroup.add(canopy, canopyTrim, mast, roofGarden);

  if (glbBuilding) {
    // Keep reference for clean disposal if loaded, while using our clear-cavity facade
    glbBuilding.visible = false;
    buildingGroup.add(glbBuilding);
  }

  // Clear SUFINEX Logo Sign on upper crown + Rooftop beacon
  const signMesh = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.4, 0.26), materials.brandSign);
  signMesh.position.set(0, totalHeight + 1.65, buildingDepth / 2 - 0.55);
  buildingGroup.add(signMesh);

  const beaconMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), materials.beaconGlow);
  beaconMesh.position.set(0, totalHeight + 6.0, -0.2);
  buildingGroup.add(beaconMesh);

  // Exterior entrance lamps
  const exteriorLamps = [];
  for (const lx of [-3.4, 3.4]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.18), materials.darkMetal);
    post.position.set(lx, 1.3, buildingDepth / 2 + 2.2);
    const bulbMat = materials.lampGlow.clone();
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), bulbMat);
    bulb.position.set(lx, 2.72, buildingDepth / 2 + 2.2);
    buildingGroup.add(post, bulb);
    exteriorLamps.push(bulbMat);
  }

  // Ground plane: grass, stone walkway, bollard lights, voxel trees
  const ground = new THREE.Group();
  const lawn = new THREE.Mesh(new THREE.BoxGeometry(56, 0.4, 48), materials.grass);
  lawn.position.set(0, -0.2, 4);
  lawn.receiveShadow = true;
  ground.add(lawn);

  const pathWalk = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 16), materials.pathStone);
  pathWalk.position.set(0, 0.04, buildingDepth / 2 + 7.5);
  pathWalk.receiveShadow = true;
  ground.add(pathWalk);

  const dummy = new THREE.Object3D();
  const bollardMat = materials.lampGlow.clone();
  const bollards = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.55, 0.22), bollardMat, 8);
  for (let i = 0; i < 8; i++) {
    dummy.position.set(i % 2 === 0 ? -3.0 : 3.0, 0.28, buildingDepth / 2 + 3.2 + Math.floor(i / 2) * 3.1);
    dummy.updateMatrix();
    bollards.setMatrixAt(i, dummy.matrix);
  }
  ground.add(bollards);

  const treePositions = isMobile
    ? [[-10.5, 5], [10.5, 5]]
    : [[-11, 4], [-13, 10], [11, 4], [13, 10], [-11, -3], [11, -3]];
  const trunks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.75, 2.2, 0.75), materials.wood, treePositions.length);
  const crowns = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 2.1, 2.3), materials.foliage, treePositions.length);
  treePositions.forEach(([tx, tz], idx) => {
    dummy.position.set(tx, 1.1, tz);
    dummy.updateMatrix();
    trunks.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(tx, 2.9, tz);
    dummy.updateMatrix();
    crowns.setMatrixAt(idx, dummy.matrix);
  });
  ground.add(trunks, crowns);
  buildingGroup.add(ground);

  // Shared materials for clearly visible office floors & seated employees inside the building
  const officeWallMat = new THREE.MeshStandardMaterial({
    color: 0xdbe6f2,
    emissive: 0xffe4be,
    emissiveIntensity: 0.42,
    roughness: 0.7,
  });
  const ceilingStripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff0d4,
    emissiveIntensity: 1.45,
  });
  const employeeSuitMat = new THREE.MeshStandardMaterial({ color: 0x1e3554, roughness: 0.65 });
  const employeeAltMat = new THREE.MeshStandardMaterial({ color: 0x2f684e, roughness: 0.65 });
  const employeeSkinMat = new THREE.MeshStandardMaterial({ color: 0xdca483, roughness: 0.7 });
  const employeeHairMat = new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.8 });

  const floorData = [];
  const frontGlassZ = buildingDepth / 2 + 0.04;

  for (let f = 0; f < floorCount; f++) {
    const yBase = 0.6 + f * floorHeight;
    const isTopFloor = f === floorCount - 1;
    const floorGroup = new THREE.Group();

    const floorGlassMat = materials.glassClear.clone();
    floorGlassMat.opacity = 0.24; // Always crisp & transparent so floors never turn black!

    const floorWallMat = officeWallMat.clone();
    const floorLightMat = ceilingStripMat.clone();
    const sweepMat = new THREE.MeshBasicMaterial({
      color: 0x59bceb,
      transparent: true,
      opacity: 0,
    });

    if (!isTopFloor) {
      // Bright interior back wall + floor carpet strip + ceiling light strip
      const backInteriorWall = new THREE.Mesh(
        new THREE.BoxGeometry(buildingWidth - 1.4, floorHeight - 0.26, 0.14),
        floorWallMat
      );
      backInteriorWall.position.set(0, yBase + floorHeight * 0.5, 1.05);
      floorGroup.add(backInteriorWall);

      const ceilingStrip = new THREE.Mesh(
        new THREE.BoxGeometry(buildingWidth - 2.4, 0.1, 0.9),
        floorLightMat
      );
      ceilingStrip.position.set(0, yBase + floorHeight - 0.22, 2.5);
      floorGroup.add(ceilingStrip);

      // Clear panoramic front glass + thin dark metal mullions
      const frontGlass = new THREE.Mesh(
        new THREE.BoxGeometry(buildingWidth - 1.2, floorHeight - 0.3, 0.06),
        floorGlassMat
      );
      frontGlass.position.set(0, yBase + floorHeight * 0.5, frontGlassZ);
      floorGroup.add(frontGlass);

      for (const mx of [-4.6, 0, 4.6]) {
        const mullion = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, floorHeight - 0.24, 0.12),
          materials.darkMetal
        );
        mullion.position.set(mx, yBase + floorHeight * 0.5, frontGlassZ + 0.02);
        floorGroup.add(mullion);
      }

      // Seated employees, desks, monitors, chairs & plants clearly visible inside each floor!
      const stations = isMobile ? [-3.4, 0, 3.4] : [-4.8, -1.6, 1.6, 4.8];
      stations.forEach((sx, sIdx) => {
        const desk = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.65, 0.72), materials.wood);
        desk.position.set(sx, yBase + 0.45, 2.85);
        const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.44, 0.08), materials.accentGlow);
        monitor.position.set(sx, yBase + 1.02, 2.95);
        const chair = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.9, 0.42), materials.darkMetal);
        chair.position.set(sx, yBase + 0.58, 2.1);
        floorGroup.add(desk, monitor, chair);

        // Seated employee (torso, head, hair, arms) clearly visible at their desk
        const emp = new THREE.Group();
        emp.position.set(sx, yBase + 0.72, 2.25);
        const torso = new THREE.Mesh(
          new THREE.BoxGeometry(0.54, 0.64, 0.32),
          (sIdx + f) % 2 === 0 ? employeeSuitMat : employeeAltMat
        );
        torso.position.y = 0.34;
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), employeeSkinMat);
        head.position.y = 0.88;
        const hair = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.45), employeeHairMat);
        hair.position.y = 1.12;
        emp.add(torso, head, hair);
        floorGroup.add(emp);
      });

      // Decorative office plants on ends
      for (const px of [-6.8, 6.8]) {
        const pot = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.44), materials.quartz);
        pot.position.set(px, yBase + 0.32, 2.7);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.62), materials.foliage);
        leaf.position.set(px, yBase + 0.85, 2.7);
        floorGroup.add(pot, leaf);
      }
    }

    // Subtle floor-edge sweep bar
    const sweepBar = new THREE.Mesh(
      new THREE.BoxGeometry(buildingWidth + 0.42, 0.08, 0.1),
      sweepMat
    );
    sweepBar.position.set(0, yBase + 0.12, frontGlassZ + 0.18);
    floorGroup.add(sweepBar);

    buildingGroup.add(floorGroup);
    floorData.push({
      floorWallMat,
      floorLightMat,
      floorGlassMat,
      sweepMat,
    });
  }

  // Drifting blocky clouds
  const cloudGroup = new THREE.Group();
  const cloudCount = isMobile ? 3 : 6;
  const clouds = [];
  for (let i = 0; i < cloudCount; i++) {
    const c = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.85, 1.9), materials.cloud);
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 1.6), materials.cloud);
    b2.position.set(-0.9, 0.55, 0.1);
    c.add(b1, b2);
    c.position.set(-26 + i * 10, 19 + (i % 3) * 2.2, -16 - (i % 2) * 5);
    c.userData.baseX = c.position.x;
    c.userData.speed = 0.25 + (i % 3) * 0.08;
    cloudGroup.add(c);
    clouds.push(c);
  }
  root.add(cloudGroup);

  function update({ progress, time, mode, deviceTier: tier, websiteEnterProgress = 1 }) {
    const mobile = tier === 'mobile';
    const isIntro = mode === 'intro';
    buildingGroup.visible = !isIntro;

    // During Sprint Pull ('hero-reveal'), websiteEnterProgress glides smoothly from 0 -> 1
    // so the building visibly enters the scene behind the fast-running character!
    const targetHeroX = mobile ? 0 : -6.8;
    const pullStartX = mobile ? 18 : 20;
    const enterEase = 1 - Math.pow(1 - THREE.MathUtils.clamp(websiteEnterProgress, 0, 1), 2.4);

    // Scene 03 -> 04: Left-side hero glides smoothly to center (0)
    const centerT = THREE.MathUtils.clamp(progress / 0.14, 0, 1);
    const smoothCenter = centerT * centerT * (3 - 2 * centerT);

    if (mode === 'hero-reveal') {
      buildingGroup.position.x = THREE.MathUtils.lerp(pullStartX, targetHeroX, enterEase);
    } else {
      buildingGroup.position.x = THREE.MathUtils.lerp(targetHeroX, 0, smoothCenter);
    }

    buildingGroup.rotation.y = Math.sin(time * 0.35) * 0.015 * (1 - centerT) + Math.sin(progress * 2.0) * 0.015;

    // Sequential floor illumination boost (always clearly visible, even brighter during scroll)
    const lightsT = THREE.MathUtils.clamp((progress - 0.1) / 0.22, 0, 1);
    const lampIntensity = 0.45 + lightsT * 1.9;
    exteriorLamps.forEach((m) => {
      m.emissiveIntensity = lampIntensity;
    });
    bollardMat.emissiveIntensity = lampIntensity * 0.85;
    materials.beaconGlow.emissiveIntensity = 1.4 + Math.sin(time * 2.6) * 0.75 + lightsT * 0.7;

    floorData.forEach((fd, idx) => {
      const floorStart = (idx / floorCount) * 0.65;
      const floorLocal = THREE.MathUtils.clamp((lightsT - floorStart) / 0.35, 0, 1);
      // Warm interior walls stay brightly lit (0.42 base -> 0.88 peak), NEVER black!
      fd.floorWallMat.emissiveIntensity = 0.42 + floorLocal * 0.46;
      fd.floorLightMat.emissiveIntensity = 1.3 + floorLocal * 1.0;
      fd.floorGlassMat.opacity = THREE.MathUtils.lerp(0.28, 0.16, floorLocal);
      fd.sweepMat.opacity = Math.sin(floorLocal * Math.PI) * 0.75;
    });

    const insideOpacity = 1 - THREE.MathUtils.clamp((progress - 0.4) / 0.08, 0, 1) * 0.5;
    materials.cloud.opacity = (isIntro ? 0.9 : 0.84) * insideOpacity;
    clouds.forEach((c) => {
      c.position.x = ((c.userData.baseX + time * c.userData.speed + 30) % 60) - 30;
    });
  }

  function dispose() {
    floorData.forEach((fd) => {
      fd.floorWallMat.dispose();
      fd.floorLightMat.dispose();
      fd.floorGlassMat.dispose();
      fd.sweepMat.dispose();
    });
    officeWallMat.dispose();
    ceilingStripMat.dispose();
    employeeSuitMat.dispose();
    employeeAltMat.dispose();
    employeeSkinMat.dispose();
    employeeHairMat.dispose();
    exteriorLamps.forEach((m) => m.dispose());
    bollardMat.dispose();
  }

  return {
    root,
    buildingGroup,
    update,
    dispose,
    topFloorY: totalHeight - floorHeight + 0.6,
  };
}
