import { useRef } from 'react';
import {
  ArrowRight,
  Building2,
  Compass,
  Layers,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
} from 'lucide-react';
import { useGlobeViewportZone } from '../context/SceneContext';
import { AppRoute } from '../hooks/useRouter';
import { MagneticButton } from './MagneticButton';
import { RevealBlock, ScrollStaggerGroup, ScrollStaggerItem } from './MotionPrimitives';

interface IndustriesWhySectionProps {
  onNavigate: (path: AppRoute) => void;
  onInquireProject: () => void;
}

const INDUSTRY_CARDS = [
  {
    id: 'retail',
    kicker: 'POS & Storefronts',
    title: 'Retail & Multi-Branch Stores',
    description:
      'Equip checkout counters and store managers with barcode billing, stock control, and daily sales visibility across locations.',
    icon: Store,
    cardClass: 'bg-white border-emerald-200 hover:border-[#00C896]',
    kickerClass: 'text-[#047857]',
    iconClass: 'bg-[#DDF8EF] text-[#047857] border-emerald-200',
  },
  {
    id: 'ecommerce',
    kicker: 'Digital Commerce',
    title: 'E-Commerce & Online Brands',
    description:
      'Launch responsive online storefronts with clear product presentation, smooth checkout flows, and connected web operations.',
    icon: ShoppingBag,
    cardClass: 'bg-[#EEF4FF] border-blue-200 hover:border-[#2563EB]',
    kickerClass: 'text-[#1D4ED8]',
    iconClass: 'bg-white text-[#1D4ED8] border-blue-200',
  },
  {
    id: 'distribution',
    kicker: 'Stock & Supply',
    title: 'Warehousing & Distribution',
    description:
      'Coordinate stock transfers, reorder thresholds, and batch or serial inventory movements between hubs and branches.',
    icon: Truck,
    cardClass: 'bg-white border-violet-200 hover:border-[#7C3AED]',
    kickerClass: 'text-[#6D28D9]',
    iconClass: 'bg-violet-50 text-[#6D28D9] border-violet-200',
  },
  {
    id: 'services',
    kicker: 'Bespoke Systems',
    title: 'Growing Service Businesses',
    description:
      'Replace fragmented spreadsheets with custom client portals, internal dashboards, and tailored workflow automation.',
    icon: Building2,
    cardClass: 'bg-[#FFFBEB] border-amber-200 hover:border-[#D97706]',
    kickerClass: 'text-[#B45309]',
    iconClass: 'bg-white text-[#B45309] border-amber-200',
  },
];

const WHY_STRENGTHS = [
  {
    id: 'product-discipline',
    number: '01',
    title: 'Product & Engineering Discipline',
    description:
      'Building our own flagship POS software sets a practical standard for reliability, speed, and clean user experience across every client project.',
    variant: 'featured-violet' as const,
  },
  {
    id: 'unified-architecture',
    number: '02',
    title: 'Connected Architecture',
    description:
      'Whether deploying POS software, launching a web platform, or integrating APIs, we design systems that fit together cleanly.',
    variant: 'dark-glass' as const,
  },
  {
    id: 'clear-scoping',
    number: '03',
    title: 'Clear Scoping & Direct Delivery',
    description:
      'Work directly with engineering and product specialists—with transparent pricing tiers for software plans and clear milestones for custom builds.',
    variant: 'dark-glass' as const,
  },
  {
    id: 'scalable-foundation',
    number: '04',
    title: 'Built to Grow With Your Business',
    description:
      'Start with what you need today—a single terminal, a business website, or an internal workflow—and expand cleanly as your operations scale.',
    variant: 'platinum-dark' as const,
  },
];

