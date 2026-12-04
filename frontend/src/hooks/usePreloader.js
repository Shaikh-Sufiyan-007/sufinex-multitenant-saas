import { useEffect, useRef, useState } from 'react';

/**
 * Readiness from named signals, never a blind timer.
 *
 * `minMs` keeps the bar on screen long enough to be seen (a 40 ms flash reads
 * as a glitch); `capMs` is the guarantee that a signal which never arrives —
 * a font that fails to load, a context that cannot be created — cannot leave
 * the visitor standing behind an infinite loader.
 */
export default function usePreloader(signals, { minMs = 620, capMs = 3200 } = {}) {
  const latest = useRef(signals);
  latest.current = signals;

  const [state, setState] = useState({ progress: 0, ready: false });

  useEffect(() => {
    const started = performance.now();
    let timer = 0;
    let stopped = false;

    const tick = () => {
      if (stopped) return;

      const elapsed = performance.now() - started;
      const entries = Object.values(latest.current);
      const achieved = entries.filter(Boolean).length;
      const signalPart = entries.length ? achieved / entries.length : 1;
      const timePart = Math.min(1, elapsed / minMs);
      const progress = Math.min(1, 0.82 * signalPart + 0.18 * timePart);

      if (elapsed >= capMs || (progress >= 1 && achieved === entries.length)) {
        setState({ progress: 1, ready: true });
        return;
      }

      setState({ progress, ready: false });
      /* ~6 fps is plenty for a bar and keeps the preloader off the critical
         path of the first WebGL frame. */
      timer = window.setTimeout(tick, 160);
    };

    tick();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [minMs, capMs]);

  return state;
}
