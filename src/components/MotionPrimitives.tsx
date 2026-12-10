import { ReactNode, useEffect, useRef, useState } from 'react';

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
  // Simply checks if the device has a mouse (not a touchscreen)
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/* ============================================================
   LazyMount
   ============================================================ */
interface LazyMountProps {
  children: ReactNode;
  rootMargin?: string;
  id?: string;
  className?: string;
}

export function LazyMount({
  children,
  rootMargin = '200px',
  id,
  className = '',
}: LazyMountProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldRender(true);
          io.disconnect();
        }
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} id={id} className={className}>
      {shouldRender ? children : null}
    </div>
  );
}

/* ============================================================
   RevealBlock (Native CSS)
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
  delay = 0,
  yOffset = 22,
}: RevealBlockProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? 'opacity-100 translate-y-0' : `opacity-0 translate-y-[${yOffset}px]`
      } ${className}`}
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}

/* ============================================================
   ScrollStaggerGroup & Item (Native CSS)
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
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[18px]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* ============================================================
   TiltCard3D (Kept simple, only runs on desktop)
   ============================================================ */
interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
}

export function TiltCard3D({ children, className = '' }: TiltCard3DProps) {
  return <div className={className}>{children}</div>;
}