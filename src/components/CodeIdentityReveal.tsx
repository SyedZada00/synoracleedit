import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { SynoracleBrandLockup } from './SynoracleBrandLockup';

interface RainGlyph {
  x: number;
  y: number;
  speed: number;
  text: string;
  alpha: number;
  color: string;
  size: number;
}

const DEFAULT_CODE_TOKENS = ['01', '0x4F', 'SYNC', 'NODE', 'API', 'Λ', 'TLS', 'AES', '0x7C', 'ERP'] as const;
const DEFAULT_GLYPH_COLORS = ['#8B5CF6', '#4F46E5', '#C952EC', '#F6DFB8', '#A8A5E8'] as const;

export interface FallingCodeBackdropProps {
  tokens?: readonly string[];
  colors?: readonly string[];
  alphaRange?: readonly [number, number];
  speedMultiplier?: number;
  fadeAfterIntro?: boolean;
  desktopCount?: number;
  mobileCount?: number;
  resetKey?: number;
  className?: string;
}

export function FallingCodeBackdrop({
  tokens = DEFAULT_CODE_TOKENS,
  colors = DEFAULT_GLYPH_COLORS,
  alphaRange = [0.14, 0.34],
  speedMultiplier = 1,
  fadeAfterIntro = true,
  desktopCount = 20,
  mobileCount = 12,
  resetKey = 0,
  className = 'pointer-events-none absolute inset-0 h-full w-full',
}: FallingCodeBackdropProps) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let resizeRafId = 0;
    let isInView = true;
    let width = Math.max(240, container.clientWidth);
    let height = Math.max(200, container.clientHeight);
    let isSmall = window.innerWidth < 640;
    let dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.5);
    const [minAlpha, spanAlpha] = alphaRange;

    const applyCanvasSize = (nextW: number, nextH: number) => {
      width = Math.max(240, nextW);
      height = Math.max(200, nextH);
      isSmall = window.innerWidth < 640;
      dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.textBaseline = 'top';
      ctx.font = `600 ${isSmall ? 9 : 10.5}px "JetBrains Mono", ui-monospace, monospace`;
    };
    applyCanvasSize(width, height);

    const resetGlyph = (g: RainGlyph, startAtTop: boolean) => {
      g.x = 16 + Math.random() * Math.max(40, width - 32);
      g.y = startAtTop ? -Math.random() * 70 : Math.random() * height;
      g.speed = (0.55 + Math.random() * 1.15) * speedMultiplier;
      g.text = tokens[Math.floor(Math.random() * tokens.length)];
      g.alpha = minAlpha + Math.random() * spanAlpha;
      g.color = colors[Math.floor(Math.random() * colors.length)];
      g.size = isSmall ? 9 : 10.5;
    };

    const glyphCount = isSmall ? mobileCount : desktopCount;
    const glyphs: RainGlyph[] = Array.from({ length: glyphCount }, () => {
      const g: RainGlyph = { x: 0, y: 0, speed: 1, text: tokens[0], alpha: minAlpha, color: colors[0], size: 10 };
      resetGlyph(g, false);
      return g;
    });
    const startTime = performance.now();
    let lastDrawTime = 0;

    const tick = (now: number) => {
      rafId = 0;
      if (!isInView || document.hidden) return;
      if (isSmall && lastDrawTime !== 0 && now - lastDrawTime < 30) {
        rafId = requestAnimationFrame(tick);
        return;
      }
      lastDrawTime = now;
      const elapsed = now - startTime;
      const intensity = fadeAfterIntro ? (elapsed < 2400 ? 1 : 0.42) : 1;
      const speedFactor = fadeAfterIntro ? (elapsed < 2200 ? 1.25 : 0.72) : 0.78;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < glyphs.length; i += 1) {
        const g = glyphs[i];
        g.y += g.speed * speedFactor;
        if (g.y > height + 16) {
          resetGlyph(g, true);
          continue;
        }
        const edgeFade =
          g.y < 32
            ? Math.max(0, g.y / 32)
            : g.y > height - 40
              ? Math.max(0, (height - g.y) / 40)
              : 1;
        ctx.globalAlpha = g.alpha * edgeFade * intensity;
        ctx.fillStyle = g.color;
        ctx.fillText(g.text, g.x, g.y);
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === 0 && isInView && !document.hidden) {
        lastDrawTime = 0;
        rafId = requestAnimationFrame(tick);
      }
    };
    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView && !document.hidden) startLoop();
        else stopLoop();
      },
      { rootMargin: '100px' }
    );
    io.observe(container);

    const handleVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || resizeRafId !== 0) return;
      resizeRafId = requestAnimationFrame(() => {
        resizeRafId = 0;
        applyCanvasSize(rect.width, rect.height);
      });
    });
    ro.observe(container);

    document.addEventListener('visibilitychange', handleVisibility);
    startLoop();

    return () => {
      stopLoop();
      if (resizeRafId !== 0) cancelAnimationFrame(resizeRafId);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [prefersReducedMotion, resetKey, tokens, colors, alphaRange, speedMultiplier, fadeAfterIntro, desktopCount, mobileCount]);

  if (prefersReducedMotion) return null;

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

