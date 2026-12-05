import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useAuth } from '../../context/AuthContext';
import { SCENES, TERMINAL_COMMANDS, TOTAL_SCROLL_VH, sceneAt } from './config/scenes';
import useDeviceProfile from './hooks/useDeviceProfile';
import useLenis from './hooks/useLenis';
import useAssetLoader from './hooks/useAssetLoader';
import useMasterTimeline from './hooks/useMasterTimeline';
import { createLandingEngine } from './three/engine';
import { createAmbientAudio } from './audio/ambientSound';
import LoadingScreen from './ui/LoadingScreen';
import IntroGreeting from './ui/IntroGreeting';
import ScreenPullTransition from './ui/ScreenPullTransition';
import HeroContent from './ui/HeroContent';
import ScrollProgressRail from './ui/ScrollProgressRail';
import TopNav from './ui/TopNav';
import HandoffOverlay from './ui/HandoffOverlay';
import FallbackLanding from './ui/FallbackLanding';
import './landing-experience.css';

gsap.registerPlugin(ScrollTrigger);

const INTRO_SESSION_KEY = 'sf-intro-complete';
const SOUND_PREF_KEY = 'sf-ambient-sound';

/**
 * Orchestrates the SUFINEX Minecraft-inspired 3D landing experience:
 * - Scene 01: Real-progress loading screen
 * - Scene 02: Happy, energetic running host physically pulling the SUFINEX website into view
 * - Scene 03..07: Clear illuminated corporate floors + top-floor executive office entry
 * - Scene 08..09: Smooth zoom to Tenant's laptop with terminal typing presentation -> app handoff
 */
