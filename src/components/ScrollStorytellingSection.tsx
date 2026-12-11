import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Cpu, GitBranch, Layers, Network } from 'lucide-react';
import { STORYTELLING_STAGES, StoryStage } from '../data/landingStoryStatsData';
import { useGlobeViewportZone, useScene } from '../context/SceneContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { AppRoute } from '../hooks/useRouter';
import { RevealBlock } from './MotionPrimitives';
import { SynoracleBrandLockup } from './SynoracleBrandLockup';

interface ScrollStorytellingSectionProps {
  onNavigate: (path: AppRoute) => void;
}

const STAGE_ICONS: Record<StoryStage['id'], typeof Compass> = {
  discover: Compass,
  imagine: Layers,
  build: Cpu,
  transform: GitBranch,
  connect: Network,
};

export function ScrollStorytellingSection({ onNavigate }: ScrollStorytellingSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const { setEnergyBoost, setStoryState } = useScene();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Array<HTMLDivElement | null>>([]);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const mobileProgressBarRef = useRef<HTMLDivElement | null>(null);
  const outerRingRef = useRef<HTMLDivElement | null>(null);
  const innerRingRef = useRef<HTMLDivElement | null>(null);
  const nodesRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);

  useGlobeViewportZone('storytelling', containerRef);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let isVisible = false;
    let cachedWindowHeight = window.innerHeight;
    let cachedTop = 0;
    let cachedHeight = 0;
    let lastProgress = -1;

    const measureContainer = () => {
      const rect = container.getBoundingClientRect();
      cachedWindowHeight = window.innerHeight;
      cachedHeight = rect.height;
      cachedTop = rect.top + window.scrollY;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-index'));
            if (!isNaN(idx) && idx !== activeIndexRef.current) {
              activeIndexRef.current = idx;
              setActiveIndex(idx);
            }
          }
        });
      },
      { rootMargin: '-20% 0px -40% 0px', threshold: 0.1 }
    );

    chapterRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    const updateScroll = () => {
      rafId = 0;
      if (!container || !isVisible || cachedHeight <= 0) return;

      const rectTop = cachedTop - window.scrollY;
      const rectBottom = rectTop + cachedHeight;
      const start = rectTop - cachedWindowHeight;
      const end = rectBottom;
      const total = end - start;
      if (total <= 0) return;
      const progress = Math.max(0, Math.min(1, (0 - start) / total));

      if (Math.abs(progress - lastProgress) < 0.0005) return;
      lastProgress = progress;

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.04, progress)})`;
      }
      if (mobileProgressBarRef.current) {
        mobileProgressBarRef.current.style.transform = `scaleX(${Math.max(0.04, progress)})`;
      }
      if (outerRingRef.current) {
        outerRingRef.current.style.transform = `translate(-50%, -50%) rotate(${progress * 220}deg)`;
      }
      if (innerRingRef.current) {
        innerRingRef.current.style.transform = `translate(-50%, -50%) rotate(${-progress * 165}deg)`;
      }
      if (nodesRef.current) {
        nodesRef.current.style.transform = `translateY(${(0.5 - progress) * 26}px)`;
      }

      const inRange = progress > 0.05 && progress < 0.95;
      setEnergyBoost(inRange ? 0.2 + activeIndexRef.current * 0.12 : 0);
      setStoryState(activeIndexRef.current, inRange ? progress : 0);
    };

    const onScroll = () => {
      if (!rafId && isVisible) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    const onResize = () => {
      measureContainer();
      lastProgress = -1;
      onScroll();
    };

    const layoutObserver = new ResizeObserver(() => {
      measureContainer();
      lastProgress = -1;
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(updateScroll);
      }
    });
    layoutObserver.observe(container);
    layoutObserver.observe(document.body);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) {
          measureContainer();
          lastProgress = -1;
          updateScroll();
        }
      },
      { rootMargin: '100px' }
    );
    visibilityObserver.observe(container);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    measureContainer();
    updateScroll();

    return () => {
      observer.disconnect();
      layoutObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      if (rafId) cancelAnimationFrame(rafId);
      setStoryState(0, 0);
      setEnergyBoost(0);
    };
  }, [setEnergyBoost, setStoryState]);

  const activeStage = STORYTELLING_STAGES[activeIndex] ?? STORYTELLING_STAGES[0];
  const ActiveStageIcon = STAGE_ICONS[activeStage.id];

  const handleJumpToStage = (index: number) => {
    setActiveIndex(index);
    activeIndexRef.current = index;
    const el = chapterRefs.current[index];
    if (el) scrollTo(el, { offset: -116 });
  };

  return (
    <section id="storytelling" aria-label="How Synoracle builds technology" className="relative border-b border-violet-500/15 bg-[#080711]/72 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="max-w-3xl">
          <p className="text-xs font-semibold tracking-wide text-[#00C896] sm:text-sm">How Synoracle Builds</p>
          <h2 className="mt-2 font-display text-[clamp(1.75rem,4.5vw,2.85rem)] font-bold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
            From software products to web platforms and <span className="syn-gradient-text">custom engineering</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#E8E8F0]/80 sm:text-base">
            Scroll through the five stages connecting Synoracle POS, responsive website development, and tailored business software.
          </p>
        </RevealBlock>

        <div role="tablist" aria-label="Storytelling stages" className="no-scrollbar mt-8 flex max-w-full min-w-0 items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap">
          {STORYTELLING_STAGES.map((stage, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button key={stage.id} type="button" role="tab" aria-selected={isCurrent} onClick={() => handleJumpToStage(idx)} className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${isCurrent ? 'border-[#00C896]/65 bg-[#00C896]/15 text-white shadow-[0_0_20px_rgba(0,200,150,0.22)]' : 'border-violet-500/15 bg-[#0A071A]/80 text-slate-400 hover:border-violet-400/40 hover:text-slate-200'}`}>
                <span className="font-mono-tabular text-[#00C896]">{stage.number}</span>
                <span>{stage.phase}</span>
              </button>
            );
          })}
        </div>

        <div ref={containerRef} className="relative mt-10 grid items-start gap-8 md:grid-cols-12 md:gap-8 lg:mt-14 lg:gap-12">
          <div className="sticky top-[57px] z-20 rounded-xl border border-violet-500/25 bg-[#080711]/95 px-4 py-2.5 shadow-[0_12px_30px_-14px_rgba(3,2,8,0.95)] min-[375px]:top-[60px] sm:top-[64px] md:hidden">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono-tabular">
              <span className="font-semibold text-violet-200">{activeStage.number}. {activeStage.phase}</span>
              <span className="text-[#00C896]">0{activeIndex + 1} / 0{STORYTELLING_STAGES.length}</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#0C081E]">
              <div ref={mobileProgressBarRef} style={{ transform: 'scaleX(0.04)', transformOrigin: '0% 50%' }} className="h-full w-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#00C896] will-change-transform" />
            </div>
          </div>

          <div className="min-w-0 space-y-6 md:col-span-6 lg:space-y-8 lg:py-4">
            {STORYTELLING_STAGES.map((stage, idx) => {
              const Icon = STAGE_ICONS[stage.id];
              const isCurrent = idx === activeIndex;
              return (
                <div key={stage.id} data-index={idx} ref={(el) => { chapterRefs.current[idx] = el; }}>
                  <article className={`group relative rounded-3xl border p-5 transition-all duration-300 sm:p-7 lg:p-8 ${isCurrent ? 'syn-glass-featured border-violet-400/60' : 'syn-glass border-violet-500/15 opacity-85 hover:opacity-100 hover:border-violet-400/35'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${isCurrent ? 'border-[#00C896]/50 bg-[#00C896]/15 text-[#00C896]' : 'border-violet-500/20 bg-[#120D28] text-violet-300'}`}>
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-mono-tabular text-xs font-semibold text-violet-300">{stage.number}. {stage.phase}</div>
                          <div className="text-xs text-slate-400">{stage.deliverable}</div>
                        </div>
                      </div>
                      <div className="min-w-0 sm:text-right">
                        <div className="text-[11px] text-slate-400">{stage.metricLabel}</div>
                        <div className="font-mono-tabular text-xs font-semibold text-[#00C896]">{stage.metricValue}</div>
                      </div>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold leading-snug text-white sm:text-2xl [text-wrap:balance]">
                      <button
                        type="button"
                        onClick={() => handleJumpToStage(idx)}
                        aria-current={isCurrent ? 'step' : undefined}
                        className="w-full text-left cursor-pointer rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                      >
                        {stage.headline}
                      </button>
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#E8E8F0]/80 sm:text-base">{stage.summary}</p>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-violet-500/15 pt-4">
                      <a href={stage.targetRoute} onClick={(e) => { e.preventDefault(); onNavigate(stage.targetRoute); }} className="inline-flex items-center gap-2 text-xs font-semibold text-violet-300 transition-colors hover:text-white sm:text-sm">
                        <span>{stage.ctaLabel}</span>
                        <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                      </a>
                      <span className="font-mono-tabular text-[11px] text-slate-400">Stage {stage.number} of 05</span>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>

          <div className="hidden min-w-0 md:col-span-6 md:block md:sticky md:top-24">
            <div className="relative overflow-hidden rounded-3xl border border-violet-400/35 bg-[#080711]/75 p-5 shadow-[0_24px_60px_-18px_rgba(124,58,237,0.3)] lg:p-9">
              <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55 transition-colors duration-500" style={{ background: `radial-gradient(circle, ${activeStage.glowRgba} 0%, transparent 72%)` }} />
              <div className="relative z-10 flex items-center justify-between gap-3 border-b border-violet-500/20 pb-4">
                <div className="flex min-w-0 items-center gap-2.5 text-xs font-semibold text-violet-200">
                  <ActiveStageIcon className="h-4 w-4 shrink-0 text-[#00C896]" aria-hidden="true" />
                  <span className="font-mono-tabular truncate">{activeStage.number}. {activeStage.phase}</span>
                </div>
                <span className="font-mono-tabular shrink-0 text-xs text-slate-300">{activeStage.metricValue}</span>
              </div>
              <div className="relative z-10 flex min-h-[200px] flex-col items-center justify-end py-4 lg:min-h-[260px] lg:py-5">
                <div ref={outerRingRef} aria-hidden="true" className="pointer-events-none absolute top-[43%] left-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/30 will-change-transform lg:h-56 lg:w-56">
                  <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full shadow-[0_0_16px_rgba(0,200,150,0.85)] transition-colors duration-300" style={{ backgroundColor: activeStage.accentHex }} />
                  <span className="absolute bottom-4 left-6 h-2 w-2 rounded-full bg-[#00C896] shadow-[0_0_12px_rgba(0,200,150,0.8)]" />
                </div>
                <div ref={innerRingRef} aria-hidden="true" className="pointer-events-none absolute top-[43%] left-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-indigo-300/35 will-change-transform lg:h-40 lg:w-40" />
                <div ref={nodesRef} aria-hidden="true" className="pointer-events-none absolute inset-2 will-change-transform">
                  <div className="absolute top-1 left-0 text-[10px] font-mono-tabular text-slate-400 lg:text-[11px]">Stage {activeStage.number}</div>
                  <div className="absolute top-1 right-0 max-w-[56%] truncate text-right text-[10px] font-mono-tabular text-[#00C896]/90 lg:text-[11px]">{activeStage.deliverable}</div>
                </div>
                <div className="relative z-20 mt-auto max-w-full pt-20 lg:pt-28">
                  <SynoracleBrandLockup size="compact" />
                </div>
              </div>
              <div className="relative z-10 border-t border-violet-500/20 pt-5">
                <div key={activeStage.id} className="animate-fade-in">
                  <h4 className="font-display text-lg font-bold text-white lg:text-xl">{activeStage.headline}</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#E8E8F0]/80 lg:text-sm">{activeStage.summary}</p>
                </div>
                <div className="mt-5">
                  <div className="flex items-center justify-between text-[11px] font-mono-tabular text-slate-400">
                    <span>Journey Progress</span>
                    <span className="text-violet-200">0{activeIndex + 1} / 0{STORYTELLING_STAGES.length}</span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-1 text-[10px] font-mono-tabular">
                    {STORYTELLING_STAGES.map((stage, idx) => {
                      const reached = idx <= activeIndex;
                      const current = idx === activeIndex;
                      return (
                        <button key={stage.id} type="button" onClick={() => handleJumpToStage(idx)} aria-label={`Jump to stage ${stage.number} ${stage.phase}`} className={`cursor-pointer rounded px-1 py-0.5 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-violet-400 ${current ? 'font-semibold text-[#00C896]' : reached ? 'text-violet-300' : 'text-slate-500 hover:text-slate-300'}`}>
                          {stage.number}
                        </button>
                      );
                    })}
                  </div>
                  <div role="progressbar" aria-label="Journey Progress" aria-valuemin={1} aria-valuemax={STORYTELLING_STAGES.length} aria-valuenow={activeIndex + 1} className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#090516] ring-1 ring-inset ring-violet-500/20">
                    <div ref={progressBarRef} style={{ transform: 'scaleX(0.04)', transformOrigin: '0% 50%' }} className="h-full w-full rounded-full bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#00C896] will-change-transform" />
                  </div>
                </div>
                <div className="mt-5 flex justify-end">
                  <button type="button" onClick={() => onNavigate(activeStage.targetRoute)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 transition-colors hover:text-white cursor-pointer">
                    <span>{activeStage.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}