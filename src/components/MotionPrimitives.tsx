import { ReactNode, useEffect, useState } from 'react';

type Listener = (matches: boolean) => void;

function createSharedMediaQuery(query: string) {
  let mq: MediaQueryList | null = null;
  const listeners = new Set<Listener>();

  const handleChange = () => {
    const val = mq ? mq.matches : false;
    listeners.forEach((cb) => cb(val));
  };

  return {
    getSnapshot(): boolean {
      if (typeof window === 'undefined') return false;
      if (!mq) mq = window.matchMedia(query);
      return mq.matches;
    },
    subscribe(cb: Listener): () => void {
      if (typeof window === 'undefined') return () => {};
      if (!mq) mq = window.matchMedia(query);
      if (listeners.size === 0) {
        mq.addEventListener('change', handleChange);
      }
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
        if (listeners.size === 0 && mq) {
          mq.removeEventListener('change', handleChange);
        }
      };
    },
  };
}

const mobileMedia = createSharedMediaQuery('(max-width: 767px)');

export function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() => mobileMedia.getSnapshot());
  useEffect(() => mobileMedia.subscribe(setIsMobile), []);
  return isMobile;
}

export function useCanHoverTilt(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/* ============================================================
   LazyMount (Zero-latency availability — never blocks content)
   ============================================================ */
interface LazyMountProps {
  children: ReactNode;
  rootMargin?: string;
  id?: string;
  className?: string;
}

export function LazyMount({
  children,
  id,
  className = '',
}: LazyMountProps) {
  return (
    <div id={id} className={className}>
      {children}
    </div>
  );
}

/* ============================================================
   RevealBlock (Always visible — zero opacity:0 scroll trap)
   ============================================================ */
interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export function RevealBlock({
  children,
  className = '',
}: RevealBlockProps) {
  return <div className={className}>{children}</div>;
}

/* ============================================================
   ScrollStaggerGroup & Item (Always visible — zero opacity:0 trap)
   ============================================================ */
interface ScrollStaggerGroupProps {
  children: ReactNode;
  className?: string;
}

export function ScrollStaggerGroup({ children, className = '' }: ScrollStaggerGroupProps) {
  return <div className={className}>{children}</div>;
}

export function ScrollStaggerItem({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

/* ============================================================
   TiltCard3D (Subtle compositor hover elevation on desktop)
   ============================================================ */
interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
}

export function TiltCard3D({ children, className = '' }: TiltCard3DProps) {
  return (
    <div
      className={`w-full min-w-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hover:-translate-y-0.5 ${className}`}
    >
      {children}
    </div>
  );
}