import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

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
    // 1. Initialize Lenis with YOUR desired settings
    const lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      syncTouch: false,
      syncTouchLerp: 0.075,
      touchMultiplier: 1.2,
      autoRaf: false, 
      // 🚨 THE FIX: Force Lenis to stay smooth even if OS has Reduce Motion ON
      respectReducedMotion: false, 
    });

    lenisRef.current = lenis;

    // 2. Keep ScrollTrigger perfectly synced with Lenis
    lenis.on('scroll', ScrollTrigger.update);

    // 3. Drive Lenis using GSAP's ticker (single RAF loop, buttery smooth)
    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerCallback);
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