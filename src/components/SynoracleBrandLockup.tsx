import { useId } from 'react';
import { SynoracleSymbolSvg } from './SynoracleSymbolSvg';

interface SynoracleBrandLockupProps {
  size?: 'header' | 'hero' | 'compact' | 'showcase';
  animateLetters?: boolean;
  accent?: 'violet' | 'emerald';
  className?: string;
}

const WORDMARK_CHARS = ['S', 'Y', 'N', 'O', 'R', 'Λ', 'C', 'L', 'E'] as const;

export function SynoracleBrandLockup({
  size = 'hero',
  animateLetters = false,
  accent = 'violet',
  className = '',
}: SynoracleBrandLockupProps) {
  const uid = useId().replace(/:/g, '');
  const prefersReducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldAnimate = animateLetters && !prefersReducedMotion;

  const dimensions =
    size === 'header'
      ? {
          symbol: 'h-7 w-7 min-[375px]:h-8 min-[375px]:w-8 sm:h-9 sm:w-9',
          divider: 'h-6 min-[375px]:h-7 sm:h-8',
          wordmark: 'text-[13px] min-[375px]:text-sm sm:text-base tracking-[0.13em]',
          sub: 'mt-0.5 text-[7px] min-[375px]:text-[7.5px] sm:text-[8.5px] tracking-[0.36em]',
          lambdaSize: 'h-[0.82em] w-[0.88em]',
          gap: 'gap-2 sm:gap-2.5',
        }
      : size === 'compact'
        ? {
            symbol: 'h-9 w-9 sm:h-10 sm:w-10',
            divider: 'h-9 sm:h-10',
            wordmark: 'text-base sm:text-lg tracking-[0.14em]',
            sub: 'mt-1.5 text-[8px] sm:text-[9px] tracking-[0.42em]',
            lambdaSize: 'h-[0.82em] w-[0.88em]',
            gap: 'gap-3 sm:gap-3.5',
          }
        : size === 'showcase'
          ? {
              symbol: 'h-12 w-12 sm:h-14 sm:w-14',
              divider: 'h-12 sm:h-14',
              wordmark: 'text-xl sm:text-2xl tracking-[0.15em]',
              sub: 'mt-1.5 text-[10px] sm:text-[11px] tracking-[0.48em]',
              lambdaSize: 'h-[0.84em] w-[0.9em]',
              gap: 'gap-4 sm:gap-5',
            }
          : {
              symbol: 'h-11 w-11 sm:h-13 sm:w-13',
              divider: 'h-11 sm:h-13',
              wordmark: 'text-lg sm:text-[1.4rem] tracking-[0.15em]',
              sub: 'mt-1.5 text-[9px] sm:text-[10px] tracking-[0.46em]',
              lambdaSize: 'h-[0.84em] w-[0.9em]',
              gap: 'gap-3.5 sm:gap-4',
            };

  const dividerClass =
    accent === 'emerald'
      ? 'via-[#159B82]/85'
      : 'via-violet-400/75';

  const subtitleColorClass =
    accent === 'emerald' ? 'text-slate-200/85' : 'text-slate-300/85';

  return (
    <div
      className={`group inline-flex items-center justify-center bg-transparent select-none ${dimensions.gap} ${className}`}
    >
      <span className="syn-emblem-float inline-flex shrink-0 transition-transform duration-300 group-hover:scale-105">
        <SynoracleSymbolSvg className={`${dimensions.symbol} shrink-0`} glow />
      </span>
      <span
        aria-hidden="true"
        className={`${dimensions.divider} w-[1px] shrink-0 bg-gradient-to-b from-transparent ${dividerClass} to-transparent`}
      />

      <div className="flex flex-col items-start justify-center text-left leading-none">
        <div
          aria-label="SYNORACLE"
          className={`font-display flex items-baseline font-bold text-slate-100 ${dimensions.wordmark}`}
        >
          {WORDMARK_CHARS.map((ch, idx) => {
            const isLambda = ch === 'Λ';
            const inner = isLambda ? (
              <svg
                viewBox="0 0 28 24"
                fill="none"
                aria-hidden="true"
                className={`inline-block align-baseline -mx-[0.04em] ${dimensions.lambdaSize}`}
              >
                <defs>
                  <linearGradient
                    id={`lambda-grad-${uid}-${idx}`}
                    x1="2"
                    y1="22"
                    x2="26"
                    y2="2"
                    gradientUnits="userSpaceOnUse"
                  >
                    {accent === 'emerald' ? (
                      <>
                        <stop offset="0%" stopColor="#159B82" />
                        <stop offset="52%" stopColor="#26B99E" />
                        <stop offset="100%" stopColor="#C4B5FD" />
                      </>
                    ) : (
                      <>
                        <stop offset="0%" stopColor="#4F46E5" />
                        <stop offset="50%" stopColor="#7C3AED" />
                        <stop offset="100%" stopColor="#C4B5FD" />
                      </>
                    )}
                  </linearGradient>
                </defs>
                <path
                  d="M14 1.5 L26.5 23 H20.8 L14 10.6 L7.2 23 H1.5 Z"
                  fill={`url(#lambda-grad-${uid}-${idx})`}
                />
              </svg>
            ) : (
              <span>{ch}</span>
            );

            if (!shouldAnimate) {
              return (
                <span key={`${ch}-${idx}`} className="inline-flex items-baseline">
                  {inner}
                </span>
              );
            }

            return (
              <span
                key={`${ch}-${idx}`}
                className="animate-letter-drop inline-flex items-baseline will-change-transform"
                style={{ animationDelay: `${0.08 + idx * 0.036}s` }}
              >
                {inner}
              </span>
            );
          })}
        </div>
        <span
          className={`font-sans font-medium uppercase ${subtitleColorClass} ${dimensions.sub} ${
            shouldAnimate ? 'animate-fade-in' : ''
          }`}
          style={shouldAnimate ? { animationDelay: '0.44s' } : undefined}
        >
          TECHNOLOGIES
        </span>
      </div>
    </div>
  );
}