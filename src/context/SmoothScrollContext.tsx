import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';

interface SmoothScrollContextValue {
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { immediate?: boolean; offset?: number }
  ) => void;
  scrollToTop: (immediate?: boolean) => void;
  resize: () => void;
  getScrollY: () => number;
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      syncTouch: false,
      syncTouchLerp: 0.075,
      touchMultiplier: 1.2,
      autoRaf: false,
      respectReducedMotion: false,
    });

    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    const startRaf = () => {
      if (rafId === 0 && !document.hidden) {
        rafId = requestAnimationFrame(raf);
      }
    };

    const stopRaf = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopRaf();
      } else {
        startRaf();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startRaf();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      stopRaf();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { immediate?: boolean; offset?: number }
    ) => {
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, {
          immediate: options?.immediate ?? false,
          offset: options?.offset ?? 0,
        });
        return;
      }
      const offset = options?.offset ?? 0;
      const behavior: ScrollBehavior = options?.immediate ? 'auto' : 'smooth';
      if (typeof target === 'number') {
        window.scrollTo({ top: Math.max(0, target + offset), behavior });
      } else {
        const el =
          typeof target === 'string'
            ? (document.querySelector(target) as HTMLElement | null)
            : target;
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top: Math.max(0, top), behavior });
        }
      }
    },
    []
  );

  const scrollToTop = useCallback(
    (immediate = false) => {
      scrollTo(0, { immediate });
    },
    [scrollTo]
  );

  const resize = useCallback(() => {
    lenisRef.current?.resize();
  }, []);

  const getScrollY = useCallback(() => {
    return lenisRef.current?.scroll ?? window.scrollY;
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, scrollToTop, resize, getScrollY, stop, start }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  const ctx = useContext(SmoothScrollContext);
  if (!ctx) {
    return {
      scrollTo: (target, options) => {
        if (typeof target === 'number') {
          window.scrollTo({ top: target, behavior: options?.immediate ? 'auto' : 'smooth' });
        }
      },
      scrollToTop: (immediate = false) => {
        window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' });
      },
      resize: () => {},
      getScrollY: () => window.scrollY,
      stop: () => {},
      start: () => {},
    };
  }
  return ctx;
}