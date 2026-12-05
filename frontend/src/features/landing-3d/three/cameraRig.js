import * as THREE from 'three';
import { CAMERA_SHOTS } from '../config/scenes';

function easeInOutPower2(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeInOutPower3(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function segmentT(progress, start, end) {
  return THREE.MathUtils.clamp((progress - start) / (end - start), 0, 1);
}

/**
 * Evaluates smooth scroll-driven camera transitions across Scene 03..09:
 * Building -> Clear Illuminated Floors -> Top-Floor Entry -> Team Overview ->
 * Tenant Desk & Laptop Zoom (no individual employee zooming).
 */
export function createCameraRig() {
  const desiredPos = new THREE.Vector3(...CAMERA_SHOTS.heroDesktop.pos);
  const desiredTarget = new THREE.Vector3(...CAMERA_SHOTS.heroDesktop.target);
  const tmpPosA = new THREE.Vector3();
  const tmpPosB = new THREE.Vector3();
  const tmpTgtA = new THREE.Vector3();
  const tmpTgtB = new THREE.Vector3();

  let desiredFov = CAMERA_SHOTS.heroDesktop.fov;
  let swayAmp = CAMERA_SHOTS.heroDesktop.sway;

  function blendShots(shotA, shotB, t, curveFn = easeInOutPower2, arcLift = 0, arcPushZ = 0) {
    const k = curveFn(THREE.MathUtils.clamp(t, 0, 1));
    tmpPosA.set(...shotA.pos);
    tmpPosB.set(...shotB.pos);
    tmpTgtA.set(...shotA.target);
    tmpTgtB.set(...shotB.target);

    desiredPos.lerpVectors(tmpPosA, tmpPosB, k);
    desiredTarget.lerpVectors(tmpTgtA, tmpTgtB, k);

    const arc = Math.sin(k * Math.PI);
    desiredPos.y += arc * arcLift;
    desiredPos.z += arc * arcPushZ;

    desiredFov = THREE.MathUtils.lerp(shotA.fov, shotB.fov, k);
    swayAmp = THREE.MathUtils.lerp(shotA.sway, shotB.sway, k);
  }

  function enterHoldRatio(localT) {
    if (localT < 0.42) {
      return easeInOutPower3(localT / 0.42);
    }
    return 1;
  }

  function update({ camera, progress: rawProgress, time, deviceTier, mode, pointerX, pointerY, instant = false, topFloorOffset = 0 }) {
    const progress = THREE.MathUtils.clamp(Number.isFinite(rawProgress) ? rawProgress : 0, 0, 1);
    const isMobile = deviceTier === 'mobile';

    if (mode === 'intro') {
      const shot = CAMERA_SHOTS.intro;
      desiredPos.set(...shot.pos);
      desiredTarget.set(...shot.target);
      desiredFov = isMobile ? 44 : shot.fov;
      swayAmp = shot.sway;
    } else {
      const heroShot = isMobile ? CAMERA_SHOTS.heroMobile : CAMERA_SHOTS.heroDesktop;

      if (progress < 0.14) {
        // Building moves smoothly into center architectural view
        const t = segmentT(progress, 0.0, 0.14);
        blendShots(heroShot, CAMERA_SHOTS.centerBuilding, t, easeInOutPower2, 0.35, 0.9);
      } else if (progress < 0.32) {
        // Illuminated floors beneath SUFINEX sign reveal clearly
        const t = segmentT(progress, 0.14, 0.32);
        blendShots(CAMERA_SHOTS.centerBuilding, CAMERA_SHOTS.lightsReveal, t, easeInOutPower2, 0.45, 0);
      } else if (progress < 0.46) {
        // Smooth crane up facade -> pass through sliding glass doors -> wide executive suite
        const t = segmentT(progress, 0.32, 0.46);
        if (t < 0.55) {
          blendShots(CAMERA_SHOTS.lightsReveal, CAMERA_SHOTS.facadeCrane, t / 0.55, easeInOutPower2, 1.0, 1.2);
        } else {
          const k = (t - 0.55) / 0.45;
          blendShots(CAMERA_SHOTS.facadeCrane, CAMERA_SHOTS.officeWide, k, easeInOutPower3, 0.18, 0);
          desiredFov += Math.sin(k * Math.PI) * 5.0;
        }
      } else if (progress < 0.6) {
        // Wide/medium overview of Tenant + 4 employees seated symmetrically
        const t = segmentT(progress, 0.46, 0.6);
        blendShots(CAMERA_SHOTS.officeWide, CAMERA_SHOTS.teamOverview, enterHoldRatio(t), easeInOutPower3, 0.15, 0.25);
      } else if (progress < 0.9) {
        // Move smoothly toward Tenant's desk -> zoom into Tenant's laptop for terminal presentation
        const t = segmentT(progress, 0.6, 0.9);
        if (t < 0.28) {
          blendShots(CAMERA_SHOTS.teamOverview, CAMERA_SHOTS.tenantDeskApproach, t / 0.28, easeInOutPower3, 0.12, 0.2);
        } else if (t < 0.52) {
          blendShots(CAMERA_SHOTS.tenantDeskApproach, CAMERA_SHOTS.tenantLaptopFocus, (t - 0.28) / 0.24, easeInOutPower2, 0.04, 0.08);
        } else {
          // Hold steadily on Tenant's laptop while terminal typing plays through
          desiredPos.set(...CAMERA_SHOTS.tenantLaptopFocus.pos);
          desiredTarget.set(...CAMERA_SHOTS.tenantLaptopFocus.target);
          desiredFov = CAMERA_SHOTS.tenantLaptopFocus.fov;
          swayAmp = CAMERA_SHOTS.tenantLaptopFocus.sway;
        }
      } else {
        // Final seamless approach into the Tenant's laptop screen
        const t = segmentT(progress, 0.9, 1.0);
        blendShots(CAMERA_SHOTS.tenantLaptopFocus, CAMERA_SHOTS.tenantLaptopEnter, t, easeInOutPower2, 0, 0);
      }

      if (progress >= 0.32 && topFloorOffset !== 0) {
        const offsetBlend = THREE.MathUtils.clamp((progress - 0.32) / 0.08, 0, 1);
        desiredPos.y += topFloorOffset * offsetBlend;
        desiredTarget.y += topFloorOffset * offsetBlend;
      }

      if (isMobile && progress >= 0.46 && progress < 0.64) {
        desiredPos.z += 1.45;
        desiredFov += 4.5;
      }
    }

    const parallaxScale = isMobile ? 0 : mode === 'intro' ? 0.1 : progress > 0.68 ? 0.15 : 0.6;
    const swayX = Math.sin(time * 0.85) * swayAmp;
    const swayY = Math.cos(time * 0.62) * (swayAmp * 0.65);

    const finalPosX = desiredPos.x + pointerX * parallaxScale + swayX;
    const finalPosY = desiredPos.y + pointerY * (parallaxScale * 0.45) + swayY;

    const damp = instant ? 1 : 0.14;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, finalPosX, damp);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, finalPosY, damp);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredPos.z, damp);

    if (Math.abs(camera.fov - desiredFov) > 0.02) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov, damp);
      camera.updateProjectionMatrix();
    }

    camera.lookAt(desiredTarget);
  }

  return { update };
}
