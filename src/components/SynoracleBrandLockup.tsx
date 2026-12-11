import { useEffect, useId, useState } from 'react';
import { SynoracleSymbolSvg } from './SynoracleSymbolSvg';

interface SynoracleBrandLockupProps {
  size?: 'header' | 'hero' | 'compact' | 'showcase';
  animateLetters?: boolean;
  accent?: 'violet' | 'emerald';
  shadow?: boolean;
  className?: string;
}

const WORDMARK_CHARS = ['S', 'Y', 'N', 'O', 'R', 'Λ', 'C', 'L', 'E'] as const;

export function SynoracleBrandLockup({
  size = 'hero',
  animateLetters = false,
  accent = 'violet',
  shadow = false,
  className = '',
}: SynoracleBrandLockupProps) {
  const uid = useId().replace(/:/g, '');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    setPrefersReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const shouldAnimate = animateLetters && !prefersReducedMotion;

  const dimensions =
    size === 'header'
      ? {
          symbol: 'h-6 w-6 min-[360px]:h-7 min-[360px]:w-7 min-[375px]:h-8 min-[375px]:w-8 sm:h-9 sm:w-9',
          divider: 'h-5 min-[360px]:h-6 min-[375px]:h-7 sm:h-8',
          wordmark:
            'text-[11px] tracking-[0.1em] min-[360px]:text-[13px] min-[360px]:tracking-[0.12em] min-[375px]:text-sm min-[375px]:tracking-[0.13em] sm:text-base',
          sub: 'mt-0.5 text-[6.5px] tracking-[0.3em] min-[360px]:text-[7px] min-[375px]:text-[7.5px] min-[375px]:tracking-[0.36em] sm:text-[8.5px]',
          lambdaSize: 'h-[0.82em] w-[0.88em]',
          gap: 'gap-1.5 min-[360px]:gap-2 sm:gap-2.5',
        }
      : size === 'compact'
        ? {
            symbol: 'h-8 w-8 min-[375px]:h-9 min-[375px]:w-9 sm:h-10 sm:w-10',
            divider: 'h-8 min-[375px]:h-9 sm:h-10',
            wordmark: 'text-sm tracking-[0.11em] min-[375px]:text-base min-[375px]:tracking-[0.14em] sm:text-lg',
            sub: 'mt-1 text-[7.5px] tracking-[0.34em] min-[375px]:mt-1.5 min-[375px]:text-[8px] min-[375px]:tracking-[0.42em] sm:text-[9px]',
            lambdaSize: 'h-[0.82em] w-[0.88em]',
            gap: 'gap-2.5 min-[375px]:gap-3 sm:gap-3.5',
          }
        : size === 'showcase'
          ? {
              symbol: 'h-8 w-8 min-[375px]:h-10 min-[375px]:w-10 sm:h-14 sm:w-14',
              divider: 'h-8 min-[375px]:h-10 sm:h-14',
              wordmark:
                'text-[15px] tracking-[0.11em] min-[375px]:text-lg min-[375px]:tracking-[0.14em] sm:text-2xl sm:tracking-[0.15em]',
              sub: 'mt-1 text-[7.5px] tracking-[0.32em] min-[375px]:mt-1.5 min-[375px]:text-[9px] min-[375px]:tracking-[0.42em] sm:text-[11px] sm:tracking-[0.48em]',
              lambdaSize: 'h-[0.84em] w-[0.9em]',
              gap: 'gap-2.5 min-[375px]:gap-3.5 sm:gap-5',
            }
          : {
              symbol: 'h-9 w-9 min-[375px]:h-11 min-[375px]:w-11 sm:h-13 sm:w-13',
              divider: 'h-9 min-[375px]:h-11 sm:h-13',
              wordmark:
                'text-base tracking-[0.12em] min-[375px]:text-lg min-[375px]:tracking-[0.15em] sm:text-[1.4rem]',
              sub: 'mt-1 text-[8px] tracking-[0.36em] min-[375px]:mt-1.5 min-[375px]:text-[9px] min-[375px]:tracking-[0.46em] sm:text-[10px]',
              lambdaSize: 'h-[0.84em] w-[0.9em]',
              gap: 'gap-2.5 min-[375px]:gap-3.5 sm:gap-4',
            };

  const dividerClass =
    accent === 'emerald'
      ? 'via-[#159B82]/85'
      : 'via-violet-400/75';

  const subtitleColorClass =
    shadow
      ? 'text-slate-100/95'
      : accent === 'emerald'
        ? 'text-slate-200/85'
        : 'text-slate-300/85';

  const symbolShadowClass = shadow
    ? '[filter:drop-shadow(0_5px_12px_rgba(9,4,28,0.72))_drop-shadow(0_2px_4px_rgba(8,4,22,0.58))]'
    : '';
  const letterShadowClass = shadow
    ? '[text-shadow:0_2px_6px_rgba(9,4,28,0.68),0_4px_14px_rgba(14,5,44,0.48)]'
    : '';
  const lambdaShadowClass = shadow
    ? '[filter:drop-shadow(0_2px_6px_rgba(9,4,28,0.68))_drop-shadow(0_4px_12px_rgba(14,5,44,0.48))]'
    : '';
  const subtitleShadowClass = shadow
    ? '[text-shadow:0_1.5px_5px_rgba(9,4,28,0.72),0_3px_10px_rgba(14,5,44,0.5)]'
    : '';

  return (
    <div
      className={`group inline-flex max-w-full min-w-0 items-center justify-center bg-transparent select-none ${dimensions.gap} ${className}`}
    >
      <span className="syn-emblem-float inline-flex shrink-0 transition-transform duration-300 group-hover:scale-105">
        <SynoracleSymbolSvg className={`${dimensions.symbol} ${symbolShadowClass} shrink-0`} glow />
      </span>
      <span
        aria-hidden="true"
        className={`${dimensions.divider} w-[1px] shrink-0 bg-gradient-to-b from-transparent ${dividerClass} to-transparent`}
      />

      <div className="flex min-w-0 flex-col items-start justify-center text-left leading-none">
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
                className={`inline-block align-baseline -mx-[0.04em] ${dimensions.lambdaSize} ${lambdaShadowClass}`}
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
                    ) : shadow ? (
                      <>
                        <stop offset="0%" stopColor="#C4B5FD" />
                        <stop offset="52%" stopColor="#DDD6FE" />
                        <stop offset="100%" stopColor="#F5F3FF" />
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
              <span className={letterShadowClass}>{ch}</span>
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
                className="animate-letter-drop inline-flex items-baseline"
                style={{ animationDelay: `${0.08 + idx * 0.036}s` }}
              >
                {inner}
              </span>
            );
          })}
        </div>
        <span
          className={`font-sans font-medium uppercase ${subtitleColorClass} ${dimensions.sub} ${subtitleShadowClass} ${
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