export function IndustriesWhySection({
  onNavigate,
  onInquireProject,
}: IndustriesWhySectionProps) {
  const whyRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('why-synoracle', whyRef);

  return (
    <>
      {/* SECTION 5: INDUSTRIES & BUSINESS SOLUTIONS (Light Platinum Minimalism) */}
      <section
        id="industries"
        aria-label="Industries and Business Solutions"
        className="relative overflow-x-clip border-b border-slate-200 bg-gradient-to-b from-[#F6F6FB] to-[#E8E8F0] py-16 text-slate-950 lg:py-24"
      >
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wide text-[#4F46E5] sm:text-sm">
                Industries &amp; Business Solutions
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.8rem,4.4vw,2.85rem)] font-bold leading-[1.12] tracking-tight text-slate-950 [text-wrap:balance]">
                Practical Software for{' '}
                <span className="text-[#4F46E5]">Everyday Business Operations</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Our products, web platforms, and custom systems are designed for businesses that
                need dependable tools without unnecessary complexity.
              </p>
            </div>

            <a
              href="/solutions"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/solutions');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#4F46E5] transition-colors hover:text-[#3730A3] whitespace-nowrap shrink-0"
            >
              <span>Explore All Solutions</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          </RevealBlock>

          <ScrollStaggerGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {INDUSTRY_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <ScrollStaggerItem key={card.id} className="h-full min-w-0">
                  <article
                    className={`flex h-full flex-col justify-between rounded-2xl border p-5 shadow-[0_14px_30px_-24px_rgba(15,23,42,0.2)] transition-all duration-200 hover:-translate-y-0.5 sm:p-6 ${card.cardClass}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <span className={`text-xs font-semibold ${card.kickerClass}`}>
                          {card.kicker}
                        </span>
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${card.iconClass}`}
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-lg font-bold text-slate-950 sm:text-xl">
                        {card.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {card.description}
                      </p>
                    </div>
                  </article>
                </ScrollStaggerItem>
              );
            })}
          </ScrollStaggerGroup>
        </div>
      </section>

      {/* SECTION 6: WHY SYNORACLE (Dark Cinematic Violet / Indigo / Platinum) */}
      <section
        id="why-synoracle"
        ref={whyRef}
        aria-label="Why Choose Synoracle"
        className="relative overflow-x-clip border-b border-violet-500/15 bg-[#080711]/78 py-16 text-white lg:py-24"
      >
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <RevealBlock className="min-w-0 lg:col-span-5">
              <p className="text-xs font-semibold tracking-wide text-[#C4B5FD] sm:text-sm">
                Why Synoracle
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.8rem,4.4vw,2.85rem)] font-bold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                One Technology Partner for{' '}
                <span className="syn-gradient-text">Products &amp; Custom Builds</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#E8E8F0]/85 sm:text-base">
                Synoracle unites original software product engineering with responsive web
                development and tailored client systems—giving businesses a dependable long-term
                technology partner.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <MagneticButton
                  variant="primary"
                  onClick={() => onNavigate('/about')}
                  className="min-h-[44px] w-full sm:w-auto"
                >
                  <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>About Synoracle</span>
                </MagneticButton>
                <MagneticButton
                  variant="secondary"
                  onClick={onInquireProject}
                  className="min-h-[44px] w-full sm:w-auto"
                >
                  <span>Work With Us</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </MagneticButton>
              </div>

              <div className="syn-glass mt-8 rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#00C896]" aria-hidden="true" />
                  <span>Architecture First, Always</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E8E8F0]/80 sm:text-sm">
                  Every product and client platform is built with clean separation of concerns,
                  predictable licensing or delivery terms, and maintainable code.
                </p>
              </div>
            </RevealBlock>

            <ScrollStaggerGroup className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-7">
              {WHY_STRENGTHS.map((item) => {
                const isFeatured = item.variant === 'featured-violet';
                const isPlatinumDark = item.variant === 'platinum-dark';

                const cardClass = isFeatured
                  ? 'bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white border-violet-300/40 shadow-[0_24px_54px_-20px_rgba(124,58,237,0.55)]'
                  : isPlatinumDark
                    ? 'bg-[#121122]/92 text-white border-[#E8E8F0]/22 hover:border-[#E8E8F0]/45'
                    : 'syn-glass text-white hover:border-violet-400/45';

                const numClass = isFeatured ? 'text-violet-100' : 'text-[#00C896]';
                const bodyClass = isFeatured ? 'text-violet-50/90' : 'text-[#E8E8F0]/80';

                return (
                  <ScrollStaggerItem key={item.id} className="h-full min-w-0">
                    <article
                      className={`flex h-full flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 sm:p-6 ${cardClass}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-mono-tabular text-sm font-semibold ${numClass}`}>
                            {item.number}.
                          </span>
                          <Layers
                            className={`h-4 w-4 ${isFeatured ? 'text-white/80' : 'text-violet-300/80'}`}
                            aria-hidden="true"
                          />
                        </div>
                        <h3 className="mt-3 font-display text-xl font-bold text-white">
                          {item.title}
                        </h3>
                        <p className={`mt-2 text-sm leading-relaxed ${bodyClass}`}>
                          {item.description}
                        </p>
                      </div>
                    </article>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStaggerGroup>
          </div>
        </div>
      </section>
    </>
  );
}
