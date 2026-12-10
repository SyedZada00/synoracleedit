import { SynoracleBrandLockup } from './SynoracleBrandLockup';

interface SynoracleLogoProps {
  size?: 'header' | 'footer';
}

export function SynoracleLogo({ size = 'header' }: SynoracleLogoProps) {
  return (
    <span className="inline-flex shrink-0 items-center bg-transparent">
      <SynoracleBrandLockup
        size={size === 'header' ? 'header' : 'compact'}
        animateLetters
      />
    </span>
  );
}