export function CodeIdentityReveal() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [sequenceKey, setSequenceKey] = useState(0);

  useEffect(() => {
    setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#a72ef0]/40 bg-gradient-to-br from-[#160543]/95 via-[#17093B]/96 to-[#0B0819]/98 p-5 shadow-[0_24px_60px_-18px_rgba(167,46,240,0.34),inset_0_1px_0_0_rgba(232,232,240,0.2)] sm:p-7">
      <FallingCodeBackdrop resetKey={sequenceKey} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(168,165,232,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(201,82,236,0.3)_1px,transparent_1px)] bg-[length:28px_28px] opacity-[0.08]"
      />

      {!prefersReducedMotion && (
        <div className="relative z-10 flex flex-wrap items-center justify-end gap-2 border-b border-[#a72ef0]/25 pb-3 text-[11px]">
          <button
            type="button"
            onClick={() => setSequenceKey((prev) => prev + 1)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#F6DFB8]/35 bg-[#0B071C]/90 px-2.5 py-1 text-[11px] font-medium text-[#F6DFB8] transition-colors hover:border-[#DDA7FF]/70 hover:text-white cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Replay Reveal</span>
          </button>
        </div>
      )}

      <div
        key={sequenceKey}
        className="relative z-10 flex min-h-[190px] flex-col items-center justify-center py-6 text-center sm:min-h-[225px]"
      >
        <div className="animate-fade-slide-down relative mx-auto flex w-full items-center justify-center">
          <SynoracleBrandLockup size="showcase" />
        </div>

        {!prefersReducedMotion && (
          <div
            aria-hidden="true"
            className="animate-fade-slide-down pointer-events-none absolute right-4 left-4 h-[2px] bg-gradient-to-r from-transparent via-[#DDA7FF] to-transparent shadow-[0_0_16px_rgba(201,82,236,0.75)]"
            style={{ top: '50%' }}
          />
        )}

        <div className="animate-fade-slide-up mt-5 max-w-full px-1" style={{ animationDelay: '0.72s' }}>
          <div className="font-display text-xs font-bold tracking-[0.14em] text-white min-[375px]:text-sm min-[375px]:tracking-[0.22em] sm:text-base">
            SYNORACLE{' '}
            <span className="bg-gradient-to-r from-[#FFFFFF] via-[#DDA7FF] to-[#F6DFB8] bg-clip-text text-transparent">
              TECHNOLOGIES
            </span>
          </div>
          <p className="font-mono-tabular mt-1.5 text-[10px] tracking-wider text-[#A8A5E8]/90 min-[375px]:text-[11px]">
            UNIFIED CLOUD OPERATIONS ARCHITECTURE
          </p>
        </div>
      </div>
    </div>
  );
}