export default function LandingExperience({ reducedMotion: propReducedMotion = false, tier: propTier = 'desktop' }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { deviceTier, reducedMotion, canRun3D } = useDeviceProfile(propTier, propReducedMotion);

  const [contextLost, setContextLost] = useState(false);
  const threeEnabled = canRun3D && !contextLost;

  const {
    displayProgress,
    stageLabel,
    criticalReady,
    lazyReady,
    assetsRef,
    startLazyLoad,
  } = useAssetLoader(threeEnabled);

  const { stop: stopLenis, start: startLenis, scrollTo } = useLenis(threeEnabled);

  const pinWrapperRef = useRef(null);
  const canvasHostRef = useRef(null);
  const engineRef = useRef(null);
  const curtainSvgRef = useRef(null);
  const introTlRef = useRef(null);
  const audioRef = useRef(null);
  const handoffStartedRef = useRef(false);
  const prefetchedRef = useRef(false);
  const lastSceneIdRef = useRef('hero');

  const [phase, setPhase] = useState('loading'); // 'loading' | 'intro' | 'ready'
  const [loaderExiting, setLoaderExiting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [announcement, setAnnouncement] = useState('');
  const [showGreetingUi, setShowGreetingUi] = useState(false);
  const [handoffRect, setHandoffRect] = useState(null);
  const [handoffActive, setHandoffActive] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem(SOUND_PREF_KEY) === '1');

  const activeScene = useMemo(() => sceneAt(progress), [progress]);
  const scrollVh = TOTAL_SCROLL_VH[deviceTier] || TOTAL_SCROLL_VH.desktop;
  const showLaptopTerminal = phase === 'ready' && progress >= 0.64 && progress <= 0.94;

  // 1. Mount single persistent Three.js engine once critical assets finish
  useEffect(() => {
    if (!threeEnabled || !criticalReady || !canvasHostRef.current) return undefined;

    const engine = createLandingEngine(canvasHostRef.current, {
      deviceTier,
      reducedMotion,
      initialAssets: assetsRef.current,
      onContextLost: () => setContextLost(true),
      onFootstep: (intensity) => {
        audioRef.current?.playFootstep(intensity);
      },
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [threeEnabled, criticalReady, deviceTier, reducedMotion, assetsRef]);

  // Hydrate lazy-loaded office + 5 characters into active engine
  useEffect(() => {
    if (lazyReady && engineRef.current) {
      engineRef.current.hydrateLazyAssets(assetsRef.current);
    }
  }, [lazyReady, assetsRef]);

  // 2. Transition Scene 01 (loading) -> Scene 02 (intro) and start lazy prefetch
  useEffect(() => {
    if (!threeEnabled || !criticalReady || phase !== 'loading') return undefined;

    setLoaderExiting(true);
    startLazyLoad();
    stopLenis();

    const timer = window.setTimeout(() => {
      setPhase('intro');
    }, 420);

    return () => window.clearTimeout(timer);
  }, [threeEnabled, criticalReady, phase, startLazyLoad, stopLenis]);

  // 3. Scene 02: Cheerful greeting + high-speed energetic running character pulling SUFINEX website
  useEffect(() => {
    if (!threeEnabled || phase !== 'intro' || !engineRef.current) return undefined;

    const returningVisitor = Boolean(sessionStorage.getItem(INTRO_SESSION_KEY));
    const engine = engineRef.current;
    engine.setMode('intro');
    stopLenis();
    setShowGreetingUi(true);

    let cancelled = false;
    const timers = [];
    const wait = (ms) =>
      new Promise((resolve) => {
        const id = window.setTimeout(resolve, ms);
        timers.push(id);
      });

    const typeLine = async (str, baseMs, varianceMs) => {
      for (let i = 1; i <= str.length; i += 1) {
        if (cancelled) return;
        setTypedText(str.slice(0, i));
        await wait(baseMs + Math.random() * varianceMs);
      }
    };

    const backspaceLine = async (str, stepMs) => {
      for (let i = str.length - 1; i >= 0; i -= 1) {
        if (cancelled) return;
        setTypedText(str.slice(0, i));
        await wait(stepMs);
      }
    };

    const finishIntroToHero = () => {
      if (cancelled) return;
      sessionStorage.setItem(INTRO_SESSION_KEY, '1');
      if (curtainSvgRef.current) {
        curtainSvgRef.current.style.opacity = '0';
      }
      engine.state.introAnim.active = false;
      engine.state.introAnim.websiteEnterProgress = 1;
      engine.setMode('scroll');
      setShowGreetingUi(false);
      setPhase('ready');
      startLenis();
    };

    const updateCurtainEdgeShadow = () => {
      const svg = curtainSvgRef.current;
      if (!svg || !engineRef.current) return;
      const path = svg.querySelector('[data-shadow-path]');
      if (!path) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const { x, y } = engineRef.current.getIntroHandScreenPos();
      const clampedX = Math.max(-40, Math.min(w + 40, x));
      const curveLag = 36;
      const shadowW = 32;
      path.setAttribute(
        'd',
        `M ${clampedX + curveLag} 0 Q ${clampedX} ${y} ${clampedX + curveLag} ${h} L ${clampedX + curveLag + shadowW} ${h} Q ${clampedX + shadowW} ${y} ${clampedX + curveLag + shadowW} 0 Z`
      );
      svg.style.opacity = '1';
    };

    const runIntroSequence = async () => {
      const anim = engine.state.introAnim;
      anim.active = true;
      anim.stage = 'hello';
      anim.xRatio = 0;
      anim.facingY = 0;
      anim.pullEdgeRatio = 1;
      anim.websiteEnterProgress = 0;

      if (!returningVisitor) {
        anim.wavePhase = 1;
        await typeLine('Hello....', 58, 22);
        setAnnouncement('Hello');
        anim.wavePhase = 0;
        await wait(140);

        await backspaceLine('Hello....', 24);
        anim.openHandAmount = 1;
        await typeLine('Welcome to our platform', 48, 18);
        setAnnouncement('Welcome to our platform');
        await wait(420);
        setShowCursor(false);
        anim.openHandAmount = 0;
      } else {
        anim.openHandAmount = 1;
        setTypedText('Welcome to our platform');
        setAnnouncement('Welcome to our platform');
        await wait(420);
        setShowCursor(false);
        anim.openHandAmount = 0;
      }

      if (cancelled) return;
      setShowGreetingUi(false);

      // Character turns right -> jogs to edge -> grips tow-cord -> turns left ->
      // sprints rapidly while pulling the SUFINEX website smoothly into the scene!
      const tl = gsap.timeline({ onComplete: finishIntroToHero });
      introTlRef.current = tl;

      const sprintDur = returningVisitor ? 1.05 : 1.55;

      tl.set(anim, { stage: 'turnRight' })
        .to(anim, { facingY: Math.PI / 2, duration: 0.25, ease: 'power2.inOut' })
        .set(anim, { stage: 'walkRight' })
        .to(anim, { xRatio: 0.88, walkCycle: Math.PI * 4, duration: 0.65, ease: 'power1.inOut' })
        .set(anim, { stage: 'grab' })
        .to(anim, { grabStretch: 1, duration: 0.2, ease: 'power2.out' })
        .set(anim, { stage: 'turnLeft' })
        .to(anim, { facingY: -Math.PI / 2, duration: 0.22, ease: 'power2.inOut' })
        .call(() => {
          engine.setMode('hero-reveal');
        })
        .set(anim, { stage: 'pullLeft' })
        // Character sprints very fast with high-cadence walkCycle
        .to(
          anim,
          {
            xRatio: -1.36,
            pullEdgeRatio: 0,
            walkCycle: Math.PI * 18,
            duration: sprintDur,
            ease: 'power2.inOut',
            onUpdate: updateCurtainEdgeShadow,
          },
          'sprint'
        )
        // Website/building enters gradually and smoothly at a slower pace behind the runner
        .to(
          anim,
          {
            websiteEnterProgress: 1,
            duration: sprintDur * 1.04,
            ease: 'power2.out',
          },
          'sprint'
        );
    };

    runIntroSequence();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
      introTlRef.current?.kill();
      introTlRef.current = null;
    };
  }, [threeEnabled, phase, stopLenis, startLenis]);

  const handleSkipIntro = useCallback(() => {
    introTlRef.current?.kill();
    introTlRef.current = null;
    sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    if (curtainSvgRef.current) {
      curtainSvgRef.current.style.opacity = '0';
    }
    if (engineRef.current) {
      engineRef.current.state.introAnim.active = false;
      engineRef.current.state.introAnim.websiteEnterProgress = 1;
      engineRef.current.setMode('scroll');
    }
    setShowGreetingUi(false);
    setPhase('ready');
    startLenis();
  }, [startLenis]);

  // 4. Master ScrollTrigger progress handler
  const handleScrollProgress = useCallback(
    (p) => {
      setProgress(p);
      if (engineRef.current) {
        engineRef.current.state.progress = p;
      }

      const currentScene = sceneAt(p);
      if (currentScene.id !== lastSceneIdRef.current) {
        lastSceneIdRef.current = currentScene.id;
        const idx = SCENES.findIndex((s) => s.id === currentScene.id);
        audioRef.current?.playSceneTransition(Math.max(0, idx));
      }

      if (p >= 0.72 && !prefetchedRef.current) {
        prefetchedRef.current = true;
        if (isAuthenticated) {
          import('../../pages/dashboard/Dashboard').catch(() => {});
        } else {
          import('../../pages/auth/Login').catch(() => {});
        }
      }

      if (p < 0.96 && handoffStartedRef.current && !handoffActive) {
        handoffStartedRef.current = false;
      }
    },
    [isAuthenticated, handoffActive]
  );

  useMasterTimeline({
    enabled: threeEnabled && phase === 'ready',
    pinWrapperRef,
    stickyTargetSelector: '.sf3d-sticky',
    onProgress: handleScrollProgress,
  });

  // 5. Scene 09 automatic FLIP handoff once Tenant laptop zoom completes
  useEffect(() => {
    if (phase !== 'ready' || progress < 0.985 || handoffStartedRef.current) return undefined;

    handoffStartedRef.current = true;
    const timer = window.setTimeout(() => {
      if (!engineRef.current) return;
      const rect = engineRef.current.getTenantScreenRect();
      setHandoffRect(rect);
      setHandoffActive(true);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [phase, progress]);

  const completeHandoffNavigation = useCallback(() => {
    stopLenis();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    engineRef.current?.dispose();
    engineRef.current = null;
    audioRef.current?.dispose();
    audioRef.current = null;
    navigate(isAuthenticated ? '/dashboard' : '/login');
  }, [stopLenis, navigate, isAuthenticated]);

  const handleSkipToPlatform = useCallback(() => {
    stopLenis();
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    engineRef.current?.dispose();
    engineRef.current = null;
    audioRef.current?.dispose();
    audioRef.current = null;
    navigate(isAuthenticated ? '/dashboard' : '/login');
  }, [stopLenis, navigate, isAuthenticated]);

  // 6. Desktop mouse parallax
  useEffect(() => {
    if (!threeEnabled || deviceTier === 'mobile') return undefined;
    const onPointerMove = (e) => {
      if (!engineRef.current) return;
      engineRef.current.state.pointerX = e.clientX / window.innerWidth - 0.5;
      engineRef.current.state.pointerY = 0.5 - e.clientY / window.innerHeight;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [threeEnabled, deviceTier]);

  // 7. Ambient sound toggle (muted by default; only plays after explicit user interaction)
  const handleToggleSound = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = createAmbientAudio();
    }
    setSoundEnabled((prev) => {
      const next = !prev;
      localStorage.setItem(SOUND_PREF_KEY, next ? '1' : '0');
      if (next) {
        audioRef.current.start();
      } else {
        audioRef.current.stop();
      }
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
    };
  }, []);

  // 8. Jump to a scene via Lenis scrollTo()
  const jumpToScene = useCallback(
    (sceneId) => {
      const target = SCENES.find((s) => s.id === sceneId);
      if (!target || !pinWrapperRef.current) return;
      const maxScroll = Math.max(1, pinWrapperRef.current.offsetHeight - window.innerHeight);
      const offset = pinWrapperRef.current.offsetTop + maxScroll * (target.start + (target.end - target.start) * 0.45);
      scrollTo(offset, { duration: 1.25 });
    },
    [scrollTo]
  );

  if (!threeEnabled) {
    return <FallbackLanding isAuthenticated={isAuthenticated} reducedMotion={reducedMotion} />;
  }

  return (
    <div id="top" className="sf3d-root bg-midnight text-snow">
      <TopNav
        progress={phase === 'ready' ? progress : 0}
        isAuthenticated={isAuthenticated}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onSkipToPlatform={handleSkipToPlatform}
      />

      <div ref={pinWrapperRef} style={{ height: `${scrollVh}vh` }} className="relative w-full">
        <div className="sf3d-sticky sticky top-0 h-screen w-full overflow-hidden">
          {/* Single Persistent Three.js Canvas */}
          <div ref={canvasHostRef} className="sf3d-canvas absolute inset-0 z-0" aria-hidden="true" />

          {/* Scene 02 Curtain Edge Shadow SVG */}
          <ScreenPullTransition ref={curtainSvgRef} />

          {/* Scene 03 Right-Side Split Hero */}
          <HeroContent
            progress={progress}
            revealed={phase === 'ready'}
            onExplore={() => jumpToScene('lights')}
            reducedMotion={reducedMotion}
          />

          {/* Tasteful lazy-asset hold notice if visitor jumps immediately before lazy GLBs complete */}
          {phase === 'ready' && progress >= 0.32 && !lazyReady && (
            <div className="fixed top-20 left-1/2 z-30 -translate-x-1/2 rounded-full border border-ice/30 bg-midnight/80 px-4 py-1.5 text-xs font-medium text-ice backdrop-blur-md">
              Loading office interior…
            </div>
          )}

          {/* Screen-reader accessible summary for Scene 08 3D laptop terminal */}
          {showLaptopTerminal && (
            <section className="sr-only" aria-label="SUFINEX Platform Terminal Capabilities">
              {TERMINAL_COMMANDS.map((block) => (
                <div key={block.cmd}>
                  <h3>{block.title}</h3>
                  <ul>
                    {block.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}

          {/* Clickable Scroll Progress Rail */}
          {phase === 'ready' && (
            <ScrollProgressRail
              progress={progress}
              activeScene={activeScene}
              onJump={jumpToScene}
            />
          )}

          {/* Scene 02 Greeting Typewriter + Skip Button */}
          <IntroGreeting
            text={typedText}
            showCursor={showCursor}
            announcement={announcement}
            visible={phase === 'intro' && showGreetingUi}
            onSkip={handleSkipIntro}
          />

          {/* Scene 01 Cinematic Loading Experience */}
          {phase === 'loading' && (
            <LoadingScreen
              progress={displayProgress}
              stageLabel={stageLabel}
              exiting={loaderExiting}
            />
          )}

          {/* Scene 09 FLIP Laptop Screen Handoff */}
          <HandoffOverlay
            active={handoffActive}
            startRect={handoffRect}
            onComplete={completeHandoffNavigation}
          />
        </div>
      </div>
    </div>
  );
}
