import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { TERMINAL_COMMANDS } from '../config/scenes';

/**
 * Scene 08 — Tenant Laptop Terminal Presentation.
 * Anchors inside the Tenant's 3D laptop screen rect (without hiding the surrounding
 * office environment) and progressively types verified SUFINEX platform capabilities
 * with monospace typography, green terminal highlights, sky-blue accents, and a blinking cursor.
 */
export default function LaptopTerminalOverlay({
  visible = false,
  progress = 0,
  screenRect = null,
  reducedMotion = false,
}) {
  // Map scroll progress (0.65..0.88) to how many command blocks are unlocked,
  // while smoothly typing characters inside the active command block.
  const scrollReveal = Math.max(0, Math.min(1, (progress - 0.65) / 0.22));
  const unlockedCount = reducedMotion
    ? TERMINAL_COMMANDS.length
    : Math.max(1, Math.min(TERMINAL_COMMANDS.length, Math.ceil(scrollReveal * TERMINAL_COMMANDS.length)));

  const [typedChars, setTypedChars] = useState(0);

  // Build flat string length of currently unlocked commands for smooth character typing
  const totalCharsTarget = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < unlockedCount; i += 1) {
      const block = TERMINAL_COMMANDS[i];
      sum += block.cmd.length + block.title.length + block.points.join('').length;
    }
    return sum;
  }, [unlockedCount]);

  useEffect(() => {
    if (!visible) {
      setTypedChars(0);
      return undefined;
    }
    if (reducedMotion) {
      setTypedChars(totalCharsTarget);
      return undefined;
    }

    const id = window.setInterval(() => {
      setTypedChars((prev) => {
        if (prev >= totalCharsTarget) return prev;
        return prev + 2;
      });
    }, 24);

    return () => window.clearInterval(id);
  }, [visible, totalCharsTarget, reducedMotion]);

  if (!visible) return null;

  // Frame inside the projected laptop screen with safe readable bounds
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const isMobile = vw < 768;

  const boxWidth = isMobile
    ? Math.min(vw - 24, 380)
    : Math.max(410, Math.min(540, (screenRect?.width || 440) * 1.12));
  const boxHeight = isMobile
    ? Math.min(vh * 0.52, 360)
    : Math.max(300, Math.min(390, (screenRect?.height || 310) * 1.12));

  const centerX = screenRect ? screenRect.left + screenRect.width * 0.5 : vw * 0.5;
  const centerY = screenRect ? screenRect.top + screenRect.height * 0.5 : vh * 0.48;

  const left = isMobile
    ? (vw - boxWidth) * 0.5
    : Math.max(20, Math.min(vw - boxWidth - 72, centerX - boxWidth * 0.5));
  const top = isMobile
    ? Math.max(76, vh - boxHeight - 76)
    : Math.max(80, Math.min(vh - boxHeight - 60, centerY - boxHeight * 0.5));

  let budget = typedChars;

  return (
    <motion.section
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      style={{ left, top, width: boxWidth, minHeight: boxHeight }}
      aria-label="SUFINEX Platform Terminal Capabilities"
      className="fixed z-20 flex flex-col overflow-hidden rounded-xl border border-[#78BE4B]/45 bg-[#09120D]/95 font-mono text-left shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85),0_0_24px_rgba(120,190,75,0.18)] backdrop-blur-md"
    >
      {/* Terminal Top Bar */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#101C15] px-3.5 py-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#B98550]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#78BE4B]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#59BCEB]" />
        </div>
        <span className="text-[11px] font-medium tracking-wide text-[#B9C7D9]">
          tenant@sufinex:~/workspace
        </span>
        <span className="rounded border border-[#78BE4B]/40 bg-[#78BE4B]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#78BE4B]">
          ACTIVE
        </span>
      </div>

      {/* Terminal Body */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-[11.5px] sm:text-[12.5px] leading-relaxed text-[#F1F4EA]">
        {TERMINAL_COMMANDS.slice(0, unlockedCount).map((block, idx) => {
          const cmdText = block.cmd.slice(0, Math.max(0, budget));
          budget -= block.cmd.length;

          const titleText = budget > 0 ? block.title.slice(0, budget) : '';
          budget -= block.title.length;

          const showBlockCursor =
            idx === unlockedCount - 1 && (typedChars < totalCharsTarget || idx === TERMINAL_COMMANDS.length - 1);

          return (
            <div key={block.cmd} className="space-y-1 border-b border-white/[0.06] pb-2 last:border-b-0 last:pb-0">
              <div className="flex items-center gap-1.5 text-[#78BE4B]">
                <span className="text-[#59BCEB]">$</span>
                <span>{cmdText}</span>
                {showBlockCursor && titleText.length === 0 && (
                  <span className="inline-block h-3.5 w-2 bg-[#78BE4B] animate-pulse" aria-hidden="true" />
                )}
              </div>

              {titleText && (
                <div className="pl-3 text-[12px] font-semibold text-[#59BCEB]">
                  ▸ {titleText}
                </div>
              )}

              {block.points.map((pt, pIdx) => {
                const ptText = budget > 0 ? pt.slice(0, budget) : '';
                budget -= pt.length;
                if (!ptText) return null;
                const isLastActive =
                  showBlockCursor &&
                  pIdx === block.points.length - 1 &&
                  ptText.length <= pt.length;

                return (
                  <div key={pt} className="pl-4 text-[#D4DFD5] flex items-start gap-1.5">
                    <span className="text-[#36A66B] select-none">✓</span>
                    <span>
                      {ptText}
                      {isLastActive && (
                        <span
                          className="ml-1 inline-block h-3.5 w-2 translate-y-[2px] bg-[#78BE4B] animate-pulse"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </motion.section>
  );
}

