import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { ASSET_MANIFEST, LOADER_STAGES } from '../config/scenes';

/**
 * Manages real asset loading through a single THREE.LoadingManager and one shared
 * DRACOLoader pointed at the local /draco/ decoder directory.
 * Weights critical GLB models at 85% and fonts + decoder readiness at 15%.
 * Lazy-loads the office interior and employee team models after the intro starts.
 */
export default function useAssetLoader(enabled = true) {
  const [displayProgress, setDisplayProgress] = useState(enabled ? 1 : 100);
  const [stageLabel, setStageLabel] = useState(LOADER_STAGES[0].label);
  const [criticalReady, setCriticalReady] = useState(!enabled);
  const [lazyReady, setLazyReady] = useState(!enabled);
  const [loadFailed, setLoadFailed] = useState(false);

  const realProgressRef = useRef(enabled ? 0 : 1);
  const displayProgressRef = useRef(enabled ? 1 : 100);
  const assetsRef = useRef({
    introHost: null,
    buildingShell: null,
    officeInterior: null,
    charactersTeam: null,
  });
  const dracoRef = useRef(null);
  const disposedRef = useRef(false);

  useEffect(() => {
    if (!enabled) return undefined;
    disposedRef.current = false;

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    dracoLoader.preload();
    dracoRef.current = dracoLoader;

    let modelWeight = 0; // 0..0.85
    let envWeight = 0; // 0..0.15

    const syncRealProgress = () => {
      const total = Math.min(1, modelWeight + envWeight);
      realProgressRef.current = total;
    };

    // Track fonts & Draco decoder warmup (15%)
    const fontPromise = (document.fonts ? document.fonts.ready : Promise.resolve())
      .then(() => {
        envWeight = 0.15;
        syncRealProgress();
      })
      .catch(() => {
        envWeight = 0.15;
        syncRealProgress();
      });

    // Real THREE.LoadingManager for critical GLB assets (85%)
    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, itemsLoaded, itemsTotal) => {
      if (itemsTotal > 0) {
        modelWeight = (itemsLoaded / itemsTotal) * 0.85;
        syncRealProgress();
      }
    };

    const gltfLoader = new GLTFLoader(manager);
    gltfLoader.setDRACOLoader(dracoLoader);

    const loadWithTimeout = (url, timeoutMs = 15000) =>
      new Promise((resolve) => {
        let settled = false;
        const timer = window.setTimeout(() => {
          if (!settled) {
            settled = true;
            console.warn(`[3D Loader] Timeout loading ${url}; using procedural fallback.`);
            resolve(null);
          }
        }, timeoutMs);

        gltfLoader.load(
          url,
          (gltf) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            resolve(gltf.scene);
          },
          undefined,
          (err) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            console.error(`[3D Loader] Failed loading ${url}:`, err);
            resolve(null);
          }
        );
      });

    // Smoothly ease displayed percentage toward real progress without ever running ahead
    let rafId = 0;
    const easeCounter = () => {
      if (disposedRef.current) return;
      const targetPct = Math.max(1, Math.round(realProgressRef.current * 100));
      const current = displayProgressRef.current;
      const next = current < targetPct ? Math.min(targetPct, current + Math.max(1, (targetPct - current) * 0.18)) : current;

      if (Math.round(next) !== Math.round(current)) {
        const rounded = Math.min(targetPct, Math.round(next));
        displayProgressRef.current = next;
        setDisplayProgress(rounded);
        const stage = LOADER_STAGES.find((s) => rounded <= s.max) || LOADER_STAGES[LOADER_STAGES.length - 1];
        setStageLabel(stage.label);
      } else {
        displayProgressRef.current = next;
      }

      if (displayProgressRef.current < 99.6 || realProgressRef.current < 1) {
        rafId = window.requestAnimationFrame(easeCounter);
      } else {
        setDisplayProgress(100);
        setStageLabel(LOADER_STAGES[LOADER_STAGES.length - 1].label);
      }
    };
    rafId = window.requestAnimationFrame(easeCounter);

    Promise.all([
      fontPromise,
      loadWithTimeout(ASSET_MANIFEST.critical.introHost),
      loadWithTimeout(ASSET_MANIFEST.critical.buildingShell),
    ]).then(([, introHost, buildingShell]) => {
      if (disposedRef.current) return;
      assetsRef.current.introHost = introHost;
      assetsRef.current.buildingShell = buildingShell;
      modelWeight = 0.85;
      envWeight = 0.15;
      syncRealProgress();

      // Hold ~300ms after reaching 100% before transitioning into Scene 02
      window.setTimeout(() => {
        if (!disposedRef.current) {
          setDisplayProgress(100);
          setCriticalReady(true);
        }
      }, 300);
    }).catch((err) => {
      console.error('[3D Loader] Critical load failed:', err);
      if (!disposedRef.current) {
        setLoadFailed(true);
        setCriticalReady(true);
      }
    });

    return () => {
      disposedRef.current = true;
      window.cancelAnimationFrame(rafId);
      if (dracoRef.current) {
        dracoRef.current.dispose();
        dracoRef.current = null;
      }
    };
  }, [enabled]);

  /**
   * Prefetches office-interior.glb and characters-team.glb during idle time
   * once Scene 02 starts, sharing the single DRACOLoader instance.
   */
  const startLazyLoad = useCallback(() => {
    if (!enabled || lazyReady || !dracoRef.current) return;

    const run = () => {
      if (disposedRef.current || !dracoRef.current) return;
      const lazyLoader = new GLTFLoader();
      lazyLoader.setDRACOLoader(dracoRef.current);

      const loadOne = (url) =>
        new Promise((resolve) => {
          const timer = window.setTimeout(() => resolve(null), 15000);
          lazyLoader.load(
            url,
            (gltf) => {
              window.clearTimeout(timer);
              resolve(gltf.scene);
            },
            undefined,
            (err) => {
              window.clearTimeout(timer);
              console.warn(`[3D Loader] Lazy load fallback for ${url}:`, err);
              resolve(null);
            }
          );
        });

      Promise.all([
        loadOne(ASSET_MANIFEST.lazy.officeInterior),
        loadOne(ASSET_MANIFEST.lazy.charactersTeam),
      ]).then(([officeInterior, charactersTeam]) => {
        if (disposedRef.current) return;
        assetsRef.current.officeInterior = officeInterior;
        assetsRef.current.charactersTeam = charactersTeam;
        setLazyReady(true);
      });
    };

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(run, { timeout: 500 });
    } else {
      window.setTimeout(run, 120);
    }
  }, [enabled, lazyReady]);

  return {
    displayProgress,
    stageLabel,
    criticalReady,
    lazyReady,
    loadFailed,
    assetsRef,
    startLazyLoad,
  };
}

