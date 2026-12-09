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
}

const SmoothScrollContext = createContext<SmoothScrollContextValue | null>(null);

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    let currentLenis: Lenis | null = null;
    let rafId = 0;
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');

    const stopRaf = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const startRaf = () => {
      if (!rafId && currentLenis && !document.hidden) {
        rafId = window.requestAnimationFrame(raf);
      }
    };

    const raf = (time: number) => {
      if (!currentLenis || document.hidden) {
        rafId = 0;
        return;
      }
      currentLenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };

    const mountLenis = () => {
      if (currentLenis) return;
      const lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.9,
        respectReducedMotion: false,
        autoRaf: false,
      });

      currentLenis = lenis;
      lenisRef.current = lenis;
      startRaf();
    };

    const unmountLenis = () => {
      stopRaf();
      if (currentLenis) {
        currentLenis.destroy();
        currentLenis = null;
        lenisRef.current = null;
      }
    };

    const syncEnvironment = () => {
      if (desktopQuery.matches && finePointerQuery.matches) {
        mountLenis();
      } else {
        unmountLenis();
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stopRaf();
      } else {
        startRaf();
      }
    };

    syncEnvironment();
    desktopQuery.addEventListener('change', syncEnvironment);
    finePointerQuery.addEventListener('change', syncEnvironment);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      unmountLenis();
      desktopQuery.removeEventListener('change', syncEnvironment);
      finePointerQuery.removeEventListener('change', syncEnvironment);
      document.removeEventListener('visibilitychange', handleVisibility);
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

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, scrollToTop, resize, getScrollY }}>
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
    };
  }
  return ctx;
}
