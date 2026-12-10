import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useSmoothScroll } from '../context/SmoothScrollContext';

export function ScrollToTopButton() {
  const { scrollToTop } = useSmoothScroll();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frameId = 0;
    const updateVisibility = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(() => {
        setVisible(window.scrollY > 360);
        frameId = 0;
      });
    };

    window.addEventListener('scroll', updateVisibility, { passive: true });
    updateVisibility();
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => scrollToTop(false)}
      aria-label="Scroll back to top"
      className="syn-glass fixed right-4 bottom-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/30 text-slate-200 transition-colors hover:border-violet-400/70 hover:text-white cursor-pointer sm:right-6 sm:bottom-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
