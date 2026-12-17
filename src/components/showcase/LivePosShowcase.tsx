import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useSmoothScroll } from '../../context/SmoothScrollContext';
import {
  CORE_SCENES,
  PLATFORM_SCENES,
  PRESET_SCENES,
  SHOWCASE_SEQUENCE,
  type CoreSceneId,
  type ShowcaseSceneId,
} from './showcaseData';
import { ShowcaseSceneCanvas } from './ShowcaseScenes';

interface LivePosShowcaseProps {
  onSceneChange?: (sceneId: CoreSceneId) => void;
}

const AMBIENT_PARTICLES = [
  { left: '8%', top: '18%', size: 4, color: '#A78BFA', delay: '0s' },
  { left: '19%', top: '74%', size: 3, color: '#00C896', delay: '1.1s' },
  { left: '37%', top: '12%', size: 3, color: '#DDA7FF', delay: '2.2s' },
  { left: '58%', top: '84%', size: 4, color: '#6366F1', delay: '0.6s' },
  { left: '76%', top: '16%', size: 3, color: '#F6DFB8', delay: '1.7s' },
  { left: '91%', top: '68%', size: 4, color: '#A78BFA', delay: '2.8s' },
] as const;

export function LivePosShowcase({ onSceneChange }: LivePosShowcaseProps) {
  const { stop, start } = useSmoothScroll();

  const [sceneIndex, setSceneIndex] = useState<number>(() =>
    SHOWCASE_SEQUENCE.findIndex((s) => s.id === 'utility')
  );
  const [step, setStep] = useState<number>(0);
  const [userPaused, setUserPaused] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [tabHidden, setTabHidden] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [hudVisible, setHudVisible] = useState<boolean>(true);

  const stageSectionRef = useRef<HTMLDivElement | null>(null);
  const fullscreenOverlayRef = useRef<HTMLDivElement | null>(null);
  const embeddedProgressRef = useRef<HTMLDivElement | null>(null);
  const fullscreenProgressRef = useRef<HTMLDivElement | null>(null);
  const elapsedMsRef = useRef<number>(0);
  const nativeFsEnteredRef = useRef<boolean>(false);
  const hudTimerRef = useRef<number | null>(null);

  const activeScene = SHOWCASE_SEQUENCE[sceneIndex] ?? SHOWCASE_SEQUENCE[1];
  const isCore = activeScene.isCoreScene;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const handleVisibility = () => setTabHidden(document.hidden);
    handleVisibility();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  useEffect(() => {
    const el = stageSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setIsVisible(visible);
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (onSceneChange && activeScene.isCoreScene) {
      onSceneChange(activeScene.id as CoreSceneId);
    }
  }, [activeScene.id, activeScene.isCoreScene, onSceneChange]);

  const resetProgressBars = useCallback(() => {
    elapsedMsRef.current = 0;
    setStep(0);
    if (embeddedProgressRef.current) {
      embeddedProgressRef.current.style.transform = 'scaleX(0)';
    }
    if (fullscreenProgressRef.current) {
      fullscreenProgressRef.current.style.transform = 'scaleX(0)';
    }
  }, []);

  const jumpToScene = useCallback(
    (targetId: ShowcaseSceneId) => {
      const idx = SHOWCASE_SEQUENCE.findIndex((s) => s.id === targetId);
      if (idx >= 0) {
        setSceneIndex(idx);
        resetProgressBars();
      }
    },
    [resetProgressBars]
  );

  const handleNext = useCallback(() => {
    setSceneIndex((prev) => {
      if (!isFullscreen) {
        const current = SHOWCASE_SEQUENCE[prev];
        const coreIdx = CORE_SCENES.findIndex((c) => c.id === current?.id);
        const nextCore = CORE_SCENES[(coreIdx + 1) % CORE_SCENES.length];
        return SHOWCASE_SEQUENCE.findIndex((s) => s.id === nextCore.id);
      }
      return (prev + 1) % SHOWCASE_SEQUENCE.length;
    });
    resetProgressBars();
  }, [isFullscreen, resetProgressBars]);

  const handlePrev = useCallback(() => {
    setSceneIndex((prev) => {
      if (!isFullscreen) {
        const current = SHOWCASE_SEQUENCE[prev];
        const coreIdx = CORE_SCENES.findIndex((c) => c.id === current?.id);
        const prevCore =
          CORE_SCENES[(coreIdx - 1 + CORE_SCENES.length) % CORE_SCENES.length];
        return SHOWCASE_SEQUENCE.findIndex((s) => s.id === prevCore.id);
      }
      return (prev - 1 + SHOWCASE_SEQUENCE.length) % SHOWCASE_SEQUENCE.length;
    });
    resetProgressBars();
  }, [isFullscreen, resetProgressBars]);

  const handleReplay = useCallback(() => {
    setUserPaused(false);
    jumpToScene(isFullscreen ? 'intro' : 'utility');
  }, [isFullscreen, jumpToScene]);

  const togglePlayPause = useCallback(() => {
    setUserPaused((p) => !p);
  }, []);

  const shouldPlay = (isFullscreen || isVisible) && !userPaused && !reducedMotion && !tabHidden;

  useEffect(() => {
    if (!shouldPlay) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(now - lastTs, 120);
      lastTs = now;

      elapsedMsRef.current += dt;
      const duration = activeScene.durationMs;
      const ratio = Math.min(1, elapsedMsRef.current / duration);

      if (embeddedProgressRef.current) {
        embeddedProgressRef.current.style.transform = `scaleX(${ratio})`;
      }
      if (fullscreenProgressRef.current) {
        fullscreenProgressRef.current.style.transform = `scaleX(${ratio})`;
      }

      const nextStep =
        ratio < 0.14 ? 0 : ratio < 0.36 ? 1 : ratio < 0.58 ? 2 : ratio < 0.8 ? 3 : 4;
      setStep((prev) => (prev === nextStep ? prev : nextStep));

      if (ratio >= 1) {
        handleNext();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeScene.durationMs, handleNext, sceneIndex, shouldPlay]);

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {
        // Ignore if document is no longer fullscreen
      });
    }
    nativeFsEnteredRef.current = false;
  }, []);

  const enterFullscreen = useCallback(() => {
    setIsFullscreen(true);
    setUserPaused(false);
    setHudVisible(true);
    jumpToScene('intro');
  }, [jumpToScene]);

  useEffect(() => {
    if (!isFullscreen) {
      start();
      document.body.style.overflow = '';
      return;
    }

    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const el = fullscreenOverlayRef.current;
    if (el?.requestFullscreen) {
      el.requestFullscreen()
        .then(() => {
          nativeFsEnteredRef.current = true;
        })
        .catch(() => {
          nativeFsEnteredRef.current = false;
        });
    }

    const onFsChange = () => {
      if (nativeFsEnteredRef.current && !document.fullscreenElement) {
        nativeFsEnteredRef.current = false;
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);

    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.body.style.overflow = prevOverflow;
      start();
    };
  }, [isFullscreen, start, stop]);

  useEffect(() => {
    if (!isFullscreen) return;

    const bumpHud = () => {
      setHudVisible(true);
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
      hudTimerRef.current = window.setTimeout(() => {
        setHudVisible(false);
      }, 2600);
    };

    bumpHud();

    const onKeyDown = (e: KeyboardEvent) => {
      bumpHud();
      if (e.key === 'Escape') {
        e.preventDefault();
        exitFullscreen();
      } else if (e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleReplay();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousemove', bumpHud, { passive: true });
    window.addEventListener('touchstart', bumpHud, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousemove', bumpHud);
      window.removeEventListener('touchstart', bumpHud);
      if (hudTimerRef.current !== null) {
        window.clearTimeout(hudTimerRef.current);
      }
    };
  }, [exitFullscreen, handleNext, handlePrev, handleReplay, isFullscreen, togglePlayPause]);

  const coreCounterLabel = isCore
    ? `${activeScene.indexLabel} / 08`
    : activeScene.id === 'intro'
      ? 'INTRO'
      : 'OUTRO';

  return (
    <>
      <div
        ref={stageSectionRef}
        className="mx-auto mt-8 w-full max-w-[900px] rounded-2xl border border-[#A78BFA]/35 bg-[#090616]/95 p-2.5 shadow-[0_28px_70px_-24px_rgba(10,5,32,0.88),inset_0_1px_0_0_rgba(232,232,240,0.12)] sm:rounded-3xl sm:p-4"
      >
        {/* Top Theater Header + Active Scene Callout */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2.5 px-1">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
              <span style={{ color: activeScene.accentHex }}>{activeScene.eyebrow}</span>
              <span aria-hidden="true" className="text-white/30">
                ·
              </span>
              <span className="font-mono-tabular text-[#F6DFB8]">{coreCounterLabel}</span>
            </div>
            <p className="mt-0.5 text-xs text-slate-300">{activeScene.callout}</p>
          </div>

          <button
            type="button"
            onClick={enterFullscreen}
            className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-xl border border-[#A78BFA]/40 bg-[#1B1040] px-3 py-1.5 text-xs font-semibold text-white transition-all hover:border-[#DDA7FF] hover:bg-[#271759] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec]"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#F6DFB8]" aria-hidden="true" />
            <span>Present Fullscreen</span>
          </button>
        </div>

        {/* Medium 16:9 Presentation Stage (~868x488px on desktop, proportional on tablet/mobile) */}
        <div className="relative min-h-[380px] w-full overflow-hidden rounded-xl border border-white/15 bg-[#080B12] shadow-inner sm:min-h-[400px] sm:rounded-2xl md:aspect-video md:min-h-0">
          {!reducedMotion && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              {AMBIENT_PARTICLES.map((p, i) => (
                <span
                  key={i}
                  className="syn-emblem-float absolute rounded-full opacity-35"
                  style={{
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    animationDelay: p.delay,
                  }}
                />
              ))}
            </div>
          )}

          <div className="relative z-10 h-full w-full">
            <ShowcaseSceneCanvas
              sceneId={activeScene.id}
              step={step}
              reducedMotion={reducedMotion}
            />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/10"
          >
            <div
              ref={embeddedProgressRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#4F46E5] via-[#C952EC] to-[#00C896] will-change-transform"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>

        {/* Grouped Scene Controls: Business Presets + Platform Modules + Transport */}
        <div className="mt-3 flex flex-col justify-between gap-2.5 pt-0.5">
          <div
            role="tablist"
            aria-label="Business presets and platform modules"
            className="flex flex-wrap items-center justify-between gap-2"
          >
            {/* Business Presets Switcher Group */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#F6DFB8]">
                Presets
              </span>
              {PRESET_SCENES.map((scene) => {
                const selected = scene.id === activeScene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => jumpToScene(scene.id)}
                    className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec] ${
                      selected
                        ? 'border-white/45 bg-white/14 text-white shadow-[0_6px_18px_-6px_rgba(124,58,237,0.55)]'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: scene.accentHex }}
                    />
                    <span className="whitespace-nowrap">{scene.shortTitle}</span>
                  </button>
                );
              })}
            </div>

            {/* Core Platform Scenes */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Core
              </span>
              {PLATFORM_SCENES.map((scene) => {
                const selected = scene.id === activeScene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => jumpToScene(scene.id)}
                    className={`inline-flex min-h-[32px] shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec] ${
                      selected
                        ? 'border-[#DDA7FF]/70 bg-gradient-to-r from-[#4F46E5]/85 to-[#7C3AED]/85 text-white'
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:bg-white/[0.08] hover:text-white'
                    }`}
                  >
                    <span className="font-mono-tabular text-[10px] text-[#F6DFB8]">
                      {scene.indexLabel}
                    </span>
                    <span className="whitespace-nowrap">{scene.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Transport Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2">
            <span className="font-mono-tabular text-[10px] text-slate-400">
              {activeScene.title} · {coreCounterLabel}
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous feature scene"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={userPaused || reducedMotion ? 'Play presentation' : 'Pause presentation'}
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.08] px-2.5 text-[11px] font-semibold text-white transition-colors hover:border-[#DDA7FF]/60 hover:bg-white/14 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec]"
              >
                {userPaused || reducedMotion ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-[#00C896]" aria-hidden="true" />
                    <span>Play</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[#DDA7FF]" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next feature scene"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-slate-200 transition-colors hover:border-white/30 hover:bg-white/10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay presentation from beginning"
                className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-white/30 hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c952ec]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Replay</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* FULLSCREEN PRESENTATION MODE (16:9 Studio Canvas for Screen Recording) */}
      {isFullscreen && (
        <div
          ref={fullscreenOverlayRef}
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label="Synoracle POS Fullscreen Presentation Mode"
          className="fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#06050D] p-3 select-none sm:p-6"
        >
          <div className="mb-2.5 flex w-[min(96vw,calc(84dvh*16/9))] max-w-full items-center justify-between gap-3 px-1">
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="font-mono-tabular font-bold text-[#F6DFB8]">
                {activeScene.indexLabel}
              </span>
              <span className="truncate font-display font-bold text-white">
                {activeScene.title}
              </span>
              <span aria-hidden="true" className="hidden text-white/30 sm:inline">
                ·
              </span>
              <span className="hidden truncate text-slate-300 sm:inline">
                {activeScene.eyebrow}
              </span>
            </div>
            <span className="font-mono-tabular shrink-0 text-[11px] font-semibold text-[#DDA7FF]">
              Synoracle POS
            </span>
          </div>

          <div className="relative flex aspect-video w-[min(96vw,calc(84dvh*16/9))] max-w-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#080B12] shadow-[0_40px_120px_rgba(0,0,0,0.92)]">
            <div className="h-full w-full">
              <ShowcaseSceneCanvas
                sceneId={activeScene.id}
                step={step}
                reducedMotion={reducedMotion}
              />
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[3px] bg-white/10"
            >
              <div
                ref={fullscreenProgressRef}
                className="h-full w-full origin-left bg-gradient-to-r from-[#4F46E5] via-[#C952EC] to-[#00C896] will-change-transform"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          </div>

          <div
            className={`mt-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-[#0D0A1C]/90 px-3 py-1.5 backdrop-blur-md transition-opacity duration-500 ${
              hudVisible || userPaused ? 'opacity-95' : 'opacity-15 hover:opacity-95'
            }`}
          >
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous scene"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={togglePlayPause}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
            >
              {userPaused ? (
                <>
                  <Play className="h-3.5 w-3.5 text-[#00C896]" aria-hidden="true" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="h-3.5 w-3.5 text-[#DDA7FF]" aria-hidden="true" />
                  <span>Pause</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next scene"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Restart</span>
            </button>

            <span aria-hidden="true" className="h-4 w-px bg-white/15" />

            <div className="hidden items-center gap-1 lg:flex">
              {SHOWCASE_SEQUENCE.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToScene(s.id)}
                  className={`rounded-md px-2 py-1 font-mono-tabular text-[10px] font-semibold transition-colors cursor-pointer ${
                    s.id === activeScene.id
                      ? 'bg-[#7C3AED] text-white'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {s.shortTitle}
                </button>
              ))}
            </div>

            <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 lg:inline-block" />

            <button
              type="button"
              onClick={exitFullscreen}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 px-2.5 text-xs font-semibold text-[#F6DFB8] hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Exit</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
