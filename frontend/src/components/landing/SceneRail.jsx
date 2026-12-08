import React from 'react';
import { motion } from 'motion/react';
import { SEGMENTS } from './cinemaState';

/**
 * Orientation for a 13-beat scroll story: which room the visitor is standing
 * in, and how far the tour has left to run.
 */
const CAPTIONS = {
  hero: 'The tower',
  enterTenantFloor: 'Floor 6 · Tenant office',
  tenantWorkspace: 'At the desk',
  tenantLaptopZoom: 'Your workspace',
  exitTenantFloor: 'Back outside',
  enterMeetingFloor: 'Floor 4 · Meeting room',
  meetingRoom: 'Four people, one board',
  presentationZoom: 'Teams & projects',
  exitMeetingFloor: 'Back outside',
  enterEmployeeFloor: 'Floor 2 · Employee desk',
  employeeWorkspace: 'One inbox',
  employeeLaptopZoom: 'My tasks',
  finalBuildingExit: 'Everything it does',
};

const ORDER = SEGMENTS.map(([name]) => name);

const SceneRail = ({ label }) => {
  const index = ORDER.indexOf(label);
  if (index < 0) return null;

  return (
    <div
      className="sf-rail pointer-events-none fixed right-7 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
      aria-hidden="true"
    >
      <motion.p
        key={label}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="sf-display max-w-[13rem] text-right text-[0.7rem] tracking-[0.22em] text-[var(--mwd-ice)] uppercase"
      >
        {CAPTIONS[label]}
      </motion.p>

      <div className="flex flex-col items-end gap-[6px]">
        {ORDER.map((name, i) => (
          <span
            key={name}
            className={`block rounded-full transition-all duration-500 ${
              i === index
                ? 'h-[2px] w-8 bg-[var(--mwd-ice)]'
                : i < index
                  ? 'h-px w-4 bg-[var(--mwd-silver)]/45'
                  : 'h-px w-2.5 bg-[var(--mwd-silver)]/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default SceneRail;
