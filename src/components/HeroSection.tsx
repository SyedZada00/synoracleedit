import { useEffect, useRef } from 'react';
import { ArrowRight, Code2, Globe, Layers, Store } from 'lucide-react';
import { useGlobeViewportZone, useScene } from '../context/SceneContext';
import { MagneticButton } from './MagneticButton';
import { SynoracleBrandLockup } from './SynoracleBrandLockup';
import { useCanHoverTilt } from './MotionPrimitives';

interface HeroSectionProps {
  onExploreProducts?: () => void;
  onBuildWithUs?: () => void;
  onSelectSection?: (sectionId: string) => void;
  onExplorePlans?: () => void;
  onContactSales?: () => void;
  onInspectCapability?: () => void;
}

const HERO_PILLAR_CARDS = [
  {
    id: 'synoracle-pos',
    kicker: 'Flagship Product',
    title: 'Synoracle POS',
    highlight: 'Upcoming Launch',
    description:
      'Business management software engineered to simplify daily counter sales, inventory, and branch operations.',
    icon: Store,
    cardClass:
      'border-[#a72ef0]/40 bg-[#160543] bg-gradient-to-br from-[#160543] via-[#1C0852] to-[#0F042E] text-[#a72ef0] hover:border-[#c952ec]/75 hover:from-[#1C0754] hover:via-[#240B66] hover:to-[#13053A]',
    glowClass:
      'bg-[radial-gradient(circle,rgba(167,46,240,0.36)_0%,rgba(201,82,236,0.14)_48%,transparent_74%)]',
    kickerClass: 'text-[#c952ec]',
    iconClass:
      'border-[#c952ec]/45 bg-gradient-to-br from-[#8d22dd] via-[#9f18b8] to-[#b734d4] text-[#FAF5FF] shadow-[0_6px_18px_-4px_rgba(167,46,240,0.55)]',
    descClass: 'text-[#E8DFF8]/85',
  },
  {
    id: 'website-development',
    kicker: 'Web Engineering',
    title: 'Website Development',
    highlight: 'Web & E-commerce',
    description:
      'Professional business websites, e-commerce storefronts, and responsive web platforms built for performance.',
    icon: Globe,
    cardClass:
      'border-[#7d5db0]/38 bg-[#211626] bg-gradient-to-br from-[#211626] via-[#1C1429] to-[#141729] text-[#455d75] hover:border-[#9B7BD1]/70 hover:from-[#281A2E] hover:via-[#211833] hover:to-[#181D33]',
    glowClass:
      'bg-[radial-gradient(circle,rgba(125,93,176,0.32)_0%,rgba(69,93,117,0.16)_52%,transparent_74%)]',
    kickerClass: 'text-[#9B76B1]',
    iconClass:
      'border-[#7d5db0]/45 bg-gradient-to-br from-[#7d5db0]/25 to-[#455d75]/25 text-[#A589D9]',
    descClass: 'text-[#D6DCE8]/82',
  },
  {
    id: 'custom-software',
    kicker: 'Tailored Delivery',
    title: 'Custom Software',
    highlight: 'Bespoke Systems',
    description:
      'Automation, internal dashboards, and tailored digital solutions engineered around your exact business workflows.',
    icon: Code2,
    cardClass:
      'border-amber-400/25 bg-[#120D0A]/85 hover:border-amber-400/60 hover:bg-[#19120C]/92',
    glowClass:
      'bg-[radial-gradient(circle,rgba(245,158,11,0.25)_0%,rgba(217,119,6,0.08)_50%,transparent_72%)]',
    kickerClass: 'text-amber-300',
    iconClass: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
    descClass: 'text-[#E8E8F0]/80',
  },
  {
    id: 'why-synoracle',
    kicker: 'Platform Core',
    title: 'Cloud Subscriptions',
    highlight: 'Unified Suite',
    description:
      'Transparent monthly and yearly plans covering managed cloud hosting, backups, and continuous updates.',
    icon: Layers,
    cardClass:
      'border-violet-400/28 bg-[#0C091C]/86 hover:border-violet-400/60 hover:bg-[#120D28]/92',
    glowClass:
      'bg-[radial-gradient(circle,rgba(124,58,237,0.28)_0%,rgba(79,70,229,0.1)_50%,transparent_72%)]',
    kickerClass: 'text-violet-300',
    iconClass: 'border-violet-400/30 bg-violet-500/15 text-violet-200',
    descClass: 'text-[#E8E8F0]/80',
  },
] as const;

