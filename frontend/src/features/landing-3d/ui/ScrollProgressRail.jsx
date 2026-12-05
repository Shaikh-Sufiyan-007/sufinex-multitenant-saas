import React from 'react';
import { SCENES } from '../config/scenes';

/**
 * Slim clickable progress rail along the right viewport edge and compact scene caption
 * at the bottom-left. Uses Lenis scrollTo() for smooth jumps between scenes.
 */
export default function ScrollProgressRail({ progress = 0, activeScene, onJump }) {
  const sceneIndex = Math.max(0, SCENES.findIndex((s) => s.id === activeScene.id));

  return (
    <>
      {/* Scene caption */}
      <div className="pointer-events-none fixed bottom-6 left-4 sm:left-10 z-20 hidden sm:flex flex-col gap-1">
        <span className="font-sfDisplay text-[10px] font-semibold uppercase tracking-[0.22em] text-ice">
          SCENE {String(sceneIndex + 3).padStart(2, '0')} · {Math.round(progress * 100)}%
        </span>
        <strong className="font-sfDisplay text-base font-medium text-snow">
          {activeScene.title}
        </strong>
      </div>

      {/* Right side clickable rail */}
      <nav
        aria-label="Scene navigation"
        className="fixed right-2.5 sm:right-6 top-1/2 z-20 -translate-y-1/2 flex flex-col gap-2.5"
      >
        {SCENES.map((scene) => {
          const isActive = scene.id === activeScene.id;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => onJump(scene.id)}
              aria-label={`Jump to ${scene.label} scene`}
              aria-current={isActive ? 'step' : undefined}
              className={`group flex items-center justify-end gap-2.5 rounded-full px-1.5 py-0.5 text-right transition focus:outline-none focus:ring-2 focus:ring-ice ${
                isActive ? 'text-snow' : 'text-silver/60 hover:text-snow'
              }`}
            >
              <span className="hidden md:inline font-sfDisplay text-[10px] font-semibold uppercase tracking-[0.16em] transition">
                {scene.label}
              </span>
              <span
                className={`block h-2.5 w-2.5 rounded-full border transition-all ${
                  isActive
                    ? 'scale-125 border-ice bg-ice shadow-[0_0_12px_rgba(67,185,255,0.85)]'
                    : 'border-silver/50 bg-transparent group-hover:border-snow'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* Bottom linear progress bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[2px] bg-white/10" aria-hidden="true">
        <div
          style={{ transform: `scaleX(${progress})` }}
          className="h-full origin-left bg-gradient-to-r from-electric to-ice shadow-[0_0_12px_rgba(67,185,255,0.8)]"
        />
      </div>
    </>
  );
}

