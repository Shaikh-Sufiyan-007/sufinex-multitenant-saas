import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ROT,
  cinema,
  createCinemaState,
  segmentSpans,
} from '../components/landing/cinemaState';

gsap.registerPlugin(ScrollTrigger);

/**
 * Where the building's clockwise rotation lands at the end of each label.
 * Strictly decreasing so the tower never unwinds and the scroll never snaps.
 */
const ROT_END = {
  hero: ROT.hero,
  enterTenantFloor: ROT.tenant,
  tenantWorkspace: ROT.tenant - 0.05,
  tenantLaptopZoom: ROT.tenant - 0.09,
  exitTenantFloor: ROT.meeting,
  enterMeetingFloor: ROT.meeting - 0.05,
  meetingRoom: ROT.meeting - 0.09,
  presentationZoom: ROT.meeting - 0.13,
  exitMeetingFloor: ROT.employee,
  enterEmployeeFloor: ROT.employee - 0.05,
  employeeWorkspace: ROT.employee - 0.08,
  employeeLaptopZoom: ROT.employee - 0.11,
  finalBuildingExit: ROT.finale,
};

/** [fromFraction, toFraction, cameraKeyA, cameraKeyB] within one label. */
const MOVES = {
  hero: [[0, 1, 'hero', 'heroPush']],
  enterTenantFloor: [
    [0, 0.62, 'heroPush', 'approachTenant'],
    [0.62, 1, 'approachTenant', 'tenantRoom'],
  ],
  tenantWorkspace: [[0, 1, 'tenantRoom', 'tenantOrbit']],
  tenantLaptopZoom: [[0, 0.38, 'tenantOrbit', 'tenantLaptop']],
  exitTenantFloor: [
    [0.3, 0.66, 'tenantLaptop', 'leaveTenant'],
    [0.66, 1, 'leaveTenant', 'exitTenant'],
  ],
  enterMeetingFloor: [
    [0, 0.62, 'exitTenant', 'approachMeeting'],
    [0.62, 1, 'approachMeeting', 'meetingRoom'],
  ],
  meetingRoom: [[0, 1, 'meetingRoom', 'meetingOrbit']],
  presentationZoom: [[0, 0.32, 'meetingOrbit', 'meetingScreen']],
  exitMeetingFloor: [
    [0.3, 0.64, 'meetingScreen', 'leaveMeeting'],
    [0.64, 1, 'leaveMeeting', 'exitMeeting'],
  ],
  enterEmployeeFloor: [
    [0, 0.62, 'exitMeeting', 'approachEmployee'],
    [0.62, 1, 'approachEmployee', 'employeeRoom'],
  ],
  employeeWorkspace: [[0, 1, 'employeeRoom', 'employeeOrbit']],
  employeeLaptopZoom: [[0, 0.38, 'employeeOrbit', 'employeeLaptop']],
  finalBuildingExit: [
    [0.34, 0.7, 'employeeLaptop', 'leaveEmployee'],
    [0.7, 1, 'leaveEmployee', 'finalePull'],
  ],
};

/**
 * Which bound screen the product UI grows out of, and when.
 * `latch` is where the overlay first appears (still tiny, on the device),
 * `zoom` is the screen→viewport crossfade, `run` is the interface's own
 * choreography. The UI folds back into the device during the exit label.
 */
const UI_IN = {
  tenantLaptopZoom: { key: 'tenantLaptop', latch: 0.34, zoom: [0.34, 0.6], run: [0.58, 1] },
  presentationZoom: { key: 'meetingTv', latch: 0.28, zoom: [0.28, 0.5], run: [0.48, 1] },
  employeeLaptopZoom: { key: 'employeeLaptop', latch: 0.34, zoom: [0.34, 0.6], run: [0.58, 1] },
};

const UI_OUT = { exitTenantFloor: 0.3, exitMeetingFloor: 0.3, finalBuildingExit: 0.34 };

/** Interior that opens on entry to each floor, and how far the cutaway dissolves. */
const CUT_IN = {
  enterTenantFloor: { scene: 'tenant', open: [0.16, 0.7] },
  enterMeetingFloor: { scene: 'meeting', open: [0.16, 0.7] },
  enterEmployeeFloor: { scene: 'employee', open: [0.16, 0.7] },
};

const CUT_OUT = { exitTenantFloor: [0.05, 0.62], exitMeetingFloor: [0.05, 0.6], finalBuildingExit: [0.05, 0.68] };

/** Exterior lighting: dimmed while an interior owns the frame, flared on travel. */
const GLOW_END = {
  hero: 0.55,
  enterTenantFloor: 0.24,
  tenantWorkspace: 0.2,
  tenantLaptopZoom: 0.16,
  exitTenantFloor: 0.85,
  enterMeetingFloor: 0.24,
  meetingRoom: 0.2,
  presentationZoom: 0.16,
  exitMeetingFloor: 0.85,
  enterEmployeeFloor: 0.24,
  employeeWorkspace: 0.2,
  employeeLaptopZoom: 0.16,
  finalBuildingExit: 1,
};

