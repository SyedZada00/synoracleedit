import { SynoracleSymbolSvg } from './SynoracleSymbolSvg';

interface SynoracleLogoLoaderProps {
  /** 'route' fills main view height cleanly; 'section' fits lazy section regions without layout jump */
  variant?: 'route' | 'section';
  label?: string;
}

/**
 * Pure symbol-only Synoracle loader.
 * Renders ONLY the custom SVG Hexagon-S brand symbol (no wordmark, no extra text, no raster crop)
 * with subtle scale/opacity reveal and delicate indigo-violet brand aura.
 */
export function SynoracleLogoLoader({
  variant = 'route',
  label = 'Loading Synoracle',
}: SynoracleLogoLoaderProps) {
  const heightClasses =
    variant === 'route'
      ? 'min-h-[58vh] py-20'
      : 'min-h-[340px] py-14 border-b border-violet-500/15';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden px-4 ${heightClasses}`}
    >
      <div className="relative flex items-center justify-center">
        {/* Delicate radial brand aura behind the Hexagon-S symbol */}
        <div
          aria-hidden="true"
          className="syn-logo-loader-aura pointer-events-none absolute top-1/2 left-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.34)_0%,rgba(79,70,229,0.16)_46%,transparent_72%)] sm:h-52 sm:w-52"
        />

        {/* Pure Vector Synoracle Hexagon-S Symbol ONLY */}
        <div className="syn-logo-loader-mark relative z-10 flex items-center justify-center">
          <SynoracleSymbolSvg className="h-16 w-16 sm:h-20 sm:w-20" glow />
        </div>
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
