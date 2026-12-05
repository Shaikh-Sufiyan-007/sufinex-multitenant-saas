import * as THREE from 'three';
import { CHARACTERS, TENANT_ACCESSORY, TOP_FLOOR_Y } from '../../config/scenes';

/**
 * Procedural fallback humanoid builder if a Draco GLB failed to load.
 */
function buildFallbackCharacter(name, bodyColor = 0x1b2b42, hairColor = 0x261a14) {
  const root = new THREE.Group();
  root.name = name;
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a07e, roughness: 0.72 });
  const suitMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.8 });

  const torso = new THREE.Group();
  torso.name = `${name}_torso`;
  torso.position.set(0, 0.9, 0);
  torso.add(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.36), suitMat));
  torso.children[0].position.y = 0.39;
  root.add(torso);

  const head = new THREE.Group();
  head.name = `${name}_head`;
  head.position.set(0, 0.82, 0);
  const headCube = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.54, 0.54), skinMat);
  headCube.position.y = 0.27;
  const hairCap = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.58), hairMat);
  hairCap.position.y = 0.54;
  head.add(headCube, hairCap);
  torso.add(head);

  const eyelids = new THREE.Group();
  eyelids.name = `${name}_eyelids`;
  eyelids.scale.y = 0.01;
  head.add(eyelids);

  for (const side of ['L', 'R']) {
    const sign = side === 'L' ? -1 : 1;
    const arm = new THREE.Group();
    arm.name = `${name}_arm${side}`;
    arm.position.set(sign * 0.45, 0.72, 0);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.24), suitMat);
    upper.position.y = -0.17;
    arm.add(upper);

    const forearm = new THREE.Group();
    forearm.name = `${name}_forearm${side}`;
    forearm.position.set(0, -0.35, 0);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.22), suitMat);
    lower.position.y = -0.14;
    forearm.add(lower);

    const hand = new THREE.Group();
    hand.name = `${name}_hand${side}`;
    hand.position.set(0, -0.32, 0);
    forearm.add(hand);
    arm.add(forearm);
    torso.add(arm);

    const leg = new THREE.Group();
    leg.name = `${name}_leg${side}`;
    leg.position.set(sign * 0.17, 0.9, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.44, 0.3), suitMat);
    thigh.position.y = -0.22;
    leg.add(thigh);
    const shin = new THREE.Group();
    shin.name = `${name}_shin${side}`;
    shin.position.set(0, -0.44, 0);
    const calf = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.44, 0.28), suitMat);
    calf.position.y = -0.22;
    shin.add(calf);
    leg.add(shin);
    root.add(leg);
  }

  return root;
}

function mapParts(root, prefix) {
  return {
    root,
    torso: root.getObjectByName(`${prefix}_torso`),
    head: root.getObjectByName(`${prefix}_head`),
    eyelids: root.getObjectByName(`${prefix}_eyelids`),
    armL: root.getObjectByName(`${prefix}_armL`),
    forearmL: root.getObjectByName(`${prefix}_forearmL`),
    handL: root.getObjectByName(`${prefix}_handL`),
    armR: root.getObjectByName(`${prefix}_armR`),
    forearmR: root.getObjectByName(`${prefix}_forearmR`),
    handR: root.getObjectByName(`${prefix}_handR`),
    legL: root.getObjectByName(`${prefix}_legL`),
    shinL: root.getObjectByName(`${prefix}_shinL`),
    legR: root.getObjectByName(`${prefix}_legR`),
    shinR: root.getObjectByName(`${prefix}_shinR`),
  };
}

/**
 * Manages both the Scene 02 Intro Host (waving, welcoming gesture, turning, walking,
 * and grabbing the curtain edge) and the 5 seated boardroom characters (Scene 07–09).
 */
