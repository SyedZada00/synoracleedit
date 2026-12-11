import React, { useRef, useState } from 'react';
import { useScene } from '../context/SceneContext';
import { useCanHoverTilt } from './MotionPrimitives';

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  onNavigate?: (href: string) => void;
  variant?: 'primary' | 'secondary';
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
}

export function MagneticButton({
  children,
  onClick,
  href,
  onNavigate,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false,
  ariaLabel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const [style, setStyle] = useState<React.CSSProperties>({});
  const canHoverTilt = useCanHoverTilt();
  const { setEnergyBoost } = useScene();

  const handleEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.pointerType === 'touch') return;
    setEnergyBoost(0.75);
    if (canHoverTilt && ref.current) {
      rectRef.current = ref.current.getBoundingClientRect();
    }
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canHoverTilt || disabled || e.pointerType === 'touch' || !ref.current) return;
    const rect = rectRef.current ?? ref.current.getBoundingClientRect();
    rectRef.current = rect;
    
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
    
    // Use native CSS transforms instead of Framer Motion springs
    setStyle({ transform: `translate3d(${dx}px, ${dy}px, 0)`, transition: 'none' });
  };

  const handleLeave = () => {
    rectRef.current = null;
    setStyle({ transform: 'translate3d(0px, 0px, 0)', transition: 'transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)' });
    setEnergyBoost(0);
  };

  const hasFullWidth = /\bw-full\b/.test(className);
  const hasSmAuto = /\bsm:w-auto\b/.test(className);
  const wrapperWidthClass = hasFullWidth
    ? hasSmAuto
      ? 'w-full max-w-full sm:w-auto'
      : 'w-full max-w-full'
    : 'inline-block max-w-full';

  const baseStyles =
    variant === 'primary'
      ? 'syn-btn-primary relative inline-flex max-w-full min-h-[46px] items-center justify-center gap-2 rounded-xl px-4 py-3 text-center text-sm font-semibold text-white whitespace-normal cursor-pointer min-[375px]:px-6 min-[400px]:whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 disabled:opacity-50 disabled:cursor-not-allowed'
      : 'relative inline-flex max-w-full min-h-[46px] items-center justify-center gap-2 rounded-xl border border-violet-500/30 bg-[#0B0719]/85 px-4 py-3 text-center text-sm font-semibold text-slate-200 transition-colors hover:border-violet-400/60 hover:text-white whitespace-normal cursor-pointer min-[375px]:px-6 min-[400px]:whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      style={style}
      className={wrapperWidthClass}
    >
      {href ? (
        <a
          href={href}
          aria-label={ariaLabel}
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate(href);
            }
          }}
          className={`${baseStyles} ${className}`}
        >
          {children}
        </a>
      ) : (
        <button
          type={type}
          onClick={onClick}
          disabled={disabled}
          aria-label={ariaLabel}
          className={`${baseStyles} ${className}`}
        >
          {children}
        </button>
      )}
    </div>
  );
}