export function HeroSection({
  onExploreProducts,
  onBuildWithUs,
  onSelectSection,
  onExplorePlans,
  onContactSales,
  onInspectCapability,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const touchLastRef = useRef<{ x: number; y: number } | null>(null);
  const canHoverTilt = useCanHoverTilt();
  const { setEnergyBoost, pushTouchImpulse } = useScene();

  useGlobeViewportZone('hero', sectionRef);

  useEffect(() => {
    return () => setEnergyBoost(0);
  }, [setEnergyBoost]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    touchLastRef.current = { x: t.clientX, y: t.clientY };
    pushTouchImpulse(0, 0, true);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1 || !touchLastRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - touchLastRef.current.x;
    const dy = t.clientY - touchLastRef.current.y;
    touchLastRef.current = { x: t.clientX, y: t.clientY };
    pushTouchImpulse(dx, dy, true);
  };

  const handleTouchEnd = () => {
    touchLastRef.current = null;
    pushTouchImpulse(0, 0, false);
  };

  const handlePrimaryCta = () => {
    if (onExploreProducts) {
      onExploreProducts();
    } else if (onExplorePlans) {
      onExplorePlans();
    }
  };

  const handleSecondaryCta = () => {
    if (onBuildWithUs) {
      onBuildWithUs();
    } else if (onContactSales) {
      onContactSales();
    }
  };

  const handlePillarClick = (sectionId: string) => {
    if (onSelectSection) {
      onSelectSection(sectionId);
    } else if (onInspectCapability) {
      onInspectCapability();
    } else if (onExplorePlans) {
      onExplorePlans();
    }
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-x-clip pt-8 pb-14 sm:pt-12 sm:pb-18 lg:pt-16 lg:pb-22"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 bottom-0 overflow-hidden">
        <div className="absolute top-[6%] left-1/2 h-[380px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_50%_45%,rgba(124,58,237,0.22)_0%,rgba(79,70,229,0.14)_36%,rgba(0,200,150,0.08)_58%,transparent_74%)] sm:h-[520px] sm:w-[1140px]" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#090616]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-6">
            <p className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium tracking-wide text-[#E8E8F0]/85 sm:mb-4 sm:text-sm">
              <span className="text-[#00C896] font-semibold">Software Products</span>
              <span aria-hidden="true" className="text-violet-400/60">·</span>
              <span>Website Development</span>
              <span aria-hidden="true" className="text-violet-400/60">·</span>
              <span>Custom Solutions</span>
            </p>

            <h1 className="font-display text-[clamp(2.05rem,4.7vw,3.55rem)] font-bold leading-[1.08] tracking-tight text-white syn-text-glow [text-wrap:balance]">
              We Build Technology That{' '}
              <span className="syn-gradient-text">Moves Your Business Forward.</span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#E8E8F0]/85 sm:mt-5 sm:text-lg">
              From powerful business software to professional websites and custom digital solutions,
              we turn ideas into technology that helps businesses grow.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <MagneticButton variant="primary" onClick={handlePrimaryCta} className="w-full sm:w-auto">
                <span>Explore Our Products</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </MagneticButton>
              <MagneticButton
                variant="secondary"
                onClick={handleSecondaryCta}
                className="w-full border-[#00C896]/40 hover:border-[#00C896]/75 sm:w-auto"
              >
                <span>Build With Us</span>
              </MagneticButton>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-3.5 border-t border-violet-500/20 pt-6 min-[360px]:grid-cols-3 min-[360px]:gap-2.5 sm:mt-9 sm:gap-6 sm:pt-7">
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-[#00C896] min-[360px]:text-xs sm:text-base">
                  Synoracle POS
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#E8E8F0]/70 sm:mt-1 sm:text-xs">
                  Upcoming flagship launch
                </div>
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-white min-[360px]:text-xs sm:text-base">
                  Web Platforms
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#E8E8F0]/70 sm:mt-1 sm:text-xs">
                  Business &amp; e-commerce
                </div>
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-semibold text-violet-300 min-[360px]:text-xs sm:text-base">
                  Custom Software
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#E8E8F0]/70 sm:mt-1 sm:text-xs">
                  Tailored engineering
                </div>
              </div>
            </div>
          </div>

          <div
            onPointerEnter={() => {
              if (canHoverTilt) setEnergyBoost(0.45);
            }}
            onPointerLeave={() => {
              setEnergyBoost(0);
            }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            className="hero-stage-enter relative flex min-h-[250px] min-w-0 flex-col items-center justify-end touch-pan-y select-none sm:min-h-[350px] lg:col-span-6 lg:min-h-[430px]"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-full border border-violet-400/14 sm:inset-6" />
            <span aria-hidden="true" className="pointer-events-none absolute top-4 left-6 h-4 w-4 border-t border-l border-violet-400/35 sm:top-6 sm:left-8" />
            <span aria-hidden="true" className="pointer-events-none absolute top-4 right-6 h-4 w-4 border-t border-r border-[#00C896]/45 sm:top-6 sm:right-8" />

            <div className="relative z-10 mt-auto flex max-w-full flex-col items-center px-2 pb-2 text-center">
              <SynoracleBrandLockup size="hero" animateLetters />
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-[#E8E8F0]/85">
                <span>
                  <span className="lg:hidden">Swipe to rotate globe</span>
                  <span className="hidden lg:inline">Interactive 3D Core</span>
                </span>
                <span aria-hidden="true" className="text-violet-400/70">·</span>
                <span className="font-medium text-[#00C896]">Products &amp; Custom Engineering</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-20 mt-10 sm:mt-12 lg:mt-14">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {HERO_PILLAR_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handlePillarClick(card.id)}
                  className={`hero-card-enter group relative flex min-h-[176px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border p-5 text-left shadow-[inset_0_1px_0_0_rgba(232,232,240,0.12),0_18px_40px_-24px_rgba(3,2,8,0.9)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[inset_0_1px_0_0_rgba(232,232,240,0.22),0_22px_48px_-20px_rgba(124,58,237,0.42)] cursor-pointer sm:min-h-[192px] sm:p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${card.cardClass}`}
                  style={{ animationDelay: `${0.08 + idx * 0.05}s` }}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-14 -left-14 h-36 w-44 rounded-full opacity-60 transition-opacity duration-300 group-hover:opacity-100 ${card.glowClass}`}
                  />
                  <div className="relative z-10 flex w-full items-center justify-between gap-3">
                    <span className={`text-xs font-semibold transition-colors duration-300 ${card.kickerClass}`}>
                      {card.kicker}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${card.iconClass}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="relative z-10 mt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
                        {card.title}
                      </h2>
                    </div>
                    <p className={`mt-1.5 text-xs leading-relaxed sm:text-[13px] ${card.descClass}`}>
                      {card.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}