export function createCharacters({ glbIntroHost, glbTeam, materials, topFloorY = TOP_FLOOR_Y, onFootstep }) {
  const root = new THREE.Group();
  root.name = 'characters_root';

  // ── 1. Scene 02 Intro Host ──────────────────────────────────────────────
  const introGroup = new THREE.Group();
  introGroup.name = 'intro_stage';
  const hostObj = glbIntroHost || buildFallbackCharacter('intro_host');
  hostObj.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
    }
  });
  introGroup.add(hostObj);

  const hostParts = mapParts(hostObj, 'intro_host');

  // Enhance Intro Host face with a warm, cheerful, excited smile & rosy cheeks
  if (hostParts.head) {
    const existingMouth = hostObj.getObjectByName('intro_host_mouth');
    if (existingMouth) existingMouth.visible = false;

    const smileMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const smileLipMat = new THREE.MeshBasicMaterial({ color: 0x7c3b34 });
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xf4978e, transparent: true, opacity: 0.65 });
    const browMat = new THREE.MeshBasicMaterial({ color: 0x261a14 });

    // Cheerful toothy open smile + upturned happy corners
    const smileCenter = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, 0.035), smileMat);
    smileCenter.position.set(0, 0.12, 0.268);
    const smileEdge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.032), smileLipMat);
    smileEdge.position.set(0, 0.155, 0.268);
    const cornerL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.035), smileLipMat);
    cornerL.position.set(-0.105, 0.145, 0.268);
    const cornerR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.035), smileLipMat);
    cornerR.position.set(0.105, 0.145, 0.268);

    // Subtle rosy cheeks for warmth
    const cheekL = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.025), cheekMat);
    cheekL.position.set(-0.175, 0.19, 0.265);
    const cheekR = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.04, 0.025), cheekMat);
    cheekR.position.set(0.175, 0.19, 0.265);

    // Happy raised eyebrows
    const browL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.03), browMat);
    browL.position.set(-0.12, 0.365, 0.268);
    browL.rotation.z = 0.08;
    const browR = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.03), browMat);
    browR.position.set(0.12, 0.365, 0.268);
    browR.rotation.z = -0.08;

    hostParts.head.add(smileCenter, smileEdge, cornerL, cornerR, cheekL, cheekR, browL, browR);
  }

  // Taut tow-cord linking the sprinting character's hand to the incoming website edge
  const tetherMat = new THREE.MeshBasicMaterial({ color: 0x59bceb, transparent: true, opacity: 0.9 });
  const tetherMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 0.045, 0.045), tetherMat);
  tetherMesh.visible = false;
  introGroup.add(tetherMesh);

  // Subtle footstep dust puffs kicked up behind feet during sprint
  const dustMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 });
  const dustPuffs = [];
  for (let d = 0; d < 5; d++) {
    const puff = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), dustMat.clone());
    puff.visible = false;
    introGroup.add(puff);
    dustPuffs.push(puff);
  }

  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), materials.shadowBlob);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.set(0, 0.02, 0);
  introGroup.add(shadowDisc);

  // Flexible 3D sky-blue curtain sheet pulled off to the left by the Intro Host's hand
  const curtainW = 16;
  const curtainH = 9;
  const curtainGeo = new THREE.PlaneGeometry(curtainW, curtainH, 28, 16);
  const curtainBasePositions = new Float32Array(curtainGeo.attributes.position.array);
  const curtainTexCanvas = document.createElement('canvas');
  curtainTexCanvas.width = 64;
  curtainTexCanvas.height = 256;
  const cCtx = curtainTexCanvas.getContext('2d');
  const grad = cCtx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#7abbe8');
  grad.addColorStop(0.55, '#9ed2f4');
  grad.addColorStop(1, '#d7eefc');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, 64, 256);
  // Subtle blocky clouds painted on the sky curtain
  cCtx.fillStyle = 'rgba(255,255,255,0.45)';
  cCtx.fillRect(8, 38, 22, 8);
  cCtx.fillRect(12, 32, 12, 6);
  cCtx.fillRect(36, 74, 20, 7);
  const curtainTex = new THREE.CanvasTexture(curtainTexCanvas);
  curtainTex.colorSpace = THREE.SRGBColorSpace;
  const curtainMat = new THREE.MeshBasicMaterial({
    map: curtainTex,
    side: THREE.DoubleSide,
    depthTest: true,
  });
  const curtainMesh = new THREE.Mesh(curtainGeo, curtainMat);
  curtainMesh.position.set(0, 0.95, -0.35);
  introGroup.add(curtainMesh);

  root.add(introGroup);

  const tmpVec = new THREE.Vector3();
  const handLocalVec = new THREE.Vector3();
  let lastFootSign = 1;

  // ── 2. Scene 07-09 Team of 5 Seated Characters ──────────────────────────
  const teamGroup = new THREE.Group();
  teamGroup.name = 'boardroom_team';
  teamGroup.position.set(0, topFloorY + 0.18, 0);
  root.add(teamGroup);

  const charRigs = [];
  const smokeWisps = [];
  let tenantAnchorObj = null;

  function hydrateTeam(glbScene) {
    while (teamGroup.children.length > 0) {
      teamGroup.remove(teamGroup.children[0]);
    }
    charRigs.length = 0;
    smokeWisps.length = 0;

    const specs = [
      { id: 'developer', prefix: 'char_developer', x: -3.8, speed: 9.2, phase: 0.2, color: 0x2a3340, hair: 0x161618 },
      { id: 'project-manager', prefix: 'char_pm', x: -1.9, speed: 7.4, phase: 1.5, color: 0x1b365d, hair: 0x382218 },
      { id: 'tenant', prefix: 'char_tenant', x: 0, speed: 0, phase: 2.3, color: 0x121926, hair: 0xe6edf7 },
      { id: 'administrator', prefix: 'char_admin', x: 1.9, speed: 8.1, phase: 3.1, color: 0x6f2d43, hair: 0x452316 },
      { id: 'analyst', prefix: 'char_analyst', x: 3.8, speed: 8.8, phase: 4.4, color: 0x5c7267, hair: 0x231b18 },
    ];

    const source = glbScene || new THREE.Group();
    if (glbScene) {
      teamGroup.add(glbScene);
    }

    specs.forEach((s) => {
      let charObj = source.getObjectByName(s.prefix);
      if (!charObj) {
        charObj = buildFallbackCharacter(s.prefix, s.color, s.hair);
        charObj.position.set(s.x, 0, -1.05);
        teamGroup.add(charObj);
      }

      const parts = mapParts(charObj, s.prefix);

      // Set natural seated posture (zero clipping with chair or table)
      if (parts.legL) parts.legL.rotation.x = -Math.PI / 2 + 0.08;
      if (parts.shinL) parts.shinL.rotation.x = Math.PI / 2 - 0.1;
      if (parts.legR) parts.legR.rotation.x = -Math.PI / 2 + 0.08;
      if (parts.shinR) parts.shinR.rotation.x = Math.PI / 2 - 0.1;

      if (s.id === 'tenant') {
        tenantAnchorObj = parts.head || charObj;
        // Relaxed executive pose: leaning slightly back, right leg crossed over left, arm on armrest
        if (parts.torso) parts.torso.rotation.x = -0.09;
        if (parts.legR) {
          parts.legR.rotation.x = -Math.PI / 2 - 0.16;
          parts.legR.rotation.z = -0.28;
        }
        if (parts.shinR) parts.shinR.rotation.x = Math.PI / 2 + 0.15;
        if (parts.armR) {
          parts.armR.rotation.x = -0.22;
          parts.armR.rotation.z = -0.14;
        }
        if (parts.forearmR) parts.forearmR.rotation.x = -0.82;
        if (parts.armL) {
          parts.armL.rotation.x = -0.18;
          parts.armL.rotation.z = 0.12;
        }
        if (parts.forearmL) parts.forearmL.rotation.x = -0.78;

        // Configurable mouth accessory for Tenant ('cigarette' | 'toothpick' | 'pen')
        if (parts.head && TENANT_ACCESSORY) {
          const accGroup = new THREE.Group();
          accGroup.position.set(0.08, 0.13, 0.28);
          accGroup.rotation.y = 0.16;
          accGroup.rotation.x = 0.08;

          const stickColor =
            TENANT_ACCESSORY === 'toothpick'
              ? 0xd6b07c
              : TENANT_ACCESSORY === 'pen'
              ? 0x176bff
              : 0xf4f7fc;
          const stickLen = TENANT_ACCESSORY === 'pen' ? 0.24 : 0.19;
          const stick = new THREE.Mesh(
            new THREE.BoxGeometry(0.025, 0.025, stickLen),
            new THREE.MeshStandardMaterial({ color: stickColor, roughness: 0.5 })
          );
          stick.position.z = stickLen / 2;
          accGroup.add(stick);

          if (TENANT_ACCESSORY === 'cigarette') {
            const tip = new THREE.Mesh(
              new THREE.BoxGeometry(0.027, 0.027, 0.03),
              new THREE.MeshStandardMaterial({
                color: 0xff7b3b,
                emissive: 0xff5a1f,
                emissiveIntensity: 1.5,
              })
            );
            tip.position.z = stickLen + 0.01;
            accGroup.add(tip);

            // Subtle 3-voxel smoke wisps (low count, tasteful)
            for (let w = 0; w < 3; w++) {
              const wisp = new THREE.Mesh(
                new THREE.BoxGeometry(0.028, 0.028, 0.028),
                new THREE.MeshBasicMaterial({
                  color: 0xdce6f5,
                  transparent: true,
                  opacity: 0.26 - w * 0.06,
                })
              );
              wisp.position.set(0, 0.06 + w * 0.08, stickLen + 0.02);
              accGroup.add(wisp);
              smokeWisps.push({ mesh: wisp, idx: w, baseZ: stickLen + 0.02 });
            }
          }
          parts.head.add(accGroup);
        }
      } else {
        // Employees lean slightly toward their angled laptops and type
        const leanAngle = s.id === 'developer' ? 0.12 : 0.06;
        if (parts.torso) parts.torso.rotation.x = leanAngle;
        if (parts.armL) parts.armL.rotation.x = -0.48;
        if (parts.armR) parts.armR.rotation.x = -0.48;
        if (parts.forearmL) parts.forearmL.rotation.x = -0.78;
        if (parts.forearmR) parts.forearmR.rotation.x = -0.78;
      }

      charRigs.push({ ...s, parts });
    });
  }

  hydrateTeam(glbTeam);

  function updateIntroHost(introAnim, time, camera) {
    // introAnim: { active, stage, xRatio, facingY, wavePhase, openHandAmount, walkCycle, grabStretch, pullEdgeRatio }
    introGroup.visible = Boolean(introAnim?.active);
    if (!introGroup.visible) return;

    // Position the foreground intro stage smoothly in front of the active camera
    if (camera) {
      const dist = 4.35;
      const halfH = dist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const halfW = halfH * camera.aspect;
      introAnim.computedHalfW = halfW;

      tmpVec.set(0, 0, -dist).applyQuaternion(camera.quaternion);
      introGroup.position.copy(camera.position).add(tmpVec);
      tmpVec.set(0, -0.92, 0).applyQuaternion(camera.quaternion);
      introGroup.position.add(tmpVec);
      introGroup.quaternion.copy(camera.quaternion);
    }

    const halfW = introAnim.computedHalfW || 2.8;
    const xPos = (introAnim.xRatio || 0) * halfW;
    const { stage, facingY, wavePhase, openHandAmount, walkCycle, grabStretch } = introAnim;

    hostObj.position.set(xPos, 0, 0);
    hostObj.rotation.y = facingY;
    shadowDisc.position.set(xPos, 0.02, 0);

    // Deform flexible sky-blue curtain right edge to follow the character's pulling hand
    const pullEdgeRatio = introAnim.pullEdgeRatio ?? 1;
    const rightEdgeX = THREE.MathUtils.lerp(-halfW - 1.2, halfW + 1.4, pullEdgeRatio);
    const posAttr = curtainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const bx = curtainBasePositions[i * 3];
      const by = curtainBasePositions[i * 3 + 1];
      // Remap plane's right half (bx > 0) to stop at rightEdgeX, with elastic curve near y=0 (hand height)
      const normX = (bx + curtainW * 0.5) / curtainW; // 0..1
      const yDistFromHand = Math.abs(by - 0.15) / (curtainH * 0.5);
      const elasticCurve = stage === 'pullLeft' ? Math.pow(yDistFromHand, 1.4) * 0.34 * (1 - pullEdgeRatio * 0.3) : 0;
      const wave = stage === 'pullLeft' ? Math.sin(by * 2.4 + time * 7.5) * 0.08 * normX : 0;
      const targetX = -curtainW * 0.5 + normX * (rightEdgeX + curtainW * 0.5) + elasticCurve * normX + wave;
      const targetZ = stage === 'pullLeft' ? Math.sin(normX * Math.PI) * 0.22 + Math.cos(by * 1.8 + time * 5) * 0.04 * normX : 0;
      posAttr.setXYZ(i, targetX, by, targetZ);
    }
    posAttr.needsUpdate = true;

    // Gentle breathing
    if (hostParts.torso) {
      hostParts.torso.scale.set(1 + Math.sin(time * 2.1) * 0.012, 1, 1 + Math.sin(time * 2.1) * 0.012);
    }

    // Natural blinking every ~3.8 seconds
    if (hostParts.eyelids) {
      const blinkCycle = time % 3.8;
      const isBlinking = blinkCycle > 3.65;
      hostParts.eyelids.scale.y = isBlinking ? 1 : 0.01;
    }

    // Walk / High-speed energetic sprint cycle vs Greeting gestures
    const isRunningFast = stage === 'pullLeft';
    const isWalking = stage === 'walkRight' || isRunningFast;

    if (isWalking) {
      const strideAmp = isRunningFast ? 0.92 : 0.65;
      const swing = Math.sin(walkCycle) * strideAmp;
      const kneeBendL = Math.max(0, Math.sin(walkCycle + 0.6) * (isRunningFast ? 0.85 : 0.5));
      const kneeBendR = Math.max(0, Math.sin(walkCycle + Math.PI + 0.6) * (isRunningFast ? 0.85 : 0.5));

      // Trigger subtle footstep sound synchronized with stride zero-crossings
      const footSign = Math.sin(walkCycle) >= 0 ? 1 : -1;
      if (footSign !== lastFootSign) {
        lastFootSign = footSign;
        onFootstep?.(isRunningFast ? 1.0 : 0.55);
      }

      hostObj.position.y = Math.abs(Math.sin(walkCycle)) * (isRunningFast ? 0.11 : 0.055);
      if (hostParts.torso) {
        hostParts.torso.rotation.x = isRunningFast ? 0.24 : 0.06;
      }
      if (hostParts.legL) hostParts.legL.rotation.x = swing;
      if (hostParts.legR) hostParts.legR.rotation.x = -swing;
      if (hostParts.shinL) hostParts.shinL.rotation.x = kneeBendL;
      if (hostParts.shinR) hostParts.shinR.rotation.x = kneeBendR;

      if (isRunningFast) {
        // Right hand reaches back gripping the taut tow-cord pulling the website; left arm pumps energetically
        if (hostParts.armR) {
          hostParts.armR.rotation.x = -1.28 - grabStretch * 0.12;
          hostParts.armR.rotation.z = 0.22;
        }
        if (hostParts.forearmR) hostParts.forearmR.rotation.x = -0.32;
        if (hostParts.armL) hostParts.armL.rotation.x = swing * 0.95;
        if (hostParts.forearmL) hostParts.forearmL.rotation.x = -0.85;

        // Position tow-cord from gripping hand to the trailing website curtain edge
        if (hostParts.handR) {
          hostParts.handR.updateWorldMatrix(true, false);
          hostParts.handR.getWorldPosition(handLocalVec);
          introGroup.worldToLocal(handLocalVec);
          const edgeX = rightEdgeX;
          const cordLen = Math.max(0.1, edgeX - handLocalVec.x);
          tetherMesh.visible = pullEdgeRatio > 0.04;
          tetherMesh.scale.x = cordLen;
          tetherMesh.position.set(handLocalVec.x + cordLen * 0.5, handLocalVec.y, handLocalVec.z);
        }

        // Kick up animated voxel dust puffs behind feet
        dustPuffs.forEach((puff, idx) => {
          const cycle = ((walkCycle * 0.45 + idx * 0.2) % 1);
          puff.visible = true;
          puff.position.set(xPos + 0.35 + cycle * 0.85, 0.08 + cycle * 0.28, (idx % 2 === 0 ? 0.14 : -0.14));
          puff.scale.setScalar(1 - cycle * 0.7);
          puff.material.opacity = (1 - cycle) * 0.45;
        });
      } else {
        tetherMesh.visible = false;
        dustPuffs.forEach((p) => { p.visible = false; });
        if (hostParts.armL) hostParts.armL.rotation.x = -swing * 0.65;
        if (hostParts.armR) hostParts.armR.rotation.x = swing * 0.65;
        if (hostParts.forearmL) hostParts.forearmL.rotation.x = -0.25;
        if (hostParts.forearmR) hostParts.forearmR.rotation.x = -0.25;
      }

      if (hostParts.head) {
        // Happy head glance back with pride at the website he is pulling
        hostParts.head.rotation.y = isRunningFast ? -0.28 : 0.12;
        hostParts.head.rotation.x = isRunningFast ? -0.14 : 0;
        hostParts.head.rotation.z = isRunningFast ? Math.sin(walkCycle) * 0.05 : 0;
      }
    } else {
      // Standing / greeting idle — cheerful bounce & energetic wave
      tetherMesh.visible = false;
      dustPuffs.forEach((p) => { p.visible = false; });
      if (hostParts.torso) hostParts.torso.rotation.x = 0;
      hostObj.position.y = Math.abs(Math.sin(time * 3.4)) * 0.025;
      if (hostParts.legL) hostParts.legL.rotation.x = 0;
      if (hostParts.legR) hostParts.legR.rotation.x = 0;
      if (hostParts.shinL) hostParts.shinL.rotation.x = 0;
      if (hostParts.shinR) hostParts.shinR.rotation.x = 0;

      if (stage === 'grab') {
        if (hostParts.armR) {
          hostParts.armR.rotation.x = -1.35;
          hostParts.armR.rotation.z = 0.12;
        }
        if (hostParts.forearmR) hostParts.forearmR.rotation.x = -0.2;
      } else if (wavePhase > 0.01) {
        if (hostParts.armR) {
          hostParts.armR.rotation.x = -0.55;
          hostParts.armR.rotation.z = 1.05 + Math.sin(time * 9.0) * 0.34 * wavePhase;
        }
        if (hostParts.forearmR) {
          hostParts.forearmR.rotation.x = -0.95;
        }
      } else if (openHandAmount > 0.01) {
        if (hostParts.armR) {
          hostParts.armR.rotation.x = -0.82 * openHandAmount;
          hostParts.armR.rotation.z = 0.38 * openHandAmount;
        }
        if (hostParts.forearmR) {
          hostParts.forearmR.rotation.x = -0.42 * openHandAmount;
        }
        if (hostParts.armL) {
          hostParts.armL.rotation.x = -0.35 * openHandAmount;
          hostParts.armL.rotation.z = -0.18 * openHandAmount;
        }
      } else {
        if (hostParts.armR) {
          hostParts.armR.rotation.x = Math.sin(time * 1.8) * 0.05;
          hostParts.armR.rotation.z = 0.06;
        }
        if (hostParts.forearmR) hostParts.forearmR.rotation.x = -0.12;
        if (hostParts.armL) {
          hostParts.armL.rotation.x = -Math.sin(time * 1.8) * 0.05;
          hostParts.armL.rotation.z = -0.06;
        }
        if (hostParts.forearmL) hostParts.forearmL.rotation.x = -0.12;
      }

      if (hostParts.head) {
        hostParts.head.rotation.x = 0;
        hostParts.head.rotation.z = Math.sin(time * 1.6) * 0.06;
        hostParts.head.rotation.y = openHandAmount > 0.1 ? 0.08 : Math.sin(time * 0.9) * 0.06;
      }
    }
  }

  function updateTeam({ progress, time, mode }) {
    const showTeam = mode !== 'intro' && progress > 0.32;
    teamGroup.visible = showTeam;
    if (!showTeam) return;

    charRigs.forEach((rig) => {
      const { id, speed, phase, parts } = rig;
      const blink = (time + phase) % 4.1 > 3.94;
      if (parts.eyelids) {
        parts.eyelids.scale.y = blink ? 1 : 0.01;
      }

      if (id === 'tenant') {
        // Tenant micro-sway, calm glance, and subtle cigarette smoke wisp
        if (parts.head) {
          parts.head.rotation.y = Math.sin(time * 0.55) * 0.08;
          parts.head.rotation.z = Math.cos(time * 0.4) * 0.03;
        }
        if (parts.torso) {
          parts.torso.scale.setScalar(1 + Math.sin(time * 1.6) * 0.008);
        }
        smokeWisps.forEach((w) => {
          const cycle = ((time * 0.55 + w.idx * 0.33) % 1);
          w.mesh.position.y = 0.04 + cycle * 0.24;
          w.mesh.position.x = Math.sin(time * 2 + w.idx) * 0.025;
          w.mesh.position.z = w.baseZ + cycle * 0.04;
          w.mesh.material.opacity = (1 - cycle) * 0.24;
        });
      } else {
        // Asynchronous typing rhythm per employee + occasional coworker glance
        const typingL = Math.sin(time * speed + phase) * 0.16;
        const typingR = Math.cos(time * (speed * 1.13) + phase) * 0.16;
        if (parts.forearmL) parts.forearmL.rotation.x = -0.78 + typingL;
        if (parts.forearmR) parts.forearmR.rotation.x = -0.78 + typingR;

        // Subtle head turn toward monitor or occasional quick glance toward center Tenant
        const glanceCycle = Math.sin(time * 0.45 + phase * 1.7);
        if (parts.head) {
          parts.head.rotation.y = glanceCycle > 0.88 ? (rig.seatX < 0 ? 0.22 : -0.22) : Math.sin(time * 0.9 + phase) * 0.06;
          parts.head.rotation.x = 0.09 + Math.sin(time * 1.3 + phase) * 0.025;
        }
      }
    });
  }

  function getIntroHandScreenPos(camera, viewportW, viewportH) {
    const target = hostParts.handR || hostParts.armR || hostObj;
    target.updateWorldMatrix(true, false);
    target.getWorldPosition(tmpVec).project(camera);
    return {
      x: (tmpVec.x * 0.5 + 0.5) * viewportW,
      y: (-tmpVec.y * 0.5 + 0.5) * viewportH,
    };
  }

  function getTenantAnchorScreenPos(camera, viewportW, viewportH) {
    if (!tenantAnchorObj) {
      return { x: viewportW * 0.62, y: viewportH * 0.44 };
    }
    tenantAnchorObj.updateWorldMatrix(true, false);
    tenantAnchorObj.getWorldPosition(tmpVec);
    tmpVec.x += 1.45;
    tmpVec.y += 0.25;
    tmpVec.project(camera);
    return {
      x: THREE.MathUtils.clamp((tmpVec.x * 0.5 + 0.5) * viewportW, viewportW * 0.44, viewportW * 0.72),
      y: THREE.MathUtils.clamp((-tmpVec.y * 0.5 + 0.5) * viewportH, viewportH * 0.22, viewportH * 0.62),
    };
  }

  function dispose() {
    curtainTex.dispose();
    curtainMat.dispose();
    curtainGeo.dispose();
    tetherMat.dispose();
    dustMat.dispose();
    dustPuffs.forEach((p) => p.material.dispose());
  }

  return {
    root,
    hydrateTeam,
    updateIntroHost,
    updateTeam,
    getIntroHandScreenPos,
    getTenantAnchorScreenPos,
    dispose,
  };
}