const PARTICLES_END = {
  enterTenantFloor: 0.25,
  tenantWorkspace: 0.2,
  tenantLaptopZoom: 0.18,
  exitTenantFloor: 1,
  enterMeetingFloor: 0.25,
  meetingRoom: 0.2,
  presentationZoom: 0.18,
  exitMeetingFloor: 1,
  enterEmployeeFloor: 0.25,
  employeeWorkspace: 0.2,
  employeeLaptopZoom: 0.18,
  finalBuildingExit: 1,
};

/**
 * @param {object}   options
 * @param {Function} options.onLabel  called with the active segment label
 * @param {string}   options.tier     'mobile' | 'tablet' | 'desktop'
 * @param {boolean}  options.reducedMotion
 */
export default function useLandingTimeline({ stageRef, featuresRef, tier, reducedMotion, enabled = true, onLabel }) {
  useEffect(() => {
    if (!enabled) return undefined;
    Object.assign(cinema, createCinemaState(), { tier, reducedMotion, active: true });

    const spans = segmentSpans(tier);
    const tl = gsap.timeline({ defaults: { ease: 'none' }, paused: true });

    const at = (label, frac = 0) => spans[label].start + spans[label].dur * frac;
    const dur = (label, from, to = 1) => spans[label].dur * (to - from);

    /**
     * A camera move is a parametric blend, not a baked transform: floor-space
     * keys are re-resolved against the live building rotation every frame, so
     * `camT` is the only value that needs tweening.
     */
    const move = (label, from, to, keyA, keyB) => {
      const start = at(label, from);
      const length = dur(label, from, to);
      if (reducedMotion) {
        tl.set(cinema, { camFrom: keyB, camTo: keyB, camT: 1 }, start);
        return;
      }
      tl.set(cinema, { camFrom: keyA, camTo: keyB, camT: 0 }, start);
      tl.to(cinema, { camT: 1, duration: length, ease: 'power1.inOut' }, start);
    };

    Object.entries(MOVES).forEach(([label, list]) => {
      list.forEach(([from, to, keyA, keyB]) => move(label, from, to, keyA, keyB));

      tl.to(
        cinema,
        { rotY: ROT_END[label], duration: spans[label].dur, ease: 'power1.inOut' },
        spans[label].start,
      );
      tl.to(cinema, { glow: GLOW_END[label], duration: spans[label].dur }, spans[label].start);
      if (PARTICLES_END[label] !== undefined) {
        tl.to(cinema, { particles: PARTICLES_END[label], duration: spans[label].dur }, spans[label].start);
      }

      const cutIn = CUT_IN[label];
      if (cutIn) {
        tl.set(cinema, { focus: cutIn.scene }, spans[label].start);
        tl.to(cinema, { cut: 0.86, duration: dur(label, cutIn.open[0], cutIn.open[1]), ease: 'power2.out' }, at(label, cutIn.open[0]));
      }
      const cutOut = CUT_OUT[label];
      if (cutOut) {
        tl.to(cinema, { cut: 0, duration: dur(label, cutOut[0], cutOut[1]), ease: 'power2.in' }, at(label, cutOut[0]));
        tl.set(cinema, { focus: 'none' }, at(label, cutOut[1]));
      }

      const uiIn = UI_IN[label];
      if (uiIn) {
        tl.set(cinema, { uiKey: uiIn.key }, at(label, uiIn.latch));
        tl.fromTo(
          cinema,
          { uiZoom: 0 },
          { uiZoom: 1, duration: dur(label, uiIn.zoom[0], uiIn.zoom[1]), ease: 'power2.inOut' },
          at(label, uiIn.zoom[0]),
        );
        tl.fromTo(
          cinema,
          { uiProgress: 0 },
          { uiProgress: 1, duration: dur(label, uiIn.run[0], uiIn.run[1]), ease: 'power1.inOut' },
          at(label, uiIn.run[0]),
        );
      }
      const outAt = UI_OUT[label];
      if (outAt !== undefined) {
        tl.to(cinema, { uiZoom: 0, duration: dur(label, 0, outAt), ease: 'power2.inOut' }, at(label, 0));
        tl.set(cinema, { uiKey: 'none', uiProgress: 0 }, at(label, outAt));
      }
    });

    /* The headline block leaves before the tower opens up. */
    tl.to(
      cinema,
      { heroFade: 0, duration: dur('hero', 0.4, 1) + dur('enterTenantFloor', 0, 0.18), ease: 'power1.in' },
      at('hero', 0.4),
    );

    const mainTrigger = ScrollTrigger.create({
      trigger: stageRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? true : 0.62,
      animation: tl,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const seconds = self.progress * spans.total;
        let current = 'hero';
        for (const [name, span] of Object.entries(spans)) {
          if (name !== 'total' && seconds >= span.start) current = name;
        }
        onLabel?.(current);
      },
    });

    /**
     * The feature grid scrolls normally, so the fixed canvas must step back
     * rather than keep competing with DOM content.
     */
    const fadeTrigger = featuresRef.current
      ? ScrollTrigger.create({
          trigger: featuresRef.current,
          start: 'top bottom',
          end: 'top 40%',
          scrub: true,
          onUpdate: (self) => {
            cinema.stageFade = 1 - self.progress * 0.82;
          },
        })
      : null;

    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());

    return () => {
      cancelAnimationFrame(frame);
      fadeTrigger?.kill();
      mainTrigger.kill();
      tl.kill();
      Object.assign(cinema, createCinemaState(), { active: false });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier, reducedMotion, enabled]